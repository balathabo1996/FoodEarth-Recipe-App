const express = require("express");
const { body } = require("express-validator");
const {
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/authController");
const User = require("../models/user");

const router = express.Router();

// Register normal user
router.post(
  "/register",
  [
    body("username", "Username is required").notEmpty().trim(),
    body("email", "Please enter a valid email address")
      .isEmail()
      .normalizeEmail()
      .custom(async (value) => {
        const user = await User.findOne({ email: value });
        if (user) {
          return Promise.reject(
            "An account with this email already exists. Please log in."
          );
        }
      }),
    body("password", "Password must be at least 6 characters long").isLength({
      min: 6,
    }),
    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match.");
      }
      return true;
    }),
  ],
  registerUser
);

// Login (normal user or admin)
router.post(
  "/login",
  [
    body("email", "Please enter a valid email").isEmail().normalizeEmail(),
    body("password", "Password cannot be empty").notEmpty(),
  ],
  loginUser
);

// Logout user
router.get("/logout", logoutUser);

module.exports = router;
