import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: { type: String, required: true },
    descriptionText: { type: String, required: true },
    requiredSkills: [{ type: String }],
    softSkills: [{ type: String }],
    minYears: { type: Number },
    educationMin: { type: String },
    status: {
      type: String,
      enum: ["open", "closed", "archived"],
      default: "open"
    }
  },
  { timestamps: true }
);

export const Job = mongoose.model("Job", jobSchema);

