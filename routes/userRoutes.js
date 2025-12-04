const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const {
  renderProfilePage,
  updateUsername,
  updateEmail,
  updatePassword,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

// All routes in this file are automatically prefixed with /user

// @route   GET /user/profile
// @desc    Render user profile page
router.get("/profile", protect, renderProfilePage);

// @route   POST /user/profile/username
// @desc    Handle user username update
router.post(
  "/profile/username",
  protect,
  [body("username", "Username is required").notEmpty().trim()],
  updateUsername
);

// @route   POST /user/profile/email
// @desc    Handle user email update
router.post(
  "/profile/email",
  protect,
  [body("email", "Please enter a valid email").isEmail().normalizeEmail()],
  updateEmail
);

// @route   POST /user/profile/password
// @desc    Handle user password update
router.post(
  "/profile/password",
  protect,
  [
    body("currentPassword", "Current password is required").notEmpty(),
    body("newPassword", "New password must be at least 6 characters").isLength({
      min: 6,
    }),
    body("confirmNewPassword").custom((value, { req }) => {
      if (value !== req.body.newPassword)
        throw new Error("New passwords do not match.");
      return true;
    }),
  ],
  updatePassword
);

module.exports = router;
