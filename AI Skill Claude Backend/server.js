require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const batchRoutes = require('./src/routes/batchRoutes');
const courseRoutes = require('./src/routes/courseRoutes');
const moduleRoutes = require('./src/routes/moduleRoutes');
const taskRoutes = require('./src/routes/taskRoutes');
const submissionRoutes = require('./src/routes/submissionRoutes');
const mockTestRoutes = require('./src/routes/mockTestRoutes');
const testAttemptRoutes = require('./src/routes/testAttemptRoutes');
const progressRoutes = require('./src/routes/progressRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');

const app = express();

const allowedOrigins = [
  process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  process.env.ADMIN_ORIGIN || 'http://localhost:5174',
];

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Claude + Anthropic AI Training Program API',
    version: '1.0.0',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/mock-tests', mockTestRoutes);
app.use('/api/test-attempts', testAttemptRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n  Claude Training API running on http://localhost:${PORT}\n`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
