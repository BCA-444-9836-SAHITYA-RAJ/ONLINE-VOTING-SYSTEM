const { Voter } = require("../models/User");
const Candidate = require("../models/Candidate");
const Vote = require("../models/vote");
const Party = require("../models/Party");
// ===============================
// GET VOTER PROFILE
// ===============================
exports.getProfile = async (req, res) => {
  try {
    const user = await Voter.findById(req.user.id).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// GET ALL CANDIDATES
// ===============================
exports.getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find();
    const formattedCandidates = candidates.map(c => ({
      _id: c._id,
      name: c.name,
      party: c.partyName || "Unknown",
      photo: c.photo
    }));
    res.json(formattedCandidates);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// CAST VOTE
// ===============================
exports.castVote = async (req, res) => {
  try {
    const { candidateId } = req.body;
    const userId = req.user.id;

    if (!candidateId) {
      return res.status(400).json({ message: "Candidate ID required" });
    }

    const voter = await Voter.findById(userId);
    if (!voter) {
      return res.status(404).json({ message: "Voter not found" });
    }

    const existingVote = await Vote.findOne({ voterId: userId });
    if (existingVote) {
      return res.status(400).json({ message: "You have already voted" });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }

    await Vote.create({
      voterId: userId,
      candidateId: candidateId,
      timestamp: new Date(),
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent']
    });

    await Voter.updateOne({ _id: userId }, { $set: { hasVoted: true } });

    res.json({ success: true, message: "Vote cast successfully!" });
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      res.status(400).json({ message: "You have already voted!" });
    } else {
      res.status(500).json({ message: "Server error" });
    }
  }
};

// ===============================
// GET VOTE STATUS
// ===============================
exports.getVoteStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const existingVote = await Vote.findOne({ voterId: userId });
    const hasVoted = !!existingVote;
    
    await Voter.updateOne({ _id: userId }, { $set: { hasVoted: hasVoted } });
    
    res.json({ hasVoted: hasVoted });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// GET RESULTS
// ===============================
exports.getResults = async (req, res) => {
  try {
    const candidates = await Candidate.find();
    
    if (!candidates || candidates.length === 0) {
      return res.json({ candidates: [], totalVotes: 0 });
    }
    
    let votes = [];
    try {
      votes = await Vote.find();
    } catch(e) {
      votes = [];
    }
    
    const voteCounts = {};
    votes.forEach(vote => {
      if (vote && vote.candidateId) {
        const candidateId = vote.candidateId.toString();
        voteCounts[candidateId] = (voteCounts[candidateId] || 0) + 1;
      }
    });
    
    let results = [];
    let totalVotes = 0;
    
    for (const candidate of candidates) {
      const votesCount = voteCounts[candidate._id.toString()] || 0;
      totalVotes += votesCount;
      results.push({
        _id: candidate._id,
        name: candidate.name,
        party: candidate.partyName || "Unknown",
        votes: votesCount,
        percentage: 0
      });
    }
    
    results.sort((a, b) => b.votes - a.votes);
    
    const finalResults = results.map(c => ({
      ...c,
      percentage: totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : 0
    }));
    
    return res.json({ candidates: finalResults, totalVotes });
  } catch (error) {
    console.error("Voter get results error:", error);
    return res.json({ candidates: [], totalVotes: 0 });
  }
};