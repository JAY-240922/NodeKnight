import mongoose from "mongoose";

const freelancerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    primarySkill: { type: String, required: true },
    experienceLevel: { type: String, required: true },
    skills: [{ type: String }],
    portfolioLink: { type: String, default: "" },
    preferredProjectBudget: { type: String, required: true },
    bio: { type: String, maxlength: 2000 },
  },
  { timestamps: true }
);

export default mongoose.model("Freelancer", freelancerSchema);
