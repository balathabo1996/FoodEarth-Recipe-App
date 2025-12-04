const Recipe = require("../models/recipe");

// NEW: Render the homepage with a featured recipe
exports.renderHomePage = async (req, res, next) => {
  try {
    // Get the total count of recipes
    const count = await Recipe.countDocuments();
    // Get a random index
    const randomIndex = Math.floor(Math.random() * count);
    // Fetch one random recipe
    const featuredRecipe = await Recipe.findOne().skip(randomIndex).lean();

    res.render("home", {
      title: "Welcome",
      featuredRecipe,
      active: { home: true },
    });
  } catch (err) {
    // If there's an error (e.g., no recipes in DB), render the page without a featured recipe.
    res.render("home", { title: "Welcome", active: { home: true } });
  }
};

// 1. List All Recipes
exports.allRecipes = async (req, res, next) => {
  try {
    // .lean() converts Mongoose documents to plain JS objects (faster)
    const recipes = await Recipe.find().limit(50).lean();

    res.render("recipes/list", {
      title: "All Recipes",
      recipes,
      active: { list: true },
      pageClass: "page-list",
    });
  } catch (err) {
    next(err);
  }
};

// 2. Render Search Page
exports.renderSearchPage = (req, res) => {
  res.render("recipes/search", {
    title: "Search Recipe",
    result: null,
    active: { search: true },
    pageClass: "page-search",
  });
};

// NEW: List all unique origin countries
exports.listOrigins = async (req, res, next) => {
  try {
    const origins = await Recipe.distinct("originCountry").sort();
    res.render("recipes/origins", {
      title: "Browse by Origin",
      origins,
      active: { origins: true },
      pageClass: "page-origins",
    });
  } catch (err) {
    next(err);
  }
};

// NEW: Show all recipes for a specific origin country
exports.showByOrigin = async (req, res, next) => {
  const country = req.params.country;
  const recipes = await Recipe.find({ originCountry: country }).lean();
  res.render("recipes/list", {
    title: `Recipes from ${country}`,
    recipes,
    pageClass: "page-list",
  });
};

// 3. Search by Title
exports.searchByName = async (req, res) => {
  const query = req.body.name; // Form input name="name"
  try {
    // UPDATED: Field is now 'title', not 'Name'
    const results = await Recipe.find({
      title: { $regex: query, $options: "i" },
    }).lean();

    res.render("recipes/search", {
      title: "Search Results",
      result: results,
      searched: true,
      searchQuery: query,
      active: { search: true },
      pageClass: "page-search",
    });
  } catch (err) {
    res.render("recipes/search", {
      title: "Search Recipe",
      error: "Error searching recipes",
      active: { search: true },
    });
  }
};

// 4. Render Create Page
exports.renderCreatePage = (req, res) => {
  res.render("recipes/create", {
    title: "Create Recipe",
    active: { add: true },
    pageClass: "page-forms",
  });
};

// 5. Create New Recipe
exports.createRecipe = async (req, res, next) => {
  try {
    // UPDATED: Check 'recipeId' (Number)
    const exist = await Recipe.findOne({ recipeId: req.body.recipeId }).lean();

    if (exist) {
      return res.render("recipes/create", {
        title: "Create Recipe",
        error: "Recipe ID already exists!",
        active: { add: true },
        formData: req.body,
        pageClass: "page-forms",
      });
    }

    // UPDATED: Logic to match new Schema
    const newRecipe = new Recipe({
      user: req.user._id, // Associate the recipe with the logged-in user
      recipeId: req.body.recipeId,
      title: req.body.title, // Was Name

      // Handle Ingredients: Split string by comma -> Array of Strings
      ingredients: req.body.ingredients
        ? req.body.ingredients.split(",").map((i) => i.trim())
        : [],

      // Handle Instructions: Save as String
      instructions: req.body.instructions,

      // Handle Nutrition (Nested Object)
      nutrition: {
        calories: req.body.calories || 0,
        protein: req.body.protein || 0,
        fat: req.body.fat || 0,
      },

      isVegetarian: req.body.isVegetarian === "on",
      image: req.body.image,
      originCountry: req.body.originCountry,
    });

    await newRecipe.save();

    res.render("recipes/create", {
      title: "Create Recipe",
      success: "Recipe created successfully!",
      active: { add: true },
      formData: {},
      pageClass: "page-forms",
    });
  } catch (err) {
    console.log("Create Error:", err);
    // Render the page again with the error message
    res.render("recipes/create", {
      title: "Create Recipe",
      error: "Error creating recipe: " + err.message,
      active: { add: true },
      formData: req.body,
      pageClass: "page-forms",
    });
  }
};

// NEW: Render a single recipe's detail page
exports.viewRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id).lean();

    if (!recipe) {
      return res.status(404).send("Recipe not found");
    }

    // Construct the full URL for sharing
    const shareUrl = `${req.protocol}://${req.get("host")}/recipes/view/${
      req.params.id
    }`;

    // Check if the request is from our modal's fetch call (by checking a common header)
    // If not, render the full page. Otherwise, render the partial for the modal.
    const isAjax = req.headers["x-requested-with"] === "XMLHttpRequest";

    res.render("recipes/view", {
      title: recipe.title,
      recipe,
      shareUrl,
      layout: !isAjax, // Render with layout only if it's NOT an AJAX request
    });
  } catch (err) {
    next(err);
  }
};

// 6. Render Edit Page
exports.renderEditPage = async (req, res, next) => {
  try {
    // Find by the Database ID (_id), not recipeId
    const recipe = await Recipe.findById(req.params.id).lean();

    if (!recipe) {
      return res.redirect("/recipes/list");
    }

    // Check if the logged-in user is an admin
    if (req.user.role !== "admin") {
      return res.redirect("/recipes/list?error=not_authorized");
    }

    res.render("recipes/edit", {
      title: "Edit Recipe",
      recipe,
      active: { edit: true },
      pageClass: "page-forms",
    });
  } catch (err) {
    next(err);
  }
};

// 7. Update Recipe
exports.updateRecipe = async (req, res, next) => {
  try {
    const id = req.params.id; // The _id from the URL

    const recipe = await Recipe.findById(id);
    if (!recipe) {
      return res.status(404).send("Recipe not found");
    }

    // Check if the logged-in user is an admin
    if (req.user.role !== "admin") {
      return res.redirect("/recipes/list?error=not_authorized");
    }

    // Check if the new recipeId is already taken by another recipe
    const existingRecipe = await Recipe.findOne({
      recipeId: req.body.recipeId,
      _id: { $ne: id }, // $ne (not equal) excludes the current document
    }).lean();

    // Prepare the update object
    const updateData = {
      recipeId: req.body.recipeId,
      title: req.body.title,
      instructions: req.body.instructions,
      isVegetarian: req.body.isVegetarian === "on",
      image: req.body.image,
      originCountry: req.body.originCountry,

      // Re-process ingredients string -> array
      ingredients: req.body.ingredients
        ? req.body.ingredients.split(",").map((i) => i.trim())
        : [],

      // Re-process nutrition
      nutrition: {
        calories: req.body.calories,
        protein: req.body.protein,
        fat: req.body.fat,
      },
    };

    // Use findByIdAndUpdate
    await Recipe.findByIdAndUpdate(id, updateData, { new: true });

    res.redirect("/recipes/list");
  } catch (err) {
    console.error("Update Recipe Error:", err);
    let errorMessage = "Error updating recipe.";
    if (err.code === 11000) {
      errorMessage =
        "A recipe with that Recipe ID already exists. Please use a unique ID.";
    }
    // Re-render the edit page with the error
    const recipe = await Recipe.findById(req.params.id).lean();
    req.body._id = req.params.id;
    res.render("recipes/edit", {
      title: "Edit Recipe",
      error: errorMessage,
      recipe: req.body,
    });
  }
};

// 8. Delete Recipe
exports.deleteRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).send("Recipe not found");
    }

    // Check if the logged-in user is an admin
    if (req.user.role !== "admin") {
      return res.redirect("/recipes/list?error=not_authorized");
    }
    await recipe.deleteOne();
    res.redirect("/recipes/list");
  } catch (err) {
    next(err);
  }
};
