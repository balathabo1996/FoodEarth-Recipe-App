const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

// Route to add a review
router.post("/:recipeId", protect, reviewController.addReview);

module.exports = router;
