const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    skills: {
      type: [String],
      required: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    experience: {
      type: Number,
      required: true,
    },
    data: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
        marks: { type: Number, min: 0, max: 10, required: true },
        suggestedAnswer: { type: String, required: true },
        feedback: { type: String, required: true },
      },
    ],
    taken_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model("Interview", interviewSchema);

module.exports = Interview;
