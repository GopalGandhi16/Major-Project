import mongoose from 'mongoose';

const testCaseResultSchema = new mongoose.Schema(
  {
    testCaseIndex: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    status: { type: String, required: true },
    input: { type: String },
    expectedOutput: { type: String },
    actualOutput: { type: String },
    executionTime: { type: String },
    memory: { type: Number },
    isHidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const executionResultSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        'Accepted',
        'Wrong Answer',
        'Compilation Error',
        'Runtime Error',
        'Time Limit Exceeded',
        'Not Submitted',
        'Execution Error',
        'Pending',
      ],
      default: 'Pending',
    },
    passed: { type: Boolean, default: false },
    totalTestCases: { type: Number, default: 0 },
    passedTestCases: { type: Number, default: 0 },
    compileOutput: { type: String, default: null },
    runtimeError: { type: String, default: null },
    testCaseResults: [testCaseResultSchema],
  },
  { _id: false }
);

const questionEvaluationSchema = new mongoose.Schema(
  {
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    technicalAccuracy: { type: Number, min: 0, max: 100, default: 0 },
    communication: { type: Number, min: 0, max: 100, default: 0 },
    completeness: { type: Number, min: 0, max: 100, default: 0 },
    status: { type: String, default: 'Not Submitted' },
    passed: { type: Boolean, default: false },
    strengths: [{ type: String }],
    areasForImprovement: [{ type: String }],
    aiFeedback: { type: String },
    evaluatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const sessionQuestionSchema = new mongoose.Schema({
  questionId: { type: String, required: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  questionType: { type: String, enum: ['coding', 'theory'], default: 'coding' },
  difficulty: { type: String, required: true },
  prompt: { type: String, required: true },
  sampleCodeTemplate: { type: String, default: '' },
  language: { type: String, default: 'java' },
  driverHarness: { type: mongoose.Schema.Types.Mixed, default: null },
  testCases: [
    {
      id: Number,
      input: String,
      expectedOutput: String,
      isHidden: { type: Boolean, default: false },
    },
  ],
  hints: [{ type: String }],
  modelAnswer: { type: String },
  userAnswer: { type: String, default: '' },
  submittedAt: { type: Date },
  isEvaluated: { type: Boolean, default: false },
  executionResult: executionResultSchema,
  evaluation: questionEvaluationSchema,
});

const mockInterviewSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      default: 'Software Engineer',
      trim: true,
    },
    interviewType: {
      type: String,
      default: 'Technical DSA',
    },
    difficulty: {
      type: String,
      default: 'Medium-Hard',
    },
    questionCount: {
      type: Number,
      default: 3,
    },
    durationMinutes: {
      type: Number,
      default: 30,
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
      index: true,
    },
    questions: [sessionQuestionSchema],
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    technicalScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    commScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const MockInterviewSession = mongoose.model('MockInterviewSession', mockInterviewSessionSchema);

export default MockInterviewSession;
