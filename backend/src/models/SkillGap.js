import mongoose from 'mongoose';

const matchedSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: 'General Technical' },
    studentLevel: { type: String, default: 'Intermediate' },
    requiredLevel: { type: String, default: 'Required' },
    status: { type: String, default: 'Verified' },
    evidence: { type: String, default: '' },
  },
  { _id: false }
);

const missingCriticalSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: 'Core Requirement' },
    priority: { type: String, default: 'High' },
    gap: { type: String, default: 'Critical Gap' },
    requiredLevel: { type: String, default: 'Mandatory' },
    impact: { type: String, default: 'Primary OA and Technical Round filter' },
  },
  { _id: false }
);

const missingPreferredSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: 'Good to Have' },
    priority: { type: String, default: 'Medium' },
    gap: { type: String, default: 'Secondary Gap' },
    requiredLevel: { type: String, default: 'Preferred' },
  },
  { _id: false }
);

const weakSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: 'Needs Focus' },
    studentLevel: { type: String, default: 'Foundational' },
    requiredLevel: { type: String, default: 'Advanced' },
    priority: { type: String, default: 'High' },
    recommendation: { type: String, default: '' },
  },
  { _id: false }
);

const actionPlanItemSchema = new mongoose.Schema(
  {
    id: { type: String, default: () => `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}` },
    urgency: { type: String, default: 'High' },
    category: { type: String, default: 'Preparation' },
    topic: { type: String, required: true },
    description: { type: String, default: '' },
    estimatedHours: { type: Number, default: 8 },
  },
  { _id: false }
);

const competencyItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    current: { type: Number, default: 50 },
    required: { type: Number, default: 80 },
  },
  { _id: false }
);

const skillGapSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    jobDescription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobDescription',
      required: true,
    },
    targetCompany: {
      type: String,
      required: true,
      trim: true,
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    overallReadinessScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    scoringMethodology: {
      type: String,
      default:
        'Deterministic weighted match: 70% mandatory technical requirements + 30% preferred skills. Not an official ATS or recruiter hiring guarantee.',
    },
    matchedSkills: {
      type: [matchedSkillSchema],
      default: [],
    },
    missingCriticalSkills: {
      type: [missingCriticalSkillSchema],
      default: [],
    },
    missingPreferredSkills: {
      type: [missingPreferredSkillSchema],
      default: [],
    },
    weakSkills: {
      type: [weakSkillSchema],
      default: [],
    },
    priorityActionPlan: {
      type: [actionPlanItemSchema],
      default: [],
    },
    competencyComparison: {
      type: [competencyItemSchema],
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

skillGapSchema.index({ user: 1, createdAt: -1 });

skillGapSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  delete obj._id;
  delete obj.__v;
  return obj;
};

export const SkillGap = mongoose.model('SkillGap', skillGapSchema);
export default SkillGap;
