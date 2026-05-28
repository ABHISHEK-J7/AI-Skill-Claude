import * as XLSX from 'xlsx';

const REQUIRED = ['Question', 'Option 1', 'Option 2', 'Option 3', 'Option 4', 'Answer'];

/** Read an Excel/CSV file and return parsed Question objects ready to push into state. */
export async function parseQuestionsFromFile(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  if (!firstSheet) throw new Error('Workbook has no sheets');

  const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
  if (!rows.length) throw new Error('Sheet is empty');

  // Validate headers (case-insensitive)
  const headers = Object.keys(rows[0] || {}).map((h) => h.trim());
  const lowerHeaders = headers.map((h) => h.toLowerCase());
  const missing = REQUIRED.filter((r) => !lowerHeaders.includes(r.toLowerCase()));
  if (missing.length) {
    throw new Error(
      `Missing column(s): ${missing.join(', ')}. Required: ${REQUIRED.join(', ')}`
    );
  }

  // Normalize column lookup (case-insensitive)
  const pick = (row, name) => {
    const key = headers.find((h) => h.toLowerCase() === name.toLowerCase());
    return key ? String(row[key] ?? '').trim() : '';
  };

  const questions = [];
  const issues = [];

  rows.forEach((row, i) => {
    const questionText = pick(row, 'Question');
    if (!questionText) {
      issues.push(`Row ${i + 2}: empty Question — skipped`);
      return;
    }
    const options = [
      pick(row, 'Option 1'),
      pick(row, 'Option 2'),
      pick(row, 'Option 3'),
      pick(row, 'Option 4'),
    ].filter(Boolean);
    if (options.length < 2) {
      issues.push(`Row ${i + 2}: needs at least 2 options — skipped`);
      return;
    }

    let correctAnswer = pick(row, 'Answer');
    // If the answer is "1"/"2"/"3"/"4" or "A"/"B"/"C"/"D", map to the option text
    if (/^[1-4]$/.test(correctAnswer)) {
      correctAnswer = options[Number(correctAnswer) - 1] || '';
    } else if (/^[A-Da-d]$/.test(correctAnswer)) {
      const idx = correctAnswer.toUpperCase().charCodeAt(0) - 65;
      correctAnswer = options[idx] || '';
    }

    // If answer doesn't match an option, warn but still accept the literal value
    if (correctAnswer && !options.includes(correctAnswer)) {
      issues.push(`Row ${i + 2}: answer "${correctAnswer}" does not match any option`);
    }

    questions.push({
      questionText,
      questionType: 'mcq',
      options,
      correctAnswer,
      marks: 1,
      difficulty: 'easy',
    });
  });

  return { questions, issues };
}

/** Generate and download a starter .xlsx file with the expected columns. */
export function downloadTemplate() {
  const sample = [
    {
      Question: 'What is Claude?',
      'Option 1': 'A search engine',
      'Option 2': 'An AI assistant by Anthropic',
      'Option 3': 'A programming language',
      'Option 4': 'A database',
      Answer: 'An AI assistant by Anthropic',
    },
    {
      Question: 'Which header carries the Anthropic API key?',
      'Option 1': 'Authorization',
      'Option 2': 'x-api-key',
      'Option 3': 'X-Anthropic-Key',
      'Option 4': 'Bearer',
      Answer: 'x-api-key',
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sample, {
    header: ['Question', 'Option 1', 'Option 2', 'Option 3', 'Option 4', 'Answer'],
  });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Questions');
  XLSX.writeFile(wb, 'mock-test-template.xlsx');
}
