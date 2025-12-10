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
