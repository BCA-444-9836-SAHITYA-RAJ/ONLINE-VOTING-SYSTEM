const express = require("express");
const router = express.Router();
const { protect, voterOnly } = require("../middleware/authMiddleware");
const {
  getProfile,
  getCandidates,
  castVote,
  getVoteStatus,
  getResults
} = require("../controllers/voterController");

router.get("/profile", protect, voterOnly, getProfile);
router.get("/candidates", protect, voterOnly, getCandidates);
router.post("/vote", protect, voterOnly, castVote);
router.get("/status", protect, voterOnly, getVoteStatus);
router.get("/results", protect, voterOnly, getResults);

module.exports = router;