// controllers/recipeController.js

const Recipe = require("../models/recipe");

// Helper: validate MongoDB ObjectId
const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

//GET ALL RECIPES
exports.getAllRecipes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.category) {
      filter.RecipeCategory = { $regex: req.query.category, $options: "i" };
    }

    if (req.query.search) {
      filter.Name = { $regex: req.query.search, $options: "i" };
    }

    if (req.query.vegetarian) {
      filter.IsVegetarian = req.query.vegetarian === "true";
    }

    const recipes = await Recipe.find(filter).skip(skip).limit(limit);
    const total = await Recipe.countDocuments(filter);

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: recipes,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

//GET RECIPE BY ID
exports.getRecipeById = async (req, res) => {
  const id = req.params.id;

  try {
    const recipe = await Recipe.findOne({
      $or: [{ RecipeId: parseInt(id) }, { RecipeId: id }]
    });

    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    res.json(recipe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
