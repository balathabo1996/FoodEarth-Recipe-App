// Import the User model to interact with the database
const User = require("../models/user");

/**
 * This function shows a list of all users.
 * It is only for admins.
 */
exports.listUsers = async (req, res) => {
  try {
    // Get all users from the database
    let users = await User.find({}).lean();

    // Add permission flags
    users = users.map(user => {
      // Admin can edit self or non-admins
      const isAdminUser = user.role && user.role.toLowerCase() === 'admin';
      user.canEdit = (!isAdminUser || user._id.toString() === req.user._id.toString());
      // Admin can delete non-admins
      user.canDelete = (!isAdminUser);
      return user;
    });

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ users });
    }

    // Show the page with the list of users
    res.render("admin/users", {
      title: "Manage Users",
      users,
      layout: "main",
      active: { admin: true },
    });
  } catch (err) {
    // If something goes wrong, go back to the homepage with an error message
    res.redirect("/?error=server_error");
  }
};

/**
 * This function shows the page where an admin can create a new user.
 * It is only for admins.
 */
exports.renderCreateUserPage = (req, res) => {
  if (req.accepts('json', 'html') === 'json') {
    return res.json({ message: "Render Create User Page" });
  }
  // Show the page to create a new user
  res.render("admin/createUser", {
    title: "Create User",
    layout: "main",
    active: { admin: true },
    formData: {},
  });
};

/**
 * This function creates a new user and saves them to the database.
 * It is only for admins.
 */
exports.createUser = async (req, res) => {
  // Get the user's information from the form
  const { name, email, password, role } = req.body;
  try {
    // Create a new user with the information
    const newUser = await User.create({ name, email, password, role });

    if (req.accepts('json', 'html') === 'json') {
      return res.status(201).json({ message: "User has been created successfully.", user: newUser });
    }

    // Go back to the list of users with a success message
    res.redirect("/admin/users?message=user_created");
  } catch (err) {
    // If something goes wrong, show the create user page again with an error message
    res.render("admin/createUser", {
      title: "Create User",
      error_msg: "Failed to create user. Email may already be in use.",
      formData: req.body,
    });
  }
};

/**
 * This function shows the page where an admin can edit a user's information.
 * It is only for admins.
 */
exports.renderEditUserPage = async (req, res) => {
  try {
    // Get the user to edit from the database
    const userToEdit = await User.findById(req.params.id).lean();
    // If the user doesn't exist, go back to the list of users with an error message
    if (!userToEdit) {
      return res.redirect("/admin/users?error=user_not_found");
    }
    // Admins are not allowed to edit other admins' profiles
    if (userToEdit.role === "admin" && userToEdit._id.toString() !== req.user._id.toString()) {
      return res.redirect("/admin/users?error=cannot_edit_admin");
    }

    // Show the page to edit the user
    res.render("admin/editUser", {
      title: "Edit User",
      userToEdit,
      layout: "main",
      active: { admin: true },
    });
  } catch (err) {
    // If something goes wrong, go back to the list of users with an error message
    res.redirect("/admin/users?error=server_error");
  }
};

/**
 * This function updates a user's information in the database.
 * It is only for admins.
 */
exports.updateUser = async (req, res) => {
  try {
    // Find the user to update in the database
    const userToUpdate = await User.findById(req.params.id);
    // If the user doesn't exist, go back to the list of users with an error message
    if (!userToUpdate) {
      return res.redirect("/admin/users?error=user_not_found");
    }
    // Admins are not allowed to edit other admins' profiles
    if (userToUpdate.role === "admin" && userToUpdate._id.toString() !== req.user._id.toString()) {
      return res.redirect("/admin/users?error=cannot_edit_admin");
    }

    // Get the updated information from the form
    const { name, email, role } = req.body;
    // Update the user's information in the database
    const updatedUser = await User.findByIdAndUpdate(req.params.id, { name, email, role }, { new: true });

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ message: "User has been updated successfully.", user: updatedUser });
    }

    // Go back to the list of users with a success message
    res.redirect("/admin/users?message=user_updated");
  } catch (err) {
    // If something goes wrong, go back to the edit page with an error message
    res.redirect(`/admin/users/edit/${req.params.id}?error=update_failed`);
  }
};

/**
 * This function deletes a user from the database.
 * It is only for admins.
 */
exports.deleteUser = async (req, res) => {
  try {
    // Get the user to be deleted
    const userToDelete = await User.findById(req.params.id);

    // If the user doesn't exist, return an error
    if (!userToDelete) {
      return res.redirect("/admin/users?error=user_not_found");
    }

    // Admins are not allowed to delete their own account
    if (req.params.id === req.user._id.toString()) {
      return res.redirect("/admin/users?error=cannot_delete_self");
    }

    // Admins are not allowed to delete other admins
    if (userToDelete.role === "admin") {
      return res.redirect("/admin/users?error=cannot_delete_admin");
    }

    // Delete the user from the database
    await userToDelete.deleteOne();

    if (req.accepts('json', 'html') === 'json') {
      return res.json({ message: "User has been deleted successfully." });
    }

    // Go back to the list of users with a success message
    res.redirect("/admin/users?message=user_deleted");
  } catch (err) {
    // If something goes wrong, go back to the list of users with an error message
    res.redirect("/admin/users?error=server_error");
  }
};
