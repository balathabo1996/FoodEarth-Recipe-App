// Import the express library to create a router
const express = require("express");
// Create a new router
const router = express.Router();

// Import controllers
const recipeController = require("../controllers/recipeController");
const authController = require("../controllers/authController");
const { checkUser } = require("../middleware/authMiddleware");

// --- MVC Route Definition ---
// This file acts as the "Central Hub" for top-level pages.
// It maps specific URLs (like /, /login) to the corresponding Controller functions.
// This keeps the server.js file clean and follows the Separation of Concerns principle.

// Home Route: Loads the main landing page with recipes
router.get("/", checkUser, recipeController.renderHomePage);

// Auth Page Routes: Delegating the rendering logic to the AuthController
// This ensures that the "View" logic (rendering HTML) is separated from the "Route" definition.
router.get("/login", authController.renderLoginPage);
router.get("/register", authController.renderRegisterPage);

module.exports = router;
