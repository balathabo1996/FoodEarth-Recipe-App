const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { protect, admin } = require("../middleware/authMiddleware");

// All routes in this file are protected and require admin privileges
router.use(protect, admin);

// @route   GET /admin/users
// @desc    Display list of all users
router.get("/users", adminController.listUsers);

// @route   GET /admin/users/create
// @desc    Display form to create a user
router.get("/users/create", adminController.renderCreateUserPage);

// @route   POST /admin/users/create
// @desc    Handle creation of a new user
router.post("/users/create", adminController.createUser);

// @route   GET /admin/users/edit/:id
// @desc    Display form to edit a user
router.get("/users/edit/:id", adminController.renderEditUserPage);

// @route   POST /admin/users/edit/:id
// @desc    Handle update of a user
router.post("/users/edit/:id", adminController.updateUser);

// @route   POST /admin/users/delete/:id
// @desc    Handle deletion of a user
router.post("/users/delete/:id", adminController.deleteUser);

module.exports = router;
