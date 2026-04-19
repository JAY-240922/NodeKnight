import mongoose from "mongoose";
const { Schema } = mongoose;

const DisputeSchema = new Schema(
  {
    contractTitle: {
      type: String,
      required: true,
      unique: true, // For prototype linking contract title to dispute
    },
    status: {
      type: String,
      required: true,
      default: "Open", // Open, In Review, Escalated, Resolved (Client), Resolved (Freelancer)
    },
    messages: [
      {
        sender: {
          type: String, // 'Client', 'Freelancer', or 'AIAgent'
          required: true,
        },
        text: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Dispute", DisputeSchema);
