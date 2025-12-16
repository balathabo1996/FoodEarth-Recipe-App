// Import the User model to interact with the database
const User = require("../models/user");
// Import the express-validator library to check if the user entered the correct information
const { validationResult } = require("express-validator");

/**
 * This function shows the user's profile page.
 * It is a private page, so the user must be logged in to see it.
 */
exports.renderProfilePage = (req, res) => {
  // Show the profile page
  if (req.accepts('html', 'json') === 'json') {
    return res.json({ user: req.user });
  }

  res.render("profile", {
    title: "My Profile",
    active: { profile: true },
    pageClass: "page-forms",
    user: req.user
  });
};

/**
 * This function updates the user's name.
 */
exports.updateName = async (req, res) => {
  // Check if there are any errors in the information the user entered
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.accepts('json', 'html') === 'json') {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    return res.status(400).render("profile", {
      title: "My Profile",
      error_msg: errors.array()[0].msg,
      user: req.user,
      active: { profile: true },
    });
  }

  try {
    // Get the user from the database
    const user = await User.findById(req.user._id);

    // Update the user's name
    user.name = req.body.name;

    // Save the user to the database
    await user.save();

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ message: "Your name has been updated successfully", user: { name: user.name } });
    }

    // Show the profile page with a success message
    res.redirect("/user/profile?message=username_updated");
  } catch (err) {
    // If something goes wrong, show an error message
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: "Server error." });
    }
    res
      .status(500)
      .render("profile", { title: "My Profile", error_msg: "Server error." });
  }
};

/**
 * This function updates the user's email.
 * It is a private page, so the user must be logged in to do this.
 */
exports.updateEmail = async (req, res) => {
  // Check if there are any errors in the information the user entered
  const errors = validationResult(req);
  // If there are errors, show the profile page again with an error message
  if (!errors.isEmpty()) {
    return res.status(400).render("profile", {
      title: "My Profile",
      error_msg: errors.array()[0].msg,
    });
  }

  // Get the new email from the form
  const { email } = req.body;

  try {
    // Find the user in the database
    const user = await User.findById(req.user._id);

    // If the user exists, update their email
    if (user) {
      user.email = email;
      // Save the updated user to the database
      await user.save();

      if (req.accepts('json', 'html') === 'json') {
        return res.json({ message: "Email updated successfully", user: { email: user.email } });
      }

      // Go back to the profile page with a success message
      res.redirect("/user/profile?message=email_updated");
    } else {
      // If the user doesn't exist, show an error message
      res.status(404).render("profile", {
        title: "My Profile",
        error_msg: "User not found.",
      });
    }
  } catch (err) {
    // If the new email is already being used by another account, show an error message
    if (err.code === 11000) {
      return res.status(400).render("profile", {
        title: "My Profile",
        error_msg: "An account with that email already exists.",
      });
    }
    // If something else goes wrong, show an error message
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: "Server error. Please try again." });
    }
    res.status(500).render("profile", {
      title: "My Profile",
      error_msg: "Server error. Please try again.",
    });
  }
};

/**
 * This function updates the user's password.
 * It is a private page, so the user must be logged in to do this.
 */
exports.updatePassword = async (req, res) => {
  // Check if there are any errors in the information the user entered
  const errors = validationResult(req);
  // If there are errors, show the profile page again with an error message
  if (!errors.isEmpty()) {
    return res.status(400).render("profile", {
      title: "My Profile",
      error_msg: errors.array()[0].msg,
    });
  }

  // Get the current password and the new password from the form
  const { currentPassword, newPassword } = req.body;

  try {
    // Find the user in the database
    const user = await User.findById(req.user._id);

    // If the user exists and the current password is correct, update the password
    if (user && (await user.matchPassword(currentPassword))) {
      user.password = newPassword;
      // Save the updated user to the database
      await user.save();

      if (req.accepts('json', 'html') === 'json') {
        return res.json({ message: "Password updated successfully" });
      }

      // Go back to the profile page with a success message
      res.redirect("/user/profile?message=password_updated");
    } else {
      // If the current password is incorrect, show an error message
      res.status(401).render("profile", {
        title: "My Profile",
        error_msg: "Incorrect current password.",
      });
    }
  } catch (err) {
    // If something goes wrong, show an error message
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: "Server error." });
    }
    res
      .status(500)
      .render("profile", { title: "My Profile", error_msg: "Server error." });
  }
};

/**
 * This function handles adding or removing a recipe from the user's favorites.
 */
exports.toggleFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const recipeId = req.params.recipeId;

    if (!user) {
      if (req.accepts('json', 'html') === 'json') {
        return res.status(404).json({ message: "User not found" });
      }
      return res.redirect("/login");
    }

    // Check if the recipe is already in favorites
    const index = user.favorites.findIndex(id => id.toString() === recipeId);
    if (index === -1) {
      // Not in favorites, add it
      user.favorites.push(recipeId);
    } else {
      // In favorites, remove it
      user.favorites.splice(index, 1);
    }

    // Self-healing: Ensure name exists (for legacy users)
    if (!user.name) {
      user.name = user.email ? user.email.split('@')[0] : 'User';
    }

    await user.save();

    if (req.accepts('json', 'html') === 'json') {
      const isFavorite = user.favorites.some(id => id.toString() === recipeId);
      return res.json({
        message: isFavorite ? "Added to favorites" : "Removed from favorites",
        isFavorite
      });
    }

    // Redirect back to the page the user came from
    const referer = req.get('Referer');
    if (referer) {
      res.redirect(referer);
    } else {
      res.redirect(`/recipes/view/${recipeId}`);
    }
  } catch (err) {
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: "Server error" });
    }
    console.error("Toggle Favorite Error:", err);
    res.redirect("/");
  }
};

/**
 * This function shows the user's favorite recipes.
 */
exports.getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("favorites").lean();
    if (!user) {
      return res.redirect("/login");
    }

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ favorites: user.favorites });
    }

    res.render("user/favorites", {
      title: "My Favorite Recipes",
      favorites: user.favorites,
      active: { favorites: true },
      pageClass: "page-favorites",
    });
  } catch (err) {
    console.error("Get Favorites Error:", err);
    res.redirect("/");
  }
};

/**
 * This function renders the meal planner page.
 */
exports.getMealPlan = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("mealPlan.recipe").lean();
    if (!user) {
      return res.redirect("/login");
    }

    // Organize the meal plan for the view
    // Structure: { "Monday": { "Breakfast": [recipes], "Lunch": [recipes]... } }
    const planner = {
      Monday: { Breakfast: [], Lunch: [], Dinner: [] },
      Tuesday: { Breakfast: [], Lunch: [], Dinner: [] },
      Wednesday: { Breakfast: [], Lunch: [], Dinner: [] },
      Thursday: { Breakfast: [], Lunch: [], Dinner: [] },
      Friday: { Breakfast: [], Lunch: [], Dinner: [] },
      Saturday: { Breakfast: [], Lunch: [], Dinner: [] },
      Sunday: { Breakfast: [], Lunch: [], Dinner: [] },
    };

    if (user.mealPlan) {
      user.mealPlan.forEach(item => {
        if (planner[item.day] && planner[item.day][item.mealType]) {
          planner[item.day][item.mealType].push(item);
        }
      });
    }

    // Fetch favorites to allow adding them to the plan
    const favorites = user.favorites ? await require("../models/recipe").find({ _id: { $in: user.favorites } }).lean() : [];

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ planner });
    }

    res.render("user/meal_planner", {
      title: "My Meal Planner",
      planner,
      favorites,
      active: { profile: true },
      pageClass: "page-planner",
    });
  } catch (err) {
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: "Server error" });
    }
    console.error("Get Meal Plan Error:", err);
    res.redirect("/");
  }
};

/**
 * This function adds a recipe to the meal plan.
 */
exports.addToMealPlan = async (req, res) => {
  try {
    const { day, mealType, recipeId } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      if (req.accepts('json', 'html') === 'json') {
        return res.status(401).json({ message: "Unauthorized" });
      }
      return res.redirect("/login");
    }

    // Add to meal plan
    user.mealPlan.push({
      day,
      mealType,
      recipe: recipeId
    });

    await user.save();

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ message: "Recipe added to meal plan", mealPlan: user.mealPlan });
    }
    res.redirect("/user/planner");
  } catch (err) {
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: "Server error" });
    }
    console.error("Add to Meal Plan Error:", err);
    res.redirect("/user/planner?error=server_error");
  }
};

/**
 * This function removes a recipe from the meal plan.
 */
exports.removeFromMealPlan = async (req, res) => {
  try {
    const itemId = req.params.itemId;
    const user = await User.findById(req.user._id);

    if (!user) return res.redirect("/login");

    // Filter out the item to remove
    user.mealPlan = user.mealPlan.filter(item => item._id.toString() !== itemId);

    await user.save();
    if (req.accepts('html', 'json') === 'json') {
      return res.json({ message: "Removed from meal plan" });
    }
    res.redirect("/user/planner");
  } catch (err) {
    if (req.accepts('html', 'json') === 'json') {
      return res.status(500).json({ message: "Server error" });
    }
    console.error("Remove from Meal Plan Error:", err);
    res.redirect("/user/planner?error=server_error");
  }
};
