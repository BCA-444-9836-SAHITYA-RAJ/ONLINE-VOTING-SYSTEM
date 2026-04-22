const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const {
  addCandidate,
  deleteCandidate,
  updateCandidate,
  getResults,
  getAllUsers,
  getCandidates,
  createAdmin,
  getAllAdmins,
  deleteAdmin,
  downloadResultsPDF,
  getStats
} = require("../controllers/adminController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });

// ================= ROUTES =================

// Stats Route - YEH IMPORTANT HAI
router.get("/stats", protect, adminOnly, getStats);

// Candidate Routes
router.get("/candidates", protect, adminOnly, getCandidates);
router.post("/candidate", protect, adminOnly, upload.single("photo"), addCandidate);
router.put("/candidate/:id", protect, adminOnly, upload.single("photo"), updateCandidate);
router.delete("/candidate/:id", protect, adminOnly, deleteCandidate);

// Results Routes
router.get("/results", protect, adminOnly, getResults);
router.get("/download-results", protect, adminOnly, downloadResultsPDF);

// User Routes
router.get("/users", protect, adminOnly, getAllUsers);

// Admin Management Routes
router.post("/admin", protect, adminOnly, createAdmin);
router.get("/admins", protect, adminOnly, getAllAdmins);
router.delete("/admin/:id", protect, adminOnly, deleteAdmin);

module.exports = router;