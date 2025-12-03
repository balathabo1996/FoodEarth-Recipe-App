const express = require("express");
const router = express.Router();
const recipeController = require("../controllers/recipeController");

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
router.get("/create", recipeController.renderCreatePage);
router.post("/create", recipeController.createRecipe);

// VIEW
router.get("/view/:id", recipeController.viewRecipe);

// EDIT
router.get("/edit/:id", recipeController.renderEditPage);
router.post("/edit/:id", recipeController.updateRecipe);

// DELETE
router.post("/delete/:id", recipeController.deleteRecipe);

module.exports = router;
