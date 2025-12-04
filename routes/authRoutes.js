// Import the express library to create a router
const express = require("express");
// Import the express-validator library to check if the user entered the correct information
const { body } = require("express-validator");
// Import the auth controller to handle the logic for the authentication routes
const {
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/authController");
// Import the User model to interact with the database
const User = require("../models/user");

// Create a new router
const router = express.Router();

// This route handles the creation of a new user account
router.post(
  "/register",
  [
    // Check if the username is not empty
    body("username", "Username is required").notEmpty().trim(),
    // Check if the email is a valid email address
    body("email", "Please enter a valid email address")
      .isEmail()
      .normalizeEmail()
      // Check if the email is already being used by another account
      .custom(async (value) => {
        const user = await User.findOne({ email: value });
        if (user) {
          return Promise.reject(
            "An account with this email already exists. Please log in."
          );
        }
      }),
    // Check if the password is at least 6 characters long
    body("password", "Password must be at least 6 characters long").isLength({
      min: 6,
    }),
    // Check if the password and confirm password fields match
    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match.");
      }
      return true;
    }),
  ],
  registerUser
);

// This route logs in a user
router.post(
  "/login",
  [
    // Check if the email is a valid email address
    body("email", "Please enter a valid email").isEmail().normalizeEmail(),
    // Check if the password is not empty
    body("password", "Password cannot be empty").notEmpty(),
  ],
  loginUser
);

// This route logs out a user
router.get("/logout", logoutUser);

// Export the router to be used in other files
module.exports = router;
