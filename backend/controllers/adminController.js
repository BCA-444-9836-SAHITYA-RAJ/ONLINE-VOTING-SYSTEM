const { Admin, Voter } = require("../models/User");
const Candidate = require("../models/Candidate");

const Vote = require("../models/vote");
const bcrypt = require("bcryptjs");
const PDFDocument = require("pdfkit");

// ===============================
// ADD CANDIDATE
// ===============================
exports.addCandidate = async (req, res) => {
  try {
    const { name, party } = req.body;

    if (!name || !party) {
      return res.status(400).json({ message: "Name and party required" });
    }

    let partyDoc = await Party.findOne({ name: party });
    if (!partyDoc) {
      partyDoc = await Party.create({ name: party, shortName: party });
    }

    const candidate = await Candidate.create({
      name: name.trim(),
      partyName: party.trim(),
      partyId: partyDoc._id,
      photo: req.file ? req.file.filename : "default-candidate.png"
    });

    res.json({ message: "Candidate added successfully", candidate });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// GET ALL CANDIDATES
// ===============================
exports.getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().populate("partyId");
    const formattedCandidates = candidates.map(c => ({
      _id: c._id,
      name: c.name,
      party: c.partyName || (c.partyId ? c.partyId.name : "Unknown"),
      photo: c.photo
    }));
    res.json(formattedCandidates);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// DELETE CANDIDATE
// ===============================
exports.deleteCandidate = async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ message: "Candidate deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// UPDATE CANDIDATE
// ===============================
exports.updateCandidate = async (req, res) => {
  try {
    const { name, party } = req.body;
    const candidate = await Candidate.findById(req.params.id);

    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }

    if (name) candidate.name = name.trim();
    if (party) {
      candidate.partyName = party.trim();
      let partyDoc = await Party.findOne({ name: party });
      if (!partyDoc) {
        partyDoc = await Party.create({ name: party, shortName: party });
      }
      candidate.partyId = partyDoc._id;
    }
    if (req.file) candidate.photo = req.file.filename;

    await candidate.save();
    res.json({ message: "Candidate updated successfully", candidate });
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
    
    const results = [];
    let totalVotes = 0;
    
    for (const candidate of candidates) {
      const votesCount = voteCounts[candidate._id.toString()] || 0;
      totalVotes += votesCount;
      results.push({
        _id: candidate._id,
        name: candidate.name,
        party: candidate.partyName || "Unknown",
        photo: candidate.photo,
        votes: votesCount
      });
    }
    
    results.sort((a, b) => b.votes - a.votes);
    
    return res.json({ candidates: results, totalVotes });
  } catch (error) {
    console.error("Get results error:", error);
    return res.json({ candidates: [], totalVotes: 0 });
  }
};

// ===============================
// GET DASHBOARD STATS (FIXED - Yehi wala function important hai)
// ===============================
exports.getStats = async (req, res) => {
  try {
    // Total voters count
    const totalVoters = await Voter.countDocuments();
    
    // Total candidates count
    const totalCandidates = await Candidate.countDocuments();
    
    // Total votes count - Votes collection se direct count
    const totalVotes = await Vote.countDocuments();
    
    console.log("📊 Stats - Voters:", totalVoters, "| Candidates:", totalCandidates, "| Votes:", totalVotes);
    
    res.json({
      totalVoters: totalVoters,
      totalCandidates: totalCandidates,
      totalVotes: totalVotes
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.json({ 
      totalVoters: 0, 
      totalCandidates: 0, 
      totalVotes: 0 
    });
  }
};

// ===============================
// DOWNLOAD RESULTS PDF
// ===============================
exports.downloadResultsPDF = async (req, res) => {
  try {
    const candidates = await Candidate.find();
    
    if (!candidates || candidates.length === 0) {
      return res.status(404).json({ message: "No candidates found" });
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
    
    let results = candidates.map(candidate => ({
      name: candidate.name,
      party: candidate.partyName || "Unknown",
      votes: voteCounts[candidate._id.toString()] || 0
    }));
    
    results.sort((a, b) => b.votes - a.votes);
    const totalVotes = results.reduce((sum, c) => sum + c.votes, 0);
    
    const doc = new PDFDocument();
    const filename = `election_results_${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    doc.pipe(res);

    doc.fontSize(25).text('Election Results', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('Rank', 50, doc.y, { width: 80 });
    doc.text('Candidate Name', 130, doc.y, { width: 200 });
    doc.text('Party', 330, doc.y, { width: 120 });
    doc.text('Votes', 450, doc.y, { width: 80 });
    doc.text('Percentage', 530, doc.y, { width: 80 });
    doc.moveDown();
    doc.strokeColor('#000000').lineWidth(1).moveTo(50, doc.y).lineTo(580, doc.y).stroke();
    doc.moveDown(0.5);

    doc.font('Helvetica');
    results.forEach((c, index) => {
      const percentage = totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : 0;
      doc.text((index + 1).toString(), 50, doc.y, { width: 80 });
      doc.text(c.name, 130, doc.y, { width: 200 });
      doc.text(c.party, 330, doc.y, { width: 120 });
      doc.text(c.votes.toString(), 450, doc.y, { width: 80 });
      doc.text(percentage + '%', 530, doc.y, { width: 80 });
      doc.moveDown();
    });

    doc.moveDown();
    doc.font('Helvetica-Bold');
    doc.text(`Total Votes Cast: ${totalVotes}`, 50, doc.y);
    if (results[0]) {
      doc.text(`Winner: ${results[0].name} (${results[0].party})`, 50, doc.y + 20);
    }
    doc.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate PDF" });
  }
};

// ===============================
// GET ALL VOTERS
// ===============================
exports.getAllUsers = async (req, res) => {
  try {
    const voters = await Voter.find().select("-password");
    res.json(voters);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// CREATE NEW ADMIN
// ===============================
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, mobile } = req.body;

    const existingUser = await Admin.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = await Admin.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      mobile: mobile.trim(),
      password: hashedPassword,
      createdBy: req.user.id
    });

    res.json({ success: true, message: "Admin created successfully", admin: newAdmin });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// GET ALL ADMINS
// ===============================
exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select("-password");
    res.json(admins);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// DELETE ADMIN
// ===============================
exports.deleteAdmin = async (req, res) => {
  try {
    const adminToDelete = await Admin.findById(req.params.id);
    
    if (!adminToDelete) {
      return res.status(404).json({ message: "Admin not found" });
    }
    
    if (adminToDelete.email === "admin@gmail.com") {
      return res.status(403).json({ message: "Cannot delete Main Admin!" });
    }
    
    if (adminToDelete._id.toString() === req.user.id) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }
    
    await Admin.findByIdAndDelete(req.params.id);
    res.json({ message: "Admin deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};