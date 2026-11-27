import mongoose from 'mongoose';

const jobDescriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role or designation is required'],
      trim: true,
      maxlength: [120, 'Role title cannot exceed 120 characters'],
    },
    rawContent: {
      type: String,
      required: [true, 'Job description content is required'],
    },
    extractedRequirements: {
      roleTitle: { type: String, default: '' },
      companyName: { type: String, default: '' },
      experience: { type: String, default: null }, // null if not specified
      cgpaCutoff: { type: String, default: null }, // null if not specified
      eligibleDegrees: { type: [String], default: [] },
      eligibleBatches: { type: [String], default: [] },
      mustHaveSkills: { type: [String], default: [] },
      goodToHaveSkills: { type: [String], default: [] },
      responsibilities: { type: [String], default: [] },
      primaryDomain: { type: String, default: 'Software Engineering' },
      oaFormat: { type: String, default: null }, // null if not specified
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

jobDescriptionSchema.index({ user: 1, createdAt: -1 });

jobDescriptionSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  delete obj._id;
  delete obj.__v;
  return obj;
};

export const JobDescription = mongoose.model('JobDescription', jobDescriptionSchema);
export default JobDescription;
