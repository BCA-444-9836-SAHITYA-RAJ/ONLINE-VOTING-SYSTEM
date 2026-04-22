const { Admin, Voter } = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { generateToken } = require("../config/jwt");

// ================= SIGNUP =================
exports.signup = async (req, res) => {
  try {
    const { name, email, password, mobile, dob } = req.body;

    if (!name || !email || !password || !mobile || !dob) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Age validation (18+)
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    if (age < 18) {
      return res.status(400).json({ message: "You must be 18 years or older to register" });
    }

    const userExist = await Voter.findOne({ email });
    if (userExist) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let profilePhoto = "default-profile.png";
    if (req.file) {
      profilePhoto = req.file.filename;
    }

    const user = await Voter.create({
      name,
      email,
      mobile,
      dob,
      password: hashedPassword,
      profilePhoto
    });

    res.status(201).json({ message: "Signup successful", userId: user._id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= LOGIN =================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    let user = await Admin.findOne({ email });
    let role = "admin";

    if (!user) {
      user = await Voter.findOne({ email });
      role = "voter";
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken({ _id: user._id, role: role });

    res.json({ token, role, userId: user._id, name: user.name });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= FORGOT PASSWORD =================
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    let user = await Admin.findOne({ email });
    if (!user) {
      user = await Voter.findOne({ email });
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetToken = resetToken;
    user.resetTokenExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    res.json({ message: "Reset token generated", resetToken });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ================= RESET PASSWORD =================
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    let user = await Admin.findOne({
      resetToken: token,
      resetTokenExpire: { $gt: Date.now() }
    });

    if (!user) {
      user = await Voter.findOne({
        resetToken: token,
        resetTokenExpire: { $gt: Date.now() }
      });
    }

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpire = undefined;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};