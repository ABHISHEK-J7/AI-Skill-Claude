require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Batch = require('../models/Batch');
const Course = require('../models/Course');
const Module = require('../models/Module');
const Task = require('../models/Task');
const MockTest = require('../models/MockTest');
const Question = require('../models/Question');
const Submission = require('../models/Submission');
const TestAttempt = require('../models/TestAttempt');
const Progress = require('../models/Progress');

const COURSE_COLORS = ['#D97757', '#B8956A', '#7C8B7B', '#8B7AA8', '#C76B5C'];

const COURSES = [
  {
    title: 'Claude Fundamentals',
    description:
      'Foundational training on Claude, AI basics, prompt engineering, and Claude workflows. Includes hands-on prompt practice.',
    totalHours: 12,
    level: 'beginner',
    tools: ['Claude', 'Prompt Engineering Platforms'],
    prerequisites: ['Basic Python knowledge', 'Prompt Engineering and AI tool usage'],
    modules: [
      {
        title: 'Introduction to Claude',
        durationHours: 2,
        topics: ['What is Claude?', 'Anthropic ecosystem', 'Claude vs other LLMs'],
        order: 1,
      },
      {
        title: 'AI Basics',
        durationHours: 2,
        topics: ['How LLMs work', 'Tokens and context', 'Sampling parameters'],
        order: 2,
      },
      {
        title: 'Prompt Engineering',
        durationHours: 3,
        topics: ['Anatomy of a good prompt', 'Few-shot prompting', 'System vs user prompts'],
        order: 3,
      },
      {
        title: 'Claude Workflows',
        durationHours: 2,
        topics: ['Conversation design', 'Tool use', 'Memory & state'],
        order: 4,
      },
      {
        title: 'Hands-on Prompt Practice',
        durationHours: 3,
        topics: ['Prompt refactoring exercises', 'Evaluation rubrics', 'Common failure modes'],
        order: 5,
      },
    ],
  },
  {
    title: 'AI Task Orchestration',
    description:
      'Master Claude Code, AI Agents, workflow automation, multi-step reasoning, and mini AI agent tasks.',
    totalHours: 16,
    level: 'intermediate',
    tools: ['Claude', 'Claude Code', 'VS Code', 'GitHub'],
    prerequisites: ['Claude Fundamentals', 'Basic command line usage'],
    modules: [
      { title: 'Claude Code Introduction', durationHours: 3, topics: ['Installation', 'CLI basics', 'Project setup'], order: 1 },
      { title: 'Agent Skills', durationHours: 3, topics: ['Skill definitions', 'Skill registration', 'Composability'], order: 2 },
      { title: 'AI Agents', durationHours: 3, topics: ['Agent loops', 'Planning & reflection', 'Sub-agents'], order: 3 },
      { title: 'Workflow Automation', durationHours: 3, topics: ['Hooks', 'Scheduled jobs', 'CI integration'], order: 4 },
      { title: 'Multi-step Reasoning', durationHours: 2, topics: ['Chain of thought', 'Tool selection', 'Verification'], order: 5 },
      { title: 'Mini AI Agent Tasks', durationHours: 2, topics: ['Task scaffolds', 'Hands-on labs', 'Review patterns'], order: 6 },
    ],
  },
  {
    title: 'Vibe Coding',
    description:
      'Learn AI-assisted code generation, natural language to code, iterative development, rapid prototyping, debugging with AI, and best practices.',
    totalHours: 12,
    level: 'intermediate',
    tools: ['Claude', 'Claude Code', 'VS Code', 'GitHub'],
    prerequisites: ['VS Code basics', 'GitHub basics'],
    modules: [
      { title: 'AI-assisted Code Generation', durationHours: 2, topics: ['Prompting for code', 'Inline edits', 'Diff review'], order: 1 },
      { title: 'Natural Language to Code', durationHours: 2, topics: ['Spec writing', 'Acceptance criteria', 'Disambiguation'], order: 2 },
      { title: 'Iterative Development with Claude', durationHours: 2, topics: ['Feedback loops', 'Refactor cycles'], order: 3 },
      { title: 'Rapid Prototyping Techniques', durationHours: 2, topics: ['MVP scaffolding', 'Throwaway prototypes'], order: 4 },
      { title: 'Debugging with AI Assistance', durationHours: 2, topics: ['Stack trace prompts', 'Hypothesis testing'], order: 5 },
      { title: 'Vibe Coding Best Practices', durationHours: 2, topics: ['Style guides', 'Review checklists'], order: 6 },
    ],
  },
  {
    title: 'API Integration and Model Context Protocol',
    description:
      'Hands-on with the Claude API, REST integrations, the Model Context Protocol (MCP), and small integration projects.',
    totalHours: 16,
    level: 'advanced',
    tools: ['Anthropic API', 'Claude Code', 'MCP'],
    prerequisites: ['API basics', 'AI Task Orchestration'],
    modules: [
      { title: 'Claude API', durationHours: 3, topics: ['Authentication', 'Messages API', 'Streaming'], order: 1 },
      { title: 'API Integration', durationHours: 3, topics: ['SDK usage', 'Error handling', 'Rate limits'], order: 2 },
      { title: 'MCP Introduction', durationHours: 3, topics: ['What is MCP?', 'Servers and clients', 'Lifecycle'], order: 3 },
      { title: 'Integrating Claude Code', durationHours: 2, topics: ['MCP servers in Claude Code', 'Tool exposure'], order: 4 },
      { title: 'AI Tool Connectivity', durationHours: 2, topics: ['External APIs', 'Webhooks', 'Auth flows'], order: 5 },
      { title: 'Small Integration Projects', durationHours: 3, topics: ['Project briefs', 'Deployment outline'], order: 6 },
    ],
  },
  {
    title: 'Real-world AI Projects',
    description:
      'Plan, build, and present production-grade AI projects. Covers planning, collaboration, AI product workflows, mini project development, deployment, and a final presentation.',
    totalHours: 16,
    level: 'advanced',
    tools: ['Claude', 'Claude Code', 'GitHub', 'Anthropic API'],
    prerequisites: ['All earlier modules'],
    modules: [
      { title: 'AI Project Planning', durationHours: 3, topics: ['Scoping', 'Risk assessment', 'Milestones'], order: 1 },
      { title: 'Team Collaboration', durationHours: 2, topics: ['Pair programming', 'Code review with AI'], order: 2 },
      { title: 'AI Product Workflows', durationHours: 3, topics: ['Discovery → delivery', 'Evals & observability'], order: 3 },
      { title: 'Mini Project Development', durationHours: 4, topics: ['Scaffold to MVP', 'Iteration cadence'], order: 4 },
      { title: 'Deployment Concepts', durationHours: 2, topics: ['Hosting AI apps', 'Secrets & cost'], order: 5 },
      { title: 'Final Presentation', durationHours: 2, topics: ['Demo prep', 'Storytelling', 'Q&A'], order: 6 },
    ],
  },
];

async function run() {
  await connectDB();
  console.log('  Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Batch.deleteMany({}),
    Course.deleteMany({}),
    Module.deleteMany({}),
    Task.deleteMany({}),
    MockTest.deleteMany({}),
    Question.deleteMany({}),
    Submission.deleteMany({}),
    TestAttempt.deleteMany({}),
    Progress.deleteMany({}),
  ]);

  console.log('  Creating batches...');
  const adminBatch = await Batch.create({ name: 'Core Admin Team', role: 'admin', description: 'Platform administrators' });
  const trainerBatch = await Batch.create({ name: 'Founding Trainers', role: 'trainer', description: 'First cohort of Claude trainers' });
  const traineeBatch2025 = await Batch.create({ name: 'B.Tech Cohort — 2025', role: 'trainee', description: 'AI Ready Engineer Program, batch of 2025' });

  console.log('  Creating users...');
  const admin = await User.create({
    name: 'Anthropic Admin',
    email: 'admin@aiskillclaude.com',
    password: 'Admin@123',
    role: 'admin',
    batchId: adminBatch._id,
  });

  const trainer1 = await User.create({
    name: 'Trainer Aanya Rao',
    email: 'aanya.trainer@aiskillclaude.com',
    password: 'Trainer@123',
    role: 'trainer',
    batchId: trainerBatch._id,
  });
  const trainer2 = await User.create({
    name: 'Trainer Vikram Mehta',
    email: 'vikram.trainer@aiskillclaude.com',
    password: 'Trainer@123',
    role: 'trainer',
    batchId: trainerBatch._id,
  });

  const traineeData = [
    { name: 'Aarav Sharma', email: 'aarav@aiskillclaude.com' },
    { name: 'Diya Patel', email: 'diya@aiskillclaude.com' },
    { name: 'Ishaan Kumar', email: 'ishaan@aiskillclaude.com' },
    { name: 'Kavya Iyer', email: 'kavya@aiskillclaude.com' },
    { name: 'Rohan Verma', email: 'rohan@aiskillclaude.com' },
  ];
  const trainees = [];
  for (const t of traineeData) {
    trainees.push(
      await User.create({
        ...t,
        password: 'Trainee@123',
        role: 'trainee',
        batchId: traineeBatch2025._id,
      })
    );
  }

  // backfill createdBy on batches now that admin exists
  await Batch.updateMany({}, { $set: { createdBy: admin._id } });

  console.log('  Creating courses, modules...');
  const createdCourses = [];
  for (let i = 0; i < COURSES.length; i++) {
    const c = COURSES[i];
    const course = await Course.create({
      title: c.title,
      description: c.description,
      totalHours: c.totalHours,
      level: c.level,
      tools: c.tools,
      prerequisites: c.prerequisites,
      coverColor: COURSE_COLORS[i % COURSE_COLORS.length],
      status: 'published',
    });
    const modDocs = [];
    for (const m of c.modules) {
      const mod = await Module.create({ ...m, courseId: course._id });
      modDocs.push(mod);
    }
    createdCourses.push({ course, modules: modDocs });
  }

  // assign all courses to trainers and trainees
  trainer1.assignedCourses = createdCourses.slice(0, 3).map((c) => c.course._id);
  trainer2.assignedCourses = createdCourses.slice(2).map((c) => c.course._id);
  await trainer1.save();
  await trainer2.save();
  for (const t of trainees) {
    t.assignedCourses = createdCourses.map((c) => c.course._id);
    await t.save();
  }

  console.log('  Creating trainer + trainee tasks...');
  const orchestration = createdCourses.find((c) => c.course.title === 'AI Task Orchestration');
  const fundamentals = createdCourses.find((c) => c.course.title === 'Claude Fundamentals');
  const vibe = createdCourses.find((c) => c.course.title === 'Vibe Coding');
  const apiCourse = createdCourses.find((c) => c.course.title.startsWith('API Integration'));

  await Task.create({
    title: 'Deliver Claude Code Introduction',
    description: 'Walk students through Claude Code setup and a small AI-assisted dev demo.',
    courseId: orchestration.course._id,
    moduleId: orchestration.modules[0]._id,
    assignedToRole: 'trainer',
    assignedUsers: [trainer1._id],
    taskType: 'concept_delivery',
    difficulty: 'easy',
    instructions:
      'Explain Claude Code setup, VS Code usage, GitHub workflow, and demonstrate one AI-assisted development example.',
    resources: [
      { title: 'Claude Code Quickstart', url: 'https://docs.anthropic.com/' },
    ],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  await Task.create({
    title: 'Deliver Prompt Engineering Fundamentals',
    description: 'Cover prompt anatomy, few-shot prompting, and evaluation rubrics.',
    courseId: fundamentals.course._id,
    moduleId: fundamentals.modules[2]._id,
    assignedToRole: 'trainer',
    assignedUsers: [trainer1._id],
    taskType: 'concept_delivery',
    difficulty: 'easy',
    instructions: 'Deliver 2-3 worked examples and a live prompt refactor session.',
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
  });

  await Task.create({
    title: 'Deliver MCP Hands-on Session',
    description: 'Hands-on MCP server + client walkthrough.',
    courseId: apiCourse.course._id,
    moduleId: apiCourse.modules[2]._id,
    assignedToRole: 'trainer',
    assignedUsers: [trainer2._id],
    taskType: 'concept_delivery',
    difficulty: 'medium',
    instructions: 'Show an MCP server lifecycle, connect it to Claude Code, and demo one tool call.',
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  });

  await Task.create({
    title: 'Build a simple Express API using Claude Code',
    description: 'Use Claude Code to scaffold a tiny Express API with GET and POST.',
    courseId: vibe.course._id,
    moduleId: vibe.modules[0]._id,
    assignedToRole: 'trainee',
    assignedUsers: [],
    taskType: 'coding',
    difficulty: 'easy',
    instructions:
      'Use Claude Code to generate a simple Express.js API with one GET and one POST route. Push the code to GitHub and submit the link.',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  await Task.create({
    title: 'Write 5 prompts using the CRAFT framework',
    description: 'Practice prompt anatomy.',
    courseId: fundamentals.course._id,
    moduleId: fundamentals.modules[4]._id,
    assignedToRole: 'trainee',
    assignedUsers: [],
    taskType: 'prompt_task',
    difficulty: 'easy',
    instructions: 'Write 5 prompts for distinct tasks using the CRAFT framework. Submit as text.',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
  });

  await Task.create({
    title: 'Integrate Anthropic API into a Node script',
    description: 'Call the Messages API from Node and stream output.',
    courseId: apiCourse.course._id,
    moduleId: apiCourse.modules[1]._id,
    assignedToRole: 'trainee',
    assignedUsers: [],
    taskType: 'api_project',
    difficulty: 'medium',
    instructions:
      'Build a Node.js script that takes user input, calls the Claude Messages API with streaming, and prints to the terminal. Submit GitHub link.',
    dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
  });

  console.log('  Creating mock tests and questions...');
  const fundamentalsTest = await MockTest.create({
    title: 'Claude Fundamentals — Module Test',
    description: 'Tests core concepts across Claude, prompting, and workflows.',
    courseId: fundamentals.course._id,
    moduleId: fundamentals.modules[0]._id,
    durationMinutes: 30,
    passMarks: 6,
    visibility: 'trainee_only',
    isPublished: true,
    createdBy: admin._id,
    totalMarks: 10,
  });

  await Question.insertMany([
    {
      mockTestId: fundamentalsTest._id,
      questionText: 'What is Claude?',
      questionType: 'mcq',
      options: [
        'A search engine',
        'An AI assistant by Anthropic',
        'A programming language',
        'A database',
      ],
      correctAnswer: 'An AI assistant by Anthropic',
      marks: 2,
      difficulty: 'easy',
    },
    {
      mockTestId: fundamentalsTest._id,
      questionText: 'What does prompt engineering primarily focus on?',
      questionType: 'mcq',
      options: [
        'Hardware tuning',
        'Crafting inputs to get better model outputs',
        'Training new models from scratch',
        'Designing UI for chatbots',
      ],
      correctAnswer: 'Crafting inputs to get better model outputs',
      marks: 2,
      difficulty: 'easy',
    },
    {
      mockTestId: fundamentalsTest._id,
      questionText: 'What does the temperature parameter control in LLMs?',
      questionType: 'mcq',
      options: ['Memory size', 'Randomness of outputs', 'Token limit', 'Latency'],
      correctAnswer: 'Randomness of outputs',
      marks: 2,
      difficulty: 'easy',
    },
    {
      mockTestId: fundamentalsTest._id,
      questionText: 'Explain one Claude workflow in 2-3 lines.',
      questionType: 'short_answer',
      options: [],
      correctAnswer: '',
      marks: 2,
      difficulty: 'medium',
    },
    {
      mockTestId: fundamentalsTest._id,
      questionText: 'Write a prompt that asks Claude to generate Python code for FizzBuzz.',
      questionType: 'short_answer',
      options: [],
      correctAnswer: '',
      marks: 2,
      difficulty: 'medium',
    },
  ]);

  const orchestrationTest = await MockTest.create({
    title: 'AI Task Orchestration — Quiz',
    description: 'Quick check on Claude Code and agents.',
    courseId: orchestration.course._id,
    moduleId: orchestration.modules[0]._id,
    durationMinutes: 20,
    passMarks: 3,
    visibility: 'trainee_only',
    isPublished: true,
    createdBy: admin._id,
    totalMarks: 6,
  });

  await Question.insertMany([
    {
      mockTestId: orchestrationTest._id,
      questionText: 'Claude Code is best described as:',
      questionType: 'mcq',
      options: [
        'A web browser',
        'An agentic coding CLI by Anthropic',
        'A SQL database',
        'A static site generator',
      ],
      correctAnswer: 'An agentic coding CLI by Anthropic',
      marks: 2,
      difficulty: 'easy',
    },
    {
      mockTestId: orchestrationTest._id,
      questionText: 'Which of these is NOT a typical agent capability?',
      questionType: 'mcq',
      options: ['Planning', 'Tool use', 'Reflection', 'Hardware soldering'],
      correctAnswer: 'Hardware soldering',
      marks: 2,
      difficulty: 'easy',
    },
    {
      mockTestId: orchestrationTest._id,
      questionText: 'Name one situation where you would use sub-agents.',
      questionType: 'short_answer',
      options: [],
      correctAnswer: '',
      marks: 2,
      difficulty: 'medium',
    },
  ]);

  const mcpTest = await MockTest.create({
    title: 'MCP & API Integration — Practice Test',
    description: 'Tests the Anthropic API and MCP basics.',
    courseId: apiCourse.course._id,
    moduleId: apiCourse.modules[0]._id,
    durationMinutes: 30,
    passMarks: 4,
    visibility: 'trainer_visible',
    isPublished: true,
    createdBy: admin._id,
    totalMarks: 6,
  });

  await Question.insertMany([
    {
      mockTestId: mcpTest._id,
      questionText: 'MCP stands for:',
      questionType: 'mcq',
      options: [
        'Multi-Cloud Platform',
        'Model Context Protocol',
        'Machine Code Pipeline',
        'Memory Compression Protocol',
      ],
      correctAnswer: 'Model Context Protocol',
      marks: 2,
      difficulty: 'easy',
    },
    {
      mockTestId: mcpTest._id,
      questionText: 'Which header carries the API key for the Anthropic API?',
      questionType: 'mcq',
      options: ['Authorization', 'x-api-key', 'X-Anthropic-Key', 'Bearer'],
      correctAnswer: 'x-api-key',
      marks: 2,
      difficulty: 'easy',
    },
    {
      mockTestId: mcpTest._id,
      questionText: 'Describe what an MCP server exposes to an MCP client.',
      questionType: 'short_answer',
      options: [],
      correctAnswer: '',
      marks: 2,
      difficulty: 'medium',
    },
  ]);

  console.log('  Initial progress rows...');
  for (const t of trainees) {
    for (const { course } of createdCourses) {
      await Progress.create({
        traineeId: t._id,
        courseId: course._id,
        overallProgress: Math.floor(Math.random() * 40),
      });
    }
  }

  console.log('\n  Seed complete!');
  console.log('\n  Login credentials:');
  console.log('    Admin:    admin@aiskillclaude.com / Admin@123');
  console.log('    Trainer:  aanya.trainer@aiskillclaude.com / Trainer@123');
  console.log('    Trainer:  vikram.trainer@aiskillclaude.com / Trainer@123');
  console.log('    Trainee:  aarav@aiskillclaude.com / Trainee@123  (+ 4 more)');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
