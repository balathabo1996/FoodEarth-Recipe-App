// Import the Recipe model to interact with the database
const Recipe = require("../models/recipe");
const Review = require("../models/review");

/**
 * This function renders the homepage and displays a random recipe.
 */
exports.renderHomePage = async (req, res, next) => {
  try {
    // Count how many recipes are in the database
    const count = await Recipe.countDocuments();
    // Create a random number to pick a recipe
    const randomIndex = Math.floor(Math.random() * count);
    // Get one random recipe from the database
    const featuredRecipe = await Recipe.findOne().skip(randomIndex).lean();

    // Show the homepage with the random recipe
    res.render("home", {
      title: "Welcome",
      featuredRecipe,
      active: { home: true },
    });
  } catch (err) {
    // If something goes wrong, show the homepage without a recipe
    res.render("home", { title: "Welcome", active: { home: true } });
  }
};

/**
 * This function shows a list of all recipes with pagination.
 */
exports.allRecipes = async (req, res, next) => {
  const perPage = 9;
  const page = parseInt(req.query.page) || 1;

  try {
    const recipes = await Recipe.find({})
      .skip(perPage * page - perPage)
      .limit(perPage)
      .lean();

    // Fetch user if logged in (use existing if available)
    let user = req.user;
    if (!user && req.cookies && req.cookies.token) {
      // Fallback if not set by middleware (though it should be)
      const User = require("../models/user");
      // Verify token logic omitted for brevity, assuming middleware handled it or we treat as guest
    }

    // Loop through each recipe and find a random review
    for (const recipe of recipes) {
      // Get one random review for this recipe
      const randomReview = await Review.aggregate([
        { $match: { recipe: recipe._id } },
        { $sample: { size: 1 } },
      ]);

      // If a review was found, add it to the recipe object
      if (randomReview.length > 0) {
        // We need to populate the user manually since aggregate returns raw objects
        const User = require("../models/user");
        const reviewUser = await User.findById(randomReview[0].user).select("username").lean();
        randomReview[0].user = reviewUser;
        recipe.randomReview = randomReview[0];
      }

      // Check favorites and permissions if user is logged in
      if (user && user.favorites) {
        // Check favorite
        if (user.favorites.some(id => id.toString() === recipe._id.toString())) {
          recipe.isFavorite = true;
        }

        // Check permission (Owner or Admin)
        const isOwner = recipe.user && recipe.user.toString() === user._id.toString();
        const isAdmin = user.role === 'admin';
        if (isOwner || isAdmin) {
          recipe.canEdit = true;
        }
      }
    }

    const count = await Recipe.countDocuments();
    const pageCount = Math.ceil(count / perPage);
    const pages = Array.from({ length: pageCount }, (_, i) => {
      const pageNumber = i + 1;
      return {
        number: pageNumber,
        isCurrent: pageNumber === page,
      };
    });

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ recipes, pagination: { pageCount, currentPage: page } });
    }

    res.render("recipes/list", {
      title: "All Recipes",
      recipes,
      pagination: {
        pageCount,
        currentPage: page,
        hasPrevPage: page > 1,
        prevPage: page - 1,
        hasNextPage: page < pageCount,
        nextPage: page + 1,
        pages,
      },
      active: { list: true },
      pageClass: "page-list",
    });
  } catch (err) {
    next(err);
  }
};


/**
 * This function handles searching for recipes (GET request).
 * If no query params, shows empty search page.
 * If query params, performs search and returns results.
 */
exports.searchRecipes = async (req, res) => {
  // Use req.query for GET requests
  const query = req.query.name || "";
  const { maxTime, maxCalories, isVegetarian, originCountry, minRating } = req.query;

  // Pagination setup
  // Pagination setup: 9 items per page, default to page 1
  const perPage = 9;
  const page = parseInt(req.query.page) || 1;

  try {
    const origins = await Recipe.distinct("originCountry").sort();

    // If no search parameters are present (and it's not a pagination link for an empty search), just render the page
    const hasSearch = query || maxTime || maxCalories || isVegetarian || originCountry || minRating;

    if (!hasSearch) {
      if (req.accepts('json', 'html') === 'json') {
        return res.json({ message: "Search endpoint", origins });
      }
      return res.render("recipes/search", {
        title: "Search Recipe",
        result: null,
        origins,
        active: { search: true },
        pageClass: "page-search",
      });
    }

    const searchCriteria = {};

    // Name search (regex)
    if (query) {
      searchCriteria.title = { $regex: query, $options: "i" };
    }

    // Advanced filters
    if (maxTime) {
      searchCriteria.prepTimeMinutes = { $lte: Number(maxTime) };
    }

    if (maxCalories) {
      searchCriteria["nutrition.calories"] = { $lte: Number(maxCalories) };
    }

    if (isVegetarian === "on") {
      searchCriteria.isVegetarian = true;
    }

    if (originCountry) {
      searchCriteria.originCountry = originCountry;
    }

    if (minRating) {
      // User requested "Exact" rating matching behavior (e.g. selecting "4 Stars" shows 4.0 to 4.9)
      // Since ratings are floats, we use a range query: [rating, rating + 1)
      const ratingVal = Number(minRating);
      if (ratingVal === 5) {
        searchCriteria.rating = 5;
      } else {
        searchCriteria.rating = { $gte: ratingVal, $lt: ratingVal + 1 };
      }
    }

    // Find all the recipes that match the criteria with pagination
    const results = await Recipe.find(searchCriteria)
      .skip(perPage * page - perPage)
      .limit(perPage)
      .lean();

    const count = await Recipe.countDocuments(searchCriteria);
    const pageCount = Math.ceil(count / perPage);

    // Check favorites and permissions
    if (req.user) {
      const user = req.user;
      if (user && user.favorites) {
        results.forEach(recipe => {
          if (user.favorites.some(id => id.toString() === recipe._id.toString())) {
            recipe.isFavorite = true;
          }

          const isOwner = recipe.user && recipe.user.toString() === req.user._id.toString();
          const isAdmin = req.user.role === 'admin';
          if (isOwner || isAdmin) {
            recipe.canEdit = true;
          }
        });
      }
    }

    const pages = Array.from({ length: pageCount }, (_, i) => {
      const pageNumber = i + 1;
      return {
        number: pageNumber,
        isCurrent: pageNumber === page,
      };
    });

    // -- QUERY STRING RECONSTRUCTION --
    // We need to rebuild the current URL parameters (like name=pizza&minRating=4)
    // so that the pagination links ("Next", "First") include them.
    // We remove the current 'page' param so we can append the new one in the view.
    const queryParams = new URLSearchParams(req.query);
    queryParams.delete('page');
    const queryString = queryParams.toString();
    const paginationBaseUrl = queryString ? `?${queryString}&` : '?';


    if (req.accepts('json', 'html') === 'json') {
      return res.json({ results, pagination: { pageCount, currentPage: page } });
    }

    res.render("recipes/search", {
      title: "Search Results",
      result: results,
      searched: true,
      searchQuery: query,
      origins,
      filters: {
        maxTime,
        maxCalories,
        isVegetarian: isVegetarian === "on",
        originCountry,
        minRating
      },
      pagination: {
        pageCount,
        currentPage: page,
        hasPrevPage: page > 1,
        prevPage: page - 1,
        hasNextPage: page < pageCount,
        nextPage: page + 1,
        pages,
        baseUrl: paginationBaseUrl // Pass base URL for pagination
      },
      active: { search: true },
      pageClass: "page-search",
    });
  } catch (err) {
    // If something goes wrong, show an error
    res.render("recipes/search", {
      title: "Search Recipe",
      error: "Error searching recipes",
      active: { search: true },
    });
  }
};

/**
 * This function shows a list of all the different countries where recipes come from.
 */
exports.listOrigins = async (req, res, next) => {
  try {
    // Get all the unique countries from the recipes and sort them alphabetically
    const origins = await Recipe.distinct("originCountry").sort();

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ origins });
    }

    // Show the list of countries
    res.render("recipes/origins", {
      title: "Browse by Origin",
      origins,
      active: { origins: true },
      pageClass: "page-origins",
    });
  } catch (err) {
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: err.message });
    }
    // If something goes wrong, show an error
    next(err);
  }
};

/**
 * This function shows all the recipes from a specific country with pagination.
 */
exports.showByOrigin = async (req, res, next) => {
  const country = req.params.country;
  const perPage = 9;
  const page = parseInt(req.query.page) || 1;

  try {
    // -- PAGINATION LOGIC --
    // Calculate skip/limit
    // perPage is set to 9 recipes per page
    const recipes = await Recipe.find({ originCountry: country })
      .skip(perPage * page - perPage) // Skip records from previous pages
      .limit(perPage)                 // Limit to perPage count
      .lean();

    // Get total count for calculating total pages
    const count = await Recipe.countDocuments({ originCountry: country });
    const pageCount = Math.ceil(count / perPage);

    // Check favorites and permissions
    if (req.user) {
      const User = require("../models/user");
      const user = await User.findById(req.user._id);
      if (user) {
        recipes.forEach(recipe => {
          if (user.favorites.some(id => id.toString() === recipe._id.toString())) {
            recipe.isFavorite = true;
          }

          // Authorization check
          const isOwner = recipe.user && recipe.user.toString() === req.user._id.toString();
          const isAdmin = req.user.role && req.user.role.toLowerCase() === 'admin';
          if (isOwner || isAdmin) {
            recipe.canEdit = true;
          }
        });
      }
    }

    // Generate array of page objects for the view (e.g. [{number: 1, isCurrent: true}, ...])
    const pages = Array.from({ length: pageCount }, (_, i) => {
      const pageNumber = i + 1;
      return {
        number: pageNumber,
        isCurrent: pageNumber === page,
      };
    });

    // Show the list of recipes
    res.render("recipes/list", {
      title: `Recipes from ${country}`,
      recipes,
      pagination: {
        pageCount,
        currentPage: page,
        hasPrevPage: page > 1,
        prevPage: page - 1,
        hasNextPage: page < pageCount,
        nextPage: page + 1,
        pages,
      },
      pageClass: "page-list",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * This function searches for recipes by their name.
 */
exports.searchByName = async (req, res) => {
  // Get the name to search for from the form
  const query = req.body.name || "";
  const { maxTime, maxCalories, isVegetarian, originCountry, minRating } = req.body;

  try {
    const searchCriteria = {};

    // Name search (regex)
    if (query) {
      searchCriteria.title = { $regex: query, $options: "i" };
    }

    // Advanced filters
    if (maxTime) {
      searchCriteria.prepTimeMinutes = { $lte: Number(maxTime) };
    }

    if (maxCalories) {
      searchCriteria["nutrition.calories"] = { $lte: Number(maxCalories) };
    }

    if (isVegetarian === "on") {
      searchCriteria.isVegetarian = true;
    }

    if (originCountry) {
      searchCriteria.originCountry = originCountry;
    }

    if (minRating) {
      // User requested "Exact" rating matching behavior (e.g. 4 shows 4.x but not 5)
      // Since ratings are floats, we use a range: [rating, rating + 1)
      const ratingVal = Number(minRating);
      if (ratingVal === 5) {
        // Special case for max rating
        searchCriteria.rating = 5;
      } else {
        searchCriteria.rating = { $gte: ratingVal, $lt: ratingVal + 1 };
      }
    }

    // Find all the recipes that match the criteria
    const results = await Recipe.find(searchCriteria).lean();

    // Check favorites and permissions
    if (req.user) {
      const user = req.user; // Use global user object
      if (user && user.favorites) {
        results.forEach(recipe => {
          if (user.favorites.some(id => id.toString() === recipe._id.toString())) {
            recipe.isFavorite = true;
          }

          // Authorization check
          const isOwner = recipe.user && recipe.user.toString() === req.user._id.toString();
          const isAdmin = req.user.role === 'admin';
          if (isOwner || isAdmin) {
            recipe.canEdit = true;
          }
        });
      }
    }

    // Get distinct countries again for the dropdown (so it persists after search)
    const origins = await Recipe.distinct("originCountry").sort();

    // Show the search results
    if (req.accepts('json', 'html') === 'json') {
      return res.json({ results });
    }

    res.render("recipes/search", {
      title: "Search Results",
      result: results,
      searched: true,
      searchQuery: query,
      origins, // Pass origins back
      filters: {
        maxTime,
        maxCalories,
        isVegetarian: isVegetarian === "on",
        isVegetarian: isVegetarian === "on",
        originCountry,
        minRating
      },
      active: { search: true },
      pageClass: "page-search",
    });
  } catch (err) {
    // If something goes wrong, show an error
    res.render("recipes/search", {
      title: "Search Recipe",
      error: "Error searching recipes",
      active: { search: true },
    });
  }
};

/**
 * This function shows the page where you can create a new recipe.
 */
exports.renderCreatePage = (req, res) => {
  if (req.accepts('json', 'html') === 'json') {
    return res.json({ message: "Render Create Recipe Page" });
  }
  // Show the create page
  res.render("recipes/create", {
    title: "Create Recipe",
    active: { add: true },
    pageClass: "page-forms",
  });
};

/**
 * This function creates a new recipe and saves it to the database.
 */
exports.createRecipe = async (req, res, next) => {
  try {
    // Check if a recipe with the same ID already exists
    const exist = await Recipe.findOne({ recipeId: req.body.recipeId }).lean();

    // If it exists, show an error message
    if (exist) {
      if (req.accepts('json', 'html') === 'json') {
        return res.status(400).json({ message: "Recipe ID already exists!" });
      }
      return res.render("recipes/create", {
        title: "Create Recipe",
        error: "Recipe ID already exists!",
        active: { add: true },
        formData: req.body,
        pageClass: "page-forms",
      });
    }

    // Create a new recipe with the information from the form
    const newRecipe = new Recipe({
      user: req.user._id,
      recipeId: req.body.recipeId,
      title: req.body.title,

      ingredients: req.body.ingredients
        ? req.body.ingredients.split(",").map((i) => i.trim())
        : [],

      instructions: req.body.instructions,

      nutrition: {
        calories: req.body.calories || 0,
        protein: req.body.protein || 0,
        fat: req.body.fat || 0,
      },

      isVegetarian: req.body.isVegetarian === "on",
      image: req.body.image,
      originCountry: req.body.originCountry,
      prepTimeMinutes: req.body.prepTimeMinutes,
      rating: req.body.rating,
    });

    // Save the new recipe to the database
    await newRecipe.save();

    if (req.accepts('json', 'html') === 'json') {
      return res.status(201).json({ message: "Recipe created successfully!", recipe: newRecipe });
    }

    // Show a success message
    res.render("recipes/create", {
      title: "Create Recipe",
      success: "Recipe created successfully!",
      active: { add: true },
      formData: {},
      pageClass: "page-forms",
    });
  } catch (err) {
    // If something goes wrong, show an error message
    console.log("Create Error:", err);
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: "Error creating recipe: " + err.message });
    }
    res.render("recipes/create", {
      title: "Create Recipe",
      error: "Error creating recipe: " + err.message,
      active: { add: true },
      formData: req.body,
      pageClass: "page-forms",
    });
  }
};

/**
 * This function shows the details of a single recipe.
 */
exports.viewRecipe = async (req, res, next) => {
  try {
    // Get the recipe from the database using its ID
    const recipe = await Recipe.findById(req.params.id).lean();

    // If the recipe doesn't exist, show a "not found" error
    if (!recipe) {
      return res.status(404).send("Recipe not found");
    }

    // Fetch reviews for this recipe
    const reviews = await Review.find({ recipe: recipe._id })
      .populate("user", "username")
      .sort({ createdAt: -1 }); // Newest first

    // Create a URL that can be used to share the recipe
    // Create a URL that can be used to share the recipe
    const shareUrl = `${req.protocol}://${req.get("host")}/recipes/view/${req.params.id
      }`;

    // Check if the request is an AJAX request
    const isAjax = req.headers["x-requested-with"] === "XMLHttpRequest";

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ recipe, reviews });
    }

    // Check if the user has favorited this recipe
    let isFavorite = false;
    let canEdit = false;
    if (req.user) {
      const User = require("../models/user");
      const user = await User.findById(req.user._id);
      if (user && user.favorites.some(id => id.toString() === recipe._id.toString())) {
        isFavorite = true;
      }

      // Authorization check
      const isOwner = recipe.user && recipe.user.toString() === req.user._id.toString();
      const isAdmin = req.user.role === 'admin';
      if (isOwner || isAdmin) {
        canEdit = true;
      }
    }

    // Show the recipe details
    res.render("recipes/view", {
      title: recipe.title,
      recipe,
      reviews: reviews.map((r) => r.toObject()),
      shareUrl,
      isFavorite,
      layout: isAjax ? false : "main",
    });
  } catch (err) {
    // If something goes wrong, show an error
    next(err);
  }
};

/**
 * This function shows the page where you can edit a recipe.
 */
exports.renderEditPage = async (req, res, next) => {
  try {
    // Get the recipe from the database using its ID
    const recipe = await Recipe.findById(req.params.id).lean();

    // If the recipe doesn't exist, go back to the list of recipes
    if (!recipe) {
      return res.redirect("/recipes/list");
    }

    // Check if user is admin or owner
    const isOwner = recipe.user && recipe.user.toString() === req.user._id.toString();
    // Case-insensitive check for admin role to handle potential data inconsistencies
    const isAdmin = req.user.role && req.user.role.toLowerCase() === 'admin';

    if (!isOwner && !isAdmin) {
      if (req.accepts('json', 'html') === 'json') {
        return res.status(403).json({ message: "Not authorized" });
      }
      return res.redirect("/recipes/list?error=not_authorized");
    }

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ recipe });
    }

    // Show the edit page
    res.render("recipes/edit", {
      title: "Edit Recipe",
      recipe,
      active: { edit: true },
      pageClass: "page-forms",
    });
  } catch (err) {
    // If something goes wrong, show an error
    next(err);
  }
};

/**
 * This function updates a recipe in the database.
 */
exports.updateRecipe = async (req, res, next) => {
  try {
    // Get the ID of the recipe to update
    const id = req.params.id;

    // Get the recipe from the database
    const recipe = await Recipe.findById(id);
    if (!recipe) {
      return res.status(404).send("Recipe not found");
    }

    // Check if user is admin or owner
    const isOwner = recipe.user && recipe.user.toString() === req.user._id.toString();
    // Case-insensitive check for admin role to handle potential data inconsistencies
    const isAdmin = req.user.role && req.user.role.toLowerCase() === 'admin';

    if (!isOwner && !isAdmin) {
      return res.redirect("/recipes/list?error=not_authorized");
    }

    // Check if the new recipe ID is already being used by another recipe
    const existingRecipe = await Recipe.findOne({
      recipeId: req.body.recipeId,
      _id: { $ne: id },
    }).lean();

    // Prepare the updated information for the recipe
    const updateData = {
      recipeId: req.body.recipeId,
      title: req.body.title,
      instructions: req.body.instructions,
      isVegetarian: req.body.isVegetarian === "on",
      image: req.body.image,
      originCountry: req.body.originCountry,
      prepTimeMinutes: req.body.prepTimeMinutes,
      rating: req.body.rating,

      ingredients: req.body.ingredients
        ? req.body.ingredients.split(",").map((i) => i.trim())
        : [],

      nutrition: {
        calories: req.body.calories,
        protein: req.body.protein,
        fat: req.body.fat,
      },
    };

    // Update the recipe in the database
    const updatedRecipe = await Recipe.findByIdAndUpdate(id, updateData, { new: true });

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ message: "Recipe updated successfully", recipe: updatedRecipe });
    }

    // Go back to the list of recipes
    res.redirect("/recipes/list");
  } catch (err) {
    // If something goes wrong, show an error message
    console.error("Update Recipe Error:", err);
    let errorMessage = "Error updating recipe.";
    if (err.code === 11000) {
      errorMessage =
        "A recipe with that Recipe ID already exists. Please use a unique ID.";
    }
    const recipe = await Recipe.findById(req.params.id).lean();
    req.body._id = req.params.id;
    res.render("recipes/edit", {
      title: "Edit Recipe",
      error: errorMessage,
      recipe: req.body,
    });
  }
};

/**
 * This function deletes a recipe from the database.
 */
exports.deleteRecipe = async (req, res, next) => {
  try {
    // Get the recipe from the database
    const recipe = await Recipe.findById(req.params.id);

    // If the recipe doesn't exist, show a "not found" error
    if (!recipe) {
      return res.status(404).send("Recipe not found");
    }

    // Check if user is admin or owner
    const isOwner = recipe.user && recipe.user.toString() === req.user._id.toString();
    // Case-insensitive check for admin role to handle potential data inconsistencies
    const isAdmin = req.user.role && req.user.role.toLowerCase() === 'admin';

    if (!isOwner && !isAdmin) {
      return res.redirect("/recipes/list?error=not_authorized");
    }

    // Delete the recipe
    await recipe.deleteOne();

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ message: "Recipe deleted successfully" });
    }
    // Go back to the list of recipes
    res.redirect("/recipes/list");
  } catch (err) {
    // If something goes wrong, show an error
    next(err);
  }
};
