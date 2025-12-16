const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

// Route to add a review
/**
 * @swagger
 * /reviews/{recipeId}:
 *   post:
 *     summary: Add a review to a recipe
 *     tags: [Reviews]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: recipeId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *               - comment
 *             properties:
 *               rating:
 *                 type: number
 *                 description: Star rating (1-5)
 *               comment:
 *                 type: string
 *     responses:
 *       302:
 *         description: Redirects to recipe view with success message
 *       400:
 *         description: Validation Error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Recipe not found
 *       500:
 *         description: Internal Server Error
 */
router.post("/:recipeId", protect, reviewController.addReview);

module.exports = router;
