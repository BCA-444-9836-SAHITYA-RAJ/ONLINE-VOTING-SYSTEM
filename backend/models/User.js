const mongoose = require("mongoose");

// Admin Schema
const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    mobile: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, default: "admin" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    resetToken: String,
    resetTokenExpire: Date
  },
  { timestamps: true }
);

// Voter Schema
const voterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    mobile: { type: String, required: true },
    dob: { type: Date, required: true },
    password: { type: String, required: true },
    profilePhoto: { type: String, default: "default-profile.png" },
    role: { type: String, default: "voter" },
    hasVoted: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    resetToken: String,
    resetTokenExpire: Date
  },
  { timestamps: true }
);

const Admin = mongoose.model("Admin", adminSchema);
const Voter = mongoose.model("Voter", voterSchema);

module.exports = { Admin, Voter };