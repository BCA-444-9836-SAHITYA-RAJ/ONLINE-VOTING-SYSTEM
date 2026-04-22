const jwt = require("jsonwebtoken");
const { Admin, Voter } = require("../models/User");

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    let user = await Admin.findById(decoded.id).select("-password");
    let role = "admin";
    
    if (!user) {
      user = await Voter.findById(decoded.id).select("-password");
      role = "voter";
    }
    
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = { id: decoded.id, role: role };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    return res.status(403).json({ message: "Admin only access" });
  }
};

exports.voterOnly = (req, res, next) => {
  if (req.user && req.user.role === "voter") {
    next();
  } else {
    return res.status(403).json({ message: "Voter only access" });
  }
};