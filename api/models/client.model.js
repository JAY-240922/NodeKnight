import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    accountType: { type: String, required: true },
    companyName: { type: String },
    industry: { type: String, required: true },
    typicalProjectBudget: { type: String, required: true },
    hiringFrequency: { type: String, required: true },
    workDescription: { type: String, maxlength: 2000 },
  },
  { timestamps: true }
);

export default mongoose.model("Client", clientSchema);
