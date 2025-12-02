const Recipes = require("../models/recipe");

// List All
exports.allRecipes = async (req, res, next) => {
  try {
    const recipes = await Recipes.find().limit(100).lean();
    res.render("recipes/list", {
      title: "All Recipes",
      recipes,
      active: { list: true },
    });
  } catch (err) {
    next(err);
  }
};

// Render Search Page
exports.renderSearchPage = (req, res) => {
  res.render("recipes/search", {
    title: "Search Recipe",
    result: null,
    active: { search: true }
  });
};

// Search by name
exports.searchByName = async (req, res) => {
  const name = req.body.name;
  try {
    const results = await Recipes.find({
      Name: { $regex: name, $options: "i" }
    }).lean();

    res.render("recipes/search", {
      title: "Search Recipe",
      result: results,
      searched: true,
      searchQuery: name,
      active: { search: true }
    });

  } catch (err) {
    res.render("recipes/search", {
      title: "Search Recipe",
      error: "Error searching recipes",
      active: { search: true }
    });
  }
};

// Render Create
exports.renderCreatePage = (req, res) => {
  res.render("recipes/create", {
    title: "Create Recipe",
    active: { add: true }
  });
};

// Create New Recipe
exports.createRecipe = async (req, res, next) => {
  try {
    const exist = await Recipes.findOne({ RecipeId: req.body.RecipeId }).lean();

    if (exist) {
      return res.render("recipes/create", {
        title: "Create Recipe",
        error: "Recipe already exists!",
        active: { add: true },
        formData: req.body
      });
    }

    // Safe handling for Ingredients & Instructions
    const ingredientsRaw = req.body.Ingredients || "";
    const instructionsRaw = req.body.RecipeInstructions || "";

    const recipe = new Recipes({
      RecipeId: req.body.RecipeId,
      Name: req.body.Name,
      Category: req.body.Category,
      Calories: req.body.Calories,
      isVegetarian: req.body.isVegetarian === "on",

      // Split ingredients by comma
      Ingredients: ingredientsRaw
        .split(",")
        .map(ing => ({ Part: ing.trim() }))
        .filter(x => x.Part !== ""),

      // Split instructions by newline
      RecipeInstructions: instructionsRaw
        .split("\n")
        .map(inst => inst.trim())
        .filter(x => x !== "")
    });

    await recipe.save();

    res.render("recipes/create", {
      title: "Create Recipe",
      success: "Recipe created successfully!",
      active: { add: true },
      formData: {}
    });

  } catch (err) {
    console.log("Create Recipe Error:", err);
    next(err);
  }
};


// Render Edit Page
exports.renderEditPage = async (req, res, next) => {
  try {
    const recipe = await Recipes.findById(req.params.id).lean();
    if (!recipe) return res.redirect("/recipes/list");

    res.render("recipes/edit", {
      title: "Edit Recipe",
      recipe,
      active: { edit: true }
    });
  } catch (err) {
    next(err);
  }
};

// Update Recipe (same structure as create)
exports.updateRecipe = async (req, res, next) => {
  try {
    const recipeId = req.params.id;  // Using RecipeId, not _id

    await Recipes.findOneAndUpdate(
      { RecipeId: recipeId },
      {
        RecipeId: req.body.RecipeId,
        Name: req.body.Name,
        Category: req.body.Category,
        Calories: req.body.Calories,
        isVegetarian: req.body.isVegetarian === "on",

        // Ingredients formatting
        Ingredients: req.body.Ingredients
          ? req.body.Ingredients.split(",").map((ing) => ({
              Part: ing.trim()
            }))
          : [],

        // Instructions formatting
        RecipeInstructions: req.body.RecipeInstructions
          ? req.body.RecipeInstructions.split("\n").map((step) => step.trim())
          : [],
      }
    );

    res.redirect("/recipes/list");
  } catch (err) {
    console.error(err);
    next(err);
  }
};



// Delete
exports.deleteRecipe = async (req, res, next) => {
  try {
    await Recipes.findByIdAndDelete(req.params.id);
    res.redirect("/recipes/list");
  } catch (err) {
    next(err);
  }
};
