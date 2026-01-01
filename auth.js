const express = require("express");
const User = require("./User");
const Job = require("./job");
const bcrypt = require("bcryptjs");
const router = express.Router();

// ================= REGISTER =================
router.post("/register", async (req, res) => {
  try {
    console.log("📥 Register data:", req.body); // 🔥 ADD THIS

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Missing data" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const user = new User({
      ...req.body,
      password: hashedPassword,
      otp,
      isVerified: false
    });

    await user.save();   // 🔥 ACTUAL DB INSERT

    console.log("✅ User saved to DB");

    res.json({ message: "OTP generated", otp });

  } catch (err) {
    console.log("❌ Register error:", err);
    res.status(500).json({ message: "Registration failed" });
  }
});

// ================= VERIFY OTP =================
router.post("/verify", async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email, otp });
  if (!user) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  user.isVerified = true;
  user.otp = "";
  await user.save();

  res.json({ message: "Verified successfully" });
});

// ================= LOGIN =================
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, isVerified: true });
  if (!user) {
    return res.status(400).json({ message: "User not found or not verified" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Incorrect password" });
  }

  res.json(user);
});

// ================= SEARCH WORKERS =================
router.get("/workers", async (req, res) => {
  const query = { role: "Worker", isVerified: true };
  if (req.query.location) query.location = new RegExp(req.query.location, 'i');
  if (req.query.category) query.category = new RegExp(req.query.category, 'i');

  const workers = await User.find(query);
  res.json(workers);
});

// ================= POST JOB =================
router.post("/jobs", async (req, res) => {
  const user = JSON.parse(req.headers.user);
  if (user.role !== 'Employer') {
    return res.status(403).json({ message: "Only employers can post jobs" });
  }

  const { title, description, category, location, budget } = req.body;

  const job = new Job({
    title,
    description,
    category,
    location,
    budget,
    employer: user._id
  });

  await job.save();
  res.json({ message: "Job posted successfully" });
});

// ================= GET JOBS =================
router.get("/jobs", async (req, res) => {
  const jobs = await Job.find().populate('employer', 'name');
  res.json(jobs);
});

// ================= APPLY TO JOB =================
router.post("/jobs/:id/apply", async (req, res) => {
  const user = JSON.parse(req.headers.user);
  if (user.role !== 'Worker') {
    return res.status(403).json({ message: "Only workers can apply to jobs" });
  }

  const job = await Job.findById(req.params.id);
  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  if (job.applicants.includes(user._id)) {
    return res.status(400).json({ message: "Already applied" });
  }

  job.applicants.push(user._id);
  await job.save();
  res.json({ message: "Applied successfully" });
});

// ================= GET MY JOBS =================
router.get("/myjobs", async (req, res) => {
  const user = JSON.parse(req.headers.user);

  if (user.role === 'Employer') {
    const jobs = await Job.find({ employer: user._id }).populate('applicants', 'name email phone');
    res.json(jobs);
  } else {
    const jobs = await Job.find({ applicants: user._id }).populate('employer', 'name');
    res.json(jobs);
  }
});

module.exports = router;
