const express = require("express");
const cors = require("cors");
const path = require("path");
const auth = require("./auth");

const app = express();

app.use(cors());
app.use(express.json());   // 🔥 REQUIRED

// Serve static files from the frontend directory
app.use(express.static(path.join(__dirname, "../frontend")));

app.use("/auth", auth);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
