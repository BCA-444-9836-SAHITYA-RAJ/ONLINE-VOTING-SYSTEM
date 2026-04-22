const mongoose = require("mongoose");

const electionResultSchema = new mongoose.Schema(
  {
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate", required: true },
    candidateName: { type: String, required: true },
    party: { type: String, required: true },
    totalVotes: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    rank: { type: Number },
    isWinner: { type: Boolean, default: false },
    calculatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ElectionResult", electionResultSchema);