// routes/recipeRoutes.js

const express = require("express");
const router = express.Router();

const {
  getAllRecipes,
  getRecipeById
} = require("../controllers/recipeController");

//Routes for Recipes

// GET all recipes
router.get("/", getAllRecipes);

// GET recipe by RecipeId
router.get("/:id", getRecipeById);

module.exports = router;
