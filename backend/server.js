const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

dotenv.config();

const connectDB = require("./config/db");
const { Admin } = require("./models/User");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const voterRoutes = require("./routes/voterRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/voter", voterRoutes);

app.get("/", (req, res) => {
  res.send("Online Voting System API running");
});

async function createMainAdmin() {
  try {
    const adminExists = await Admin.findOne({ email: "admin@gmail.com" });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await Admin.create({
        name: "Main Admin",
        email: "admin@gmail.com",
        password: hashedPassword,
        mobile: "9999999999"
      });
      console.log("=".repeat(50));
      console.log("✅ MAIN ADMIN CREATED");
      console.log("📧 Email: admin@gmail.com");
      console.log("🔑 Password: admin123");
      console.log("=".repeat(50));
    } else {
      console.log("✅ Main Admin exists: admin@gmail.com / admin123");
    }
  } catch (err) {
    console.log("Admin creation error:", err.message);
  }
}

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, async () => {
    console.log(`🚀 Server running on port ${PORT}`);
    await createMainAdmin();
  });
});