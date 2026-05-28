import * as XLSX from 'xlsx';

const REQUIRED = ['Name', 'Email', 'Role'];
const VALID_ROLES = ['admin', 'trainer', 'trainee'];

/** Parse an Excel/CSV of users. Returns { users: [{name, email, role}], issues: [] } */
export async function parseUsersFromFile(file, fallbackRole) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  if (!firstSheet) throw new Error('Workbook has no sheets');

  const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
  if (!rows.length) throw new Error('Sheet is empty');

  const headers = Object.keys(rows[0] || {}).map((h) => h.trim());
  const lowerHeaders = headers.map((h) => h.toLowerCase());
  const missing = REQUIRED.filter((r) => !lowerHeaders.includes(r.toLowerCase()));
  if (missing.length) {
    throw new Error(
      `Missing column(s): ${missing.join(', ')}. Required headers: ${REQUIRED.join(', ')}`
    );
  }

  const pick = (row, name) => {
    const key = headers.find((h) => h.toLowerCase() === name.toLowerCase());
    return key ? String(row[key] ?? '').trim() : '';
  };

  const users = [];
  const issues = [];
  const seen = new Set();

  rows.forEach((row, i) => {
    const lineNo = i + 2; // human-friendly (header is row 1)
    const name = pick(row, 'Name');
    const email = pick(row, 'Email').toLowerCase();
    let role = pick(row, 'Role').toLowerCase();

    if (!name) {
      issues.push(`Row ${lineNo}: missing Name — skipped`);
      return;
    }
    if (!email) {
      issues.push(`Row ${lineNo}: missing Email — skipped`);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      issues.push(`Row ${lineNo}: "${email}" is not a valid email — skipped`);
      return;
    }
    if (seen.has(email)) {
      issues.push(`Row ${lineNo}: duplicate "${email}" within the file — skipped`);
      return;
    }
    if (!VALID_ROLES.includes(role)) {
      if (fallbackRole && VALID_ROLES.includes(fallbackRole)) {
        issues.push(`Row ${lineNo}: invalid Role "${role || '(empty)'}", using batch role "${fallbackRole}"`);
        role = fallbackRole;
      } else {
        issues.push(`Row ${lineNo}: invalid Role "${role}" — skipped`);
        return;
      }
    }

    seen.add(email);
    users.push({ name, email, role });
  });

  return { users, issues };
}

export function downloadUserTemplate(presetRole = 'trainee') {
  const sample = [
    { Name: 'Aarav Sharma', Email: 'aarav@example.com', Role: presetRole },
    { Name: 'Diya Patel', Email: 'diya@example.com', Role: presetRole },
  ];
  const ws = XLSX.utils.json_to_sheet(sample, { header: ['Name', 'Email', 'Role'] });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Users');
  XLSX.writeFile(wb, `users-template-${presetRole}.xlsx`);
}
