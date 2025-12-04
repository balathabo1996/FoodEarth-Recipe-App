const User = require("../models/user");

/**
 * @desc    List all users
 * @route   GET /admin/users
 * @access  Admin
 */
exports.listUsers = async (req, res) => {
  try {
    const users = await User.find({}).lean();
    res.render("admin/users", {
      title: "Manage Users",
      users,
      layout: "main",
      active: { admin: true },
    });
  } catch (err) {
    res.redirect("/?error=server_error");
  }
};

/**
 * @desc    Render the page to create a new user
 * @route   GET /admin/users/create
 * @access  Admin
 */
exports.renderCreateUserPage = (req, res) => {
  res.render("admin/createUser", {
    title: "Create User",
    layout: "main",
    active: { admin: true },
  });
};

/**
 * @desc    Create a new user
 * @route   POST /admin/users/create
 * @access  Admin
 */
exports.createUser = async (req, res) => {
  const { username, email, password, role } = req.body;
  try {
    await User.create({ username, email, password, role });
    res.redirect("/admin/users?message=user_created");
  } catch (err) {
    res.render("admin/createUser", {
      title: "Create User",
      error_msg: "Failed to create user. Email may already be in use.",
      formData: req.body,
    });
  }
};

/**
 * @desc    Render the page to edit a user
 * @route   GET /admin/users/edit/:id
 * @access  Admin
 */
exports.renderEditUserPage = async (req, res) => {
  try {
    const userToEdit = await User.findById(req.params.id).lean();
    if (!userToEdit) {
      return res.redirect("/admin/users?error=user_not_found");
    }
    // Prevent an admin from editing another admin's profile
    if (userToEdit.role === "admin") {
      return res.redirect("/admin/users?error=cannot_edit_admin");
    }

    res.render("admin/editUser", {
      title: "Edit User",
      userToEdit,
      layout: "main",
      active: { admin: true },
    });
  } catch (err) {
    res.redirect("/admin/users?error=server_error");
  }
};

/**
 * @desc    Update a user
 * @route   POST /admin/users/edit/:id
 * @access  Admin
 */
exports.updateUser = async (req, res) => {
  try {
    // Add a check to ensure the user being updated is not an admin
    const userToUpdate = await User.findById(req.params.id);
    if (!userToUpdate) {
      return res.redirect("/admin/users?error=user_not_found");
    }
    if (userToUpdate.role === "admin") {
      return res.redirect("/admin/users?error=cannot_edit_admin");
    }

    const { username, email, role } = req.body;
    await User.findByIdAndUpdate(req.params.id, { username, email, role });
    res.redirect("/admin/users?message=user_updated");
  } catch (err) {
    res.redirect(`/admin/users/edit/${req.params.id}?error=update_failed`);
  }
};

/**
 * @desc    Delete a user
 * @route   POST /admin/users/delete/:id
 * @access  Admin
 */
exports.deleteUser = async (req, res) => {
  try {
    // Prevent an admin from deleting their own account
    if (req.params.id === req.user._id.toString()) {
      return res.redirect("/admin/users?error=cannot_delete_self");
    }
    await User.findByIdAndDelete(req.params.id);
    res.redirect("/admin/users?message=user_deleted");
  } catch (err) {
    res.redirect("/admin/users?error=server_error");
  }
};
