const Review = require("../models/review");
const Recipe = require("../models/recipe");

// Add a review to a recipe
// Add a review to a recipe
exports.addReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const recipeId = req.params.recipeId;
        const userId = req.user._id;

        // Create the new review
        await Review.create({
            recipe: recipeId,
            user: userId,
            rating: Number(rating),
            comment,
        });

        // Calculate the new average rating for the recipe
        const reviews = await Review.find({ recipe: recipeId });
        const avgRating = reviews.length > 0
            ? reviews.reduce((acc, item) => Number(item.rating) + acc, 0) / reviews.length
            : 0;

        // Update the recipe with the new average rating
        await Recipe.findByIdAndUpdate(recipeId, { rating: avgRating.toFixed(1) });

        if (req.accepts('json', 'html') === 'json') {
            return res.status(201).json({ message: "Review added successfully", newRating: avgRating.toFixed(1) });
        }

        res.redirect(`/recipes/view/${recipeId}?message=review_added`);
    } catch (error) {
        if (req.accepts('json', 'html') === 'json') {
            return res.status(500).json({ message: "Server error" });
        }
        console.error("Review submission error:", error);
        res.redirect(`/recipes/view/${req.params.recipeId}?error=server_error`);
    }
};
