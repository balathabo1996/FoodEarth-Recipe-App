// Import the express library to create a router
const express = require("express");
// Create a new router
const router = express.Router();
// Import the express-validator library to check if the user entered the correct information
const { body } = require("express-validator");
// Import the user controller to handle the logic for the user routes
const {
  renderProfilePage,
  updateUsername,
  updateEmail,
  updatePassword,
  toggleFavorite,
  getFavorites,
  getMealPlan,
  addToMealPlan,
  removeFromMealPlan,
} = require("../controllers/userController");
// Import the authentication middleware to protect the routes
const { protect } = require("../middleware/authMiddleware");

// This route shows the user's profile page
router.get("/profile", protect, renderProfilePage);

// This route handles the updating of the user's username
router.post(
  "/profile/username",
  protect,
  // Check if the username is not empty
  [body("username", "Username is required").notEmpty().trim()],
  updateUsername
);

// This route handles the updating of the user's email
router.post(
  "/profile/email",
  protect,
  // Check if the email is a valid email address
  [body("email", "Please enter a valid email").isEmail().normalizeEmail()],
  updateEmail
);

// This route handles the updating of the user's password
router.post(
  "/profile/password",
  protect,
  [
    // Check if the current password is not empty
    body("currentPassword", "Current password is required").notEmpty(),
    // Check if the new password is at least 6 characters long
    body("newPassword", "New password must be at least 6 characters").isLength({
      min: 6,
    }),
    // Check if the new password and confirm new password fields match
    body("confirmNewPassword").custom((value, { req }) => {
      if (value !== req.body.newPassword)
        throw new Error("New passwords do not match.");
      return true;
    }),
  ],
  updatePassword
);

// Route to get user favorites
router.get("/favorites", protect, getFavorites);

// Route to toggle a favorite
router.post("/favorites/:recipeId", protect, toggleFavorite);

// Meal Planner Routes
router.get("/planner", protect, getMealPlan);
router.post("/planner", protect, addToMealPlan);
router.post("/planner/remove/:itemId", protect, removeFromMealPlan);

// Export the router to be used in other files
module.exports = router;
