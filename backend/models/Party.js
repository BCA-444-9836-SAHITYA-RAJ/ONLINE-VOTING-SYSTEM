const mongoose = require("mongoose");

const partySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    shortName: { type: String },
    symbol: { type: String, default: "default-symbol.png" },
    logo: { type: String, default: "default-party.png" },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Party", partySchema);