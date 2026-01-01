const mongoose = require("./db");

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,     // 🔐 added
  phone: String,
  location: String,
  category: String,
  role: String,
  otp: String,
  isVerified: { type: Boolean, default: false }
});

module.exports = mongoose.model("User", userSchema);
