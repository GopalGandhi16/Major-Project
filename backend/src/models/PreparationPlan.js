import mongoose from 'mongoose';

const taskItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['problem', 'theory', 'assessment', 'revision', 'interview', 'project'],
      default: 'problem',
    },
    estimatedMinutes: { type: Number, default: 45 },
    link: { type: String, default: '' },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const dailyRoadmapItemSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    phase: { type: String, default: 'Core Preparation' },
    learningObjectives: { type: String, default: '' },
    topics: { type: [String], default: [] },
    dsaPractice: { type: String, default: '' },
    companySpecificPrep: { type: String, default: '' },
    estimatedHours: { type: Number, default: 3 },
    exercises: { type: [String], default: [] },
    completionCriteria: { type: String, default: '' },
    completed: { type: Boolean, default: false },
    isCurrent: { type: Boolean, default: false },
    tasks: { type: [taskItemSchema], default: [] },
  },
  { _id: false }
);

const preparationPlanSchema = new mongoose.Schema(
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
      required: true,
      trim: true,
    },
    companyId: {
      type: String,
      default: '',
      trim: true,
    },
    durationDays: {
      type: Number,
      enum: [7, 15, 30],
      default: 15,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Completed', 'Archived'],
      default: 'Active',
    },
    startDate: {
      type: String,
      default: () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    },
    targetDate: {
      type: String,
      default: '',
    },
    totalTasks: {
      type: Number,
      default: 0,
    },
    completedTasks: {
      type: Number,
      default: 0,
    },
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    currentDay: {
      type: Number,
      default: 1,
    },
    companyContext: {
      overview: { type: String, default: '' },
      ctc: { type: String, default: '' },
      stipend: { type: String, default: '' },
      locations: { type: String, default: '' },
      eligibility: { type: String, default: '' },
      academicRequirements: { type: String, default: '' },
      selectionProcess: { type: String, default: '' },
      requiredSkills: { type: String, default: '' },
      pageStart: { type: Number, default: 0 },
      pageEnd: { type: Number, default: 0 },
    },
    studentContext: {
      resumeAtsScore: { type: Number, default: 0 },
      matchedSkills: { type: [String], default: [] },
      missingSkills: { type: [String], default: [] },
      cgpa: { type: String, default: '' },
      branch: { type: String, default: '' },
    },
    dailyRoadmap: {
      type: [dailyRoadmapItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

preparationPlanSchema.index({ user: 1, createdAt: -1 });

export const PreparationPlan = mongoose.model('PreparationPlan', preparationPlanSchema);
export default PreparationPlan;
