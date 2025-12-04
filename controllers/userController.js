const User = require("../models/user");
const { validationResult } = require("express-validator");

/**
 * @desc    Render the user profile page
 * @route   GET /user/profile
 * @access  Private
 */
exports.renderProfilePage = (req, res) => {
  res.render("profile", {
    title: "My Profile",
    active: { profile: true },
    pageClass: "page-forms",
  });
};

/**
 * @desc    Update username
 * @route   POST /user/profile/username
 * @access  Private
 */
exports.updateUsername = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("profile", {
      title: "My Profile",
      error_msg: errors.array()[0].msg,
    });
  }

  const { username } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.username = username;
      await user.save();
      res.redirect("/user/profile?message=username_updated");
    } else {
      res.status(404).render("profile", {
        title: "My Profile",
        error_msg: "User not found.",
      });
    }
  } catch (err) {
    res
      .status(500)
      .render("profile", { title: "My Profile", error_msg: "Server error." });
  }
};

/**
 * @desc    Update user email
 * @route   POST /user/profile/email
 * @access  Private
 */
exports.updateEmail = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("profile", {
      title: "My Profile",
      error_msg: errors.array()[0].msg,
    });
  }

  const { email } = req.body;

  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.email = email;
      await user.save();
      res.redirect("/user/profile?message=email_updated");
    } else {
      res.status(404).render("profile", {
        title: "My Profile",
        error_msg: "User not found.",
      });
    }
  } catch (err) {
    // Handle potential duplicate email error from the database
    if (err.code === 11000) {
      return res.status(400).render("profile", {
        title: "My Profile",
        error_msg: "An account with that email already exists.",
      });
    }
    res.status(500).render("profile", {
      title: "My Profile",
      error_msg: "Server error. Please try again.",
    });
  }
};

/**
 * @desc    Update user password
 * @route   POST /user/profile/password
 * @access  Private
 */
exports.updatePassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("profile", {
      title: "My Profile",
      error_msg: errors.array()[0].msg,
    });
  }

  const { currentPassword, newPassword } = req.body;

  try {
    const user = await User.findById(req.user._id);

    if (user && (await user.matchPassword(currentPassword))) {
      user.password = newPassword; // The pre-save hook in your model will hash it
      await user.save();
      res.redirect("/user/profile?message=password_updated");
    } else {
      res.status(401).render("profile", {
        title: "My Profile",
        error_msg: "Incorrect current password.",
      });
    }
  } catch (err) {
    res
      .status(500)
      .render("profile", { title: "My Profile", error_msg: "Server error." });
  }
};
