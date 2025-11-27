// Load environment variables
require('dotenv').config();

// Import dependencies
const express = require('express');
const mongoose = require('mongoose');

// Import routes
const recipeRoutes = require('./routes/recipeRoutes');

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Environment variables
const PORT = process.env.PORT || 8000;
const DB_NAME = process.env.MONGO_DB || "FoodEarthDB";
const COLLECTION_NAME = process.env.MONGO_COLLECTION || "Recipes";
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error("Error: MONGO_URI is not defined in .env");
    process.exit(1);
}

// Build MongoDB connection URI
const uri = `${MONGO_URI}/${DB_NAME}?retryWrites=true&w=majority`;

// Connect to MongoDB
mongoose.connect(uri)
    .then(() => console.log(`MongoDB connected: ${DB_NAME}`))
    .catch(err => console.error("MongoDB connection error:", err));

// Mongoose event listeners
mongoose.connection.on("connected", () => console.log("Mongoose connected"));
mongoose.connection.on("error", (err) => console.error("Mongoose error:", err));
mongoose.connection.on("disconnected", () => console.log("Mongoose disconnected"));

// Graceful shutdown
const gracefulShutdown = async () => {
    await mongoose.connection.close();
    console.log("Mongoose disconnected on app termination");
    process.exit(0);
};

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);

// Test route
app.get('/', (req, res) => {
    res.send('FoodEarth API is running!');
});

// Mount routes
app.use('/api/recipes', recipeRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal Server Error", details: err.message });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
});
