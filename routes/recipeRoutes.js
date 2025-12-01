const express = require("express");
const router = express.Router();

const {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} = require("../controllers/recipeController");

// =============================
// CRUD ROUTES
// =============================

// CREATE
router.post("/", createRecipe);

// READ
router.get("/", getAllRecipes);
router.get("/:id", getRecipeById);

// UPDATE
router.put("/:id", updateRecipe);
router.patch("/:id", updateRecipe);

// DELETE
router.delete("/:id", deleteRecipe);

module.exports = router;
