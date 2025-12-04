const express = require("express");
const router = express.Router();
const recipeController = require("../controllers/recipeController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", recipeController.renderHomePage);

// LIST
router.get("/list", recipeController.allRecipes);

// NEW BROWSE ROUTES
router.get("/origins", recipeController.listOrigins);
router.get("/origin/:country", recipeController.showByOrigin);

// SEARCH
router.get("/search", recipeController.renderSearchPage);
router.post("/search", recipeController.searchByName);

// CREATE
router.get("/create", protect, recipeController.renderCreatePage);
router.post("/create", protect, recipeController.createRecipe);

// VIEW
router.get("/view/:id", recipeController.viewRecipe);

// EDIT
router.get("/edit/:id", protect, recipeController.renderEditPage);
router.post("/edit/:id", protect, recipeController.updateRecipe);

// DELETE
router.post("/delete/:id", protect, recipeController.deleteRecipe);

module.exports = router;
