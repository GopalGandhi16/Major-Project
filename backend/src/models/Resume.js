import mongoose from 'mongoose';

const skillItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: String, default: 'Intermediate', trim: true },
    verified: { type: Boolean, default: true },
  },
  { _id: false }
);

const projectItemSchema = new mongoose.Schema(
  {
    id: { type: String, default: () => `p_${Date.now()}_${Math.random().toString(36).substring(2, 7)}` },
    title: { type: String, required: true, trim: true },
    techStack: { type: [String], default: [] },
    bullets: { type: [String], default: [] },
  },
  { _id: false }
);

const experienceItemSchema = new mongoose.Schema(
  {
    id: { type: String, default: () => `exp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}` },
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    duration: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    bullets: { type: [String], default: [] },
  },
  { _id: false }
);

const educationItemSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, default: '', trim: true },
    year: { type: String, default: '', trim: true },
    score: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileInfo: {
      fileName: { type: String, required: true, trim: true },
      fileSize: { type: String, required: true, trim: true },
      uploadDate: {
        type: String,
        default: () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      },
      parsingStatus: {
        type: String,
        enum: ['Parsed Successfully', 'Parsing Failed', 'Empty Text'],
        default: 'Parsed Successfully',
      },
      atsScore: { type: Number, default: 70, min: 0, max: 100 },
    },
    // Extracted raw text stored privately (excluded from default queries)
    rawText: {
      type: String,
      select: false,
    },
    // Safe storage path stored privately
    storagePath: {
      type: String,
      select: false,
    },
    // Flag to identify successfully parsed resumes for queries
    isSuccess: {
      type: Boolean,
      default: true,
      index: true,
    },
    skillsByCategory: {
      Languages: { type: [skillItemSchema], default: [] },
      'Frameworks & Libraries': { type: [skillItemSchema], default: [] },
      'Databases & Tools': { type: [skillItemSchema], default: [] },
      'Core CS Fundamentals': { type: [skillItemSchema], default: [] },
    },
    projects: {
      type: [projectItemSchema],
      default: [],
    },
    experience: {
      type: [experienceItemSchema],
      default: [],
    },
    education: {
      type: [educationItemSchema],
      default: [],
    },
    analysisSummary: {
      atsScore: { type: Number, default: 70, min: 0, max: 100 },
      verdict: {
        type: String,
        default: 'Candidate Profile Analyzed',
      },
      strengths: {
        type: [String],
        default: [],
      },
      improvements: {
        type: [String],
        default: [],
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.rawText;
        delete ret.storagePath;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound index for querying latest successfully parsed resume per user
resumeSchema.index({ user: 1, isSuccess: 1, createdAt: -1 });

// Helper to return clean, safe client object
resumeSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  delete obj._id;
  delete obj.rawText;
  delete obj.storagePath;
  delete obj.__v;
  return obj;
};

export const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;
