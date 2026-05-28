const Batch = require('../models/Batch');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const DEFAULT_PASSWORD = 'Welcome@123';
const VALID_ROLES = ['admin', 'trainer', 'trainee'];

/** GET /api/batches?role=admin|trainer|trainee  — list batches with user counts */
exports.list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role && VALID_ROLES.includes(req.query.role)) filter.role = req.query.role;

  const batches = await Batch.find(filter).sort({ createdAt: -1 });
  const ids = batches.map((b) => b._id);
  const counts = await User.aggregate([
    { $match: { batchId: { $in: ids } } },
    { $group: { _id: '$batchId', n: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.n]));

  const data = batches.map((b) => ({
    ...b.toObject(),
    userCount: countMap.get(String(b._id)) || 0,
  }));

  // Counts grouped by role for the top-of-page cards
  const roleCounts = await Batch.aggregate([
    { $group: { _id: '$role', n: { $sum: 1 } } },
  ]);
  const summary = { admin: 0, trainer: 0, trainee: 0 };
  roleCounts.forEach((r) => { summary[r._id] = r.n; });

  res.json({ success: true, data, summary });
});

/** POST /api/batches  — create a new batch */
exports.create = asyncHandler(async (req, res) => {
  const { name, role, description } = req.body;
  if (!name || !VALID_ROLES.includes(role)) {
    throw new ApiError(400, 'Name and a valid role are required');
  }
  const batch = await Batch.create({
    name,
    role,
    description: description || '',
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, data: batch });
});

/** GET /api/batches/:id  — batch details + the users in it */
exports.getById = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, 'Batch not found');
  const users = await User.find({ batchId: batch._id })
    .populate('assignedCourses', 'title')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: { batch, users } });
});

/** PUT /api/batches/:id */
exports.update = asyncHandler(async (req, res) => {
  const { name, description, status } = req.body;
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, 'Batch not found');
  if (name !== undefined) batch.name = name;
  if (description !== undefined) batch.description = description;
  if (status !== undefined) batch.status = status;
  await batch.save();
  res.json({ success: true, data: batch });
});

/** DELETE /api/batches/:id  — also delete its users (admin can override with ?keepUsers=true) */
exports.remove = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, 'Batch not found');

  const keepUsers = req.query.keepUsers === 'true';
  if (keepUsers) {
    await User.updateMany({ batchId: batch._id }, { $set: { batchId: null } });
  } else {
    await User.deleteMany({ batchId: batch._id });
  }
  await Batch.deleteOne({ _id: batch._id });
  res.json({ success: true, message: 'Batch deleted' });
});

/**
 * POST /api/batches/:id/users/bulk
 * Body: { users: [{ name, email, role? }] }
 * Creates each user with: batchId set, status=active, role from row (fallback to batch role),
 * default password Welcome@123. Existing emails are skipped (returned in `skipped`).
 */
exports.bulkAddUsers = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, 'Batch not found');

  const rows = Array.isArray(req.body.users) ? req.body.users : [];
  if (!rows.length) throw new ApiError(400, 'No users in the payload');

  const created = [];
  const skipped = [];

  for (const row of rows) {
    const name = String(row.name || '').trim();
    const email = String(row.email || '').trim().toLowerCase();
    if (!name || !email) {
      skipped.push({ name, email, reason: 'Missing name or email' });
      continue;
    }
    const rowRole = String(row.role || '').trim().toLowerCase();
    const role = VALID_ROLES.includes(rowRole) ? rowRole : batch.role;

    const existing = await User.findOne({ email });
    if (existing) {
      skipped.push({ name, email, reason: 'Email already exists' });
      continue;
    }

    const user = await User.create({
      name,
      email,
      password: DEFAULT_PASSWORD,
      role,
      batchId: batch._id,
      status: 'active',
    });
    created.push({ _id: user._id, name: user.name, email: user.email, role: user.role });
  }

  res.status(201).json({
    success: true,
    data: { created, skipped, defaultPassword: DEFAULT_PASSWORD },
  });
});

/** POST /api/batches/:id/users — add a single user to the batch */
exports.addUser = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, 'Batch not found');

  const { name, email, password, role } = req.body;
  if (!name || !email) throw new ApiError(400, 'Name and email are required');

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) throw new ApiError(409, 'Email already exists');

  const user = await User.create({
    name,
    email: String(email).toLowerCase(),
    password: password || DEFAULT_PASSWORD,
    role: VALID_ROLES.includes(role) ? role : batch.role,
    batchId: batch._id,
    status: 'active',
  });
  res.status(201).json({ success: true, data: user });
});

exports.DEFAULT_PASSWORD = DEFAULT_PASSWORD;
