// Import the express library to create a router
const express = require("express");
// Create a new router
const router = express.Router();
// Import the admin controller to handle the logic for the admin routes
const adminController = require("../controllers/adminController");
// Import the authentication middleware to protect the routes
const { protect, admin } = require("../middleware/authMiddleware");

// All routes in this file are protected and can only be accessed by admins
router.use(protect, admin);

// This route shows a list of all users
router.get("/users", adminController.listUsers);

// This route shows the page where an admin can create a new user
router.get("/users/create", adminController.renderCreateUserPage);

// This route handles the creation of a new user
router.post("/users/create", adminController.createUser);

// This route shows the page where an admin can edit a user's information
router.get("/users/edit/:id", adminController.renderEditUserPage);

// This route handles the updating of a user's information
router.post("/users/edit/:id", adminController.updateUser);

// This route handles the deletion of a user
router.post("/users/delete/:id", adminController.deleteUser);

// Export the router to be used in other files
module.exports = router;
