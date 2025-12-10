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
  res.render("profile", {
    title: "My Profile",
    active: { profile: true },
    pageClass: "page-forms",
    user: req.user
  });
};

/**
 * This function updates the user's username.
 * It is a private page, so the user must be logged in to do this.
 */
exports.updateUsername = async (req, res) => {
  // Check if there are any errors in the information the user entered
  const errors = validationResult(req);
  // If there are errors, show the profile page again with an error message
  if (!errors.isEmpty()) {
    return res.status(400).render("profile", {
      title: "My Profile",
      error_msg: errors.array()[0].msg,
    });
  }

  // Get the new username from the form
  const { username } = req.body;

  try {
    // Find the user in the database
    const user = await User.findById(req.user._id);
    // If the user exists, update their username
    if (user) {
      user.username = username;
      // Save the updated user to the database
      await user.save();

      if (req.accepts('html', 'json') === 'json') {
        return res.json({ message: "Username updated successfully", user: { username: user.username } });
      }

      // Go back to the profile page with a success message
      res.redirect("/user/profile?message=username_updated");
    } else {
      // If the user doesn't exist, show an error message
      res.status(404).render("profile", {
        title: "My Profile",
        error_msg: "User not found.",
      });
    }
  } catch (err) {
    // If something goes wrong, show an error message
    if (req.accepts('html', 'json') === 'json') {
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

      if (req.accepts('html', 'json') === 'json') {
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
    if (req.accepts('html', 'json') === 'json') {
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

      if (req.accepts('html', 'json') === 'json') {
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
    if (req.accepts('html', 'json') === 'json') {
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
      if (req.accepts('html', 'json') === 'json') {
        return res.status(404).json({ message: "User not found" });
      }
      return res.redirect("/login");
    }

    // Check if the recipe is already in favorites
    const index = user.favorites.indexOf(recipeId);
    if (index === -1) {
      // Not in favorites, add it
      user.favorites.push(recipeId);
    } else {
      // In favorites, remove it
      user.favorites.splice(index, 1);
    }

    await user.save();

    if (req.accepts('html', 'json') === 'json') {
      const isFavorite = user.favorites.includes(recipeId);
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
    if (req.accepts('html', 'json') === 'json') {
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

    res.render("user/meal_planner", {
      title: "My Meal Planner",
      planner,
      favorites,
      active: { profile: true },
      pageClass: "page-planner",
    });
  } catch (err) {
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

    if (!user) return res.redirect("/login");

    // Add to meal plan
    user.mealPlan.push({
      day,
      mealType,
      recipe: recipeId
    });

    await user.save();
    res.redirect("/user/planner");
  } catch (err) {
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
    res.redirect("/user/planner");
  } catch (err) {
    console.error("Remove from Meal Plan Error:", err);
    res.redirect("/user/planner?error=server_error");
  }
};
