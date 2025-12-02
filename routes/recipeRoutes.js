const express = require("express");
const router = express.Router();
const Recipe = require("../models/recipe");
const {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} = require("../controllers/recipeController");

// UI: List page
router.get("/", async (req, res) => {
  const recipes = await Recipe.find().limit(100);
  res.render("recipes/list", { recipes });
});

// UI: Create page
router.get("/create", (req, res) => {
  res.render("recipes/create");
});

// UI: Edit page
router.get("/edit/:id", async (req, res) => {
  const recipe = await Recipe.findOne({ RecipeId: req.params.id });
  res.render("recipes/edit", { recipe });
});

// UI: Details page
router.get("/:id", async (req, res) => {
  const recipe = await Recipe.findOne({ RecipeId: req.params.id });
  res.render("recipes/details", { recipe });
});

// =============================
// CRUD ROUTES
// =============================

// CREATE
router.post("/api/recipes", createRecipe);

// READ
router.get("/api/recipes", getAllRecipes);
router.get("/api/recipes/:id", getRecipeById);

// UPDATE
router.put("/api/recipes/:id", updateRecipe);

// DELETE
router.delete("/api/recipes/:id", deleteRecipe);

module.exports = router;
