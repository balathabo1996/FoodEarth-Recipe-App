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
/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - confirmPassword
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       302:
 *         description: Redirects to login on success
 *       400:
 *         description: Validation error (e.g. invalid email, passwords do not match)
 *       500:
 *         description: Internal Server Error
 */
router.post(
  "/register",
  [
    // Check if the name is not empty
    body("name", "Name is required").notEmpty().trim(),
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
/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: Login a user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       302:
 *         description: Redirects to dashboard/home on success
 *       401:
 *         description: Invalid credentials (password incorrect or user not found)
 *       500:
 *         description: Internal Server Error
 */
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
/**
 * @swagger
 * /api/users/logout:
 *   get:
 *     summary: Logout current user
 *     tags: [Auth]
 *     responses:
 *       302:
 *         description: Redirects to login page
 *       500:
 *         description: Internal Server Error
 */
router.get("/logout", logoutUser);

// Export the router to be used in other files
module.exports = router;
