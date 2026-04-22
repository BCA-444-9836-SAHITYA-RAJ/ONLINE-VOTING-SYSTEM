const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    partyId: { type: mongoose.Schema.Types.ObjectId, ref: "Party" },
    partyName: { type: String, required: true },  // IMPORTANT: This field must exist
    photo: { type: String, default: "default-candidate.png" },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Candidate", candidateSchema);