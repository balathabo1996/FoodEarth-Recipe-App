// server.js
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const express = require("express");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Test MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("✅ MongoDB connected successfully"))
.catch(err => console.error("❌ MongoDB connection error:", err));

app.get("/", (req, res) => {
    res.send("FoodEarth API is running");
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
