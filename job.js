const mongoose = require("./db");

const jobSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: String,
  location: String,
  budget: Number,
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Job", jobSchema);
