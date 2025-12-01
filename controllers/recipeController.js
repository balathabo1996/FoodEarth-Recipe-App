const Recipe = require("../models/recipe");

// ===============================
// GET ALL RECIPES (with pagination + filters)
// ===============================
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
    res.status(500).json({ error: "Server error" });
  }
};

// ===============================
// GET RECIPE BY ID
// ===============================
exports.getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({
      $or: [{ RecipeId: parseInt(req.params.id) }, { RecipeId: req.params.id }],
    });

    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    res.json(recipe);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// ===============================
// CREATE NEW RECIPE
// ===============================
exports.createRecipe = async (req, res) => {
  try {
    const recipe = new Recipe(req.body);
    await recipe.save();
    res.status(201).json({ message: "Recipe created", data: recipe });
  } catch (err) {
    res.status(400).json({ error: "Invalid data", details: err.message });
  }
};

// ===============================
// UPDATE RECIPE (PUT/PATCH)
// ===============================
exports.updateRecipe = async (req, res) => {
  try {
    const updated = await Recipe.findOneAndUpdate(
      { RecipeId: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ error: "Recipe not found" });

    res.json({ message: "Recipe updated", data: updated });
  } catch (err) {
    res.status(400).json({ error: "Invalid update", details: err.message });
  }
};

// ===============================
// DELETE RECIPE
// ===============================
exports.deleteRecipe = async (req, res) => {
  try {
    const deleted = await Recipe.findOneAndDelete({
      RecipeId: req.params.id,
    });

    if (!deleted) return res.status(404).json({ error: "Recipe not found" });

    res.json({ message: "Recipe deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};
