// Import the express library to create a router
const express = require("express");
// Create a new router
const router = express.Router();
// Import the recipe controller to handle the logic for the recipe routes
const recipeController = require("../controllers/recipeController");
// Import the authentication middleware to protect the routes
const { protect, checkUser } = require("../middleware/authMiddleware");

// This route shows the homepage
router.get("/", checkUser, recipeController.renderHomePage);

// This route shows a list of all recipes
router.get("/list", checkUser, recipeController.allRecipes);

// This route shows a list of all the different countries where recipes come from
router.get("/origins", checkUser, recipeController.listOrigins);
// This route shows all the recipes from a specific country
router.get("/origin/:country", checkUser, recipeController.showByOrigin);

// This route shows the search page
router.get("/search", checkUser, recipeController.renderSearchPage);
// This route handles the searching of recipes by name
router.post("/search", checkUser, recipeController.searchByName);

// This route shows the page where a user can create a new recipe
router.get("/create", protect, recipeController.renderCreatePage);
// This route handles the creation of a new recipe
router.post("/create", protect, recipeController.createRecipe);

// This route shows the details of a single recipe
router.get("/view/:id", checkUser, recipeController.viewRecipe);

// This route shows the page where a user can edit a recipe
router.get("/edit/:id", protect, recipeController.renderEditPage);
// This route handles the updating of a recipe
router.post("/edit/:id", protect, recipeController.updateRecipe);

// This route handles the deletion of a recipe
router.post("/delete/:id", protect, recipeController.deleteRecipe);

// Export the router to be used in other files
module.exports = router;
