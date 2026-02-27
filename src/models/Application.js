import mongoose from "mongoose";

const scoreSnapshotSchema = new mongoose.Schema(
  {
    finalScore: Number,
    components: {
      skills: Number,
      experience: Number,
      education: Number,
      semantic: Number
    },
    skillsDetail: {
      matched: [String],
      missing: [String],
      bonus: [String],
      technicalScore: Number,
      softScore: Number
    },
    timeline: {
      entries: [
        {
          role: String,
          company: String,
          startDate: String,
          endDate: String
        }
      ],
      gaps: [
        {
          from: String,
          to: String,
          months: Number
        }
      ],
      overlaps: [
        {
          from: String,
          to: String
        }
      ]
    },
    aiStatus: String,
    explanation: String
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    resumeFileMeta: {
      filename: String,
      mimetype: String,
      size: Number,
      path: String
    },
    resumeText: { type: String },
    status: {
      type: String,
      enum: ["submitted", "accepted", "rejected"],
      default: "submitted"
    },
    scoreSnapshot: scoreSnapshotSchema
  },
  { timestamps: true }
);

export const Application = mongoose.model("Application", applicationSchema);

