const mongoose = require("mongoose");

const voteSchema = new mongoose.Schema(
  {
    voterId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Voter", 
      required: true, 
      unique: true 
    },
    candidateId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Candidate", 
      required: true 
    },
    timestamp: { type: Date, default: Date.now },
    ipAddress: { type: String },
    deviceInfo: { type: String }
  },
  { timestamps: true }
);

// Remove old index if exists and create new one
voteSchema.index({ voterId: 1 }, { unique: true });

module.exports = mongoose.model("Vote", voteSchema);