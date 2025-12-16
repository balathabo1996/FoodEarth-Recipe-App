// Import the express library to create a router
const express = require("express");
// Create a new router
const router = express.Router();
// Import the express-validator library to check if the user entered the correct information
const { body } = require("express-validator");
// Import the user controller to handle the logic for the user routes
const {
  renderProfilePage,
  updateName,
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
/**
 * @swagger
 * /user/profile:
 *   get:
 *     summary: View user profile
 *     tags: [User]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Rendered profile page
 */
router.get("/profile", protect, renderProfilePage);

// This route handles the updating of the user's name
router.post(
  "/profile/name",
  protect,
  // Check if the name is not empty
  [body("name", "Name is required").notEmpty().trim()],
  updateName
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
/**
 * @swagger
 * /user/favorites:
 *   get:
 *     summary: Get user favorite recipes
 *     tags: [User]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of favorite recipes
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */
router.get("/favorites", protect, getFavorites);

// Route to toggle a favorite
/**
 * @swagger
 * /user/favorites/{recipeId}:
 *   post:
 *     summary: Toggle favorite status for a recipe
 *     tags: [User]
 *     requestBody:
 *       required: false
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: recipeId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Favorite toggled successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */
router.post("/favorites/:recipeId", protect, toggleFavorite);

// Meal Planner Routes
/**
 * @swagger
 * /user/planner:
 *   get:
 *     summary: Get meal plan
 *     tags: [MealPlanner]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Rendered meal plan page
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */
router.get("/planner", protect, getMealPlan);

/**
 * @swagger
 * /user/planner:
 *   post:
 *     summary: Add recipe to meal plan
 *     tags: [MealPlanner]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               recipeId:
 *                  type: string
 *               day:
 *                  type: string
 *               mealType:
 *                  type: string
 *     responses:
 *       200:
 *         description: Recipe added to plan
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */
router.post("/planner", protect, addToMealPlan);

router.post("/planner/remove/:itemId", protect, removeFromMealPlan);

// Export the router to be used in other files
module.exports = router;
