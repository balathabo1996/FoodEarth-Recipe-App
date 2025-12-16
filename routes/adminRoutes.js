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
/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: List all users
 *     tags: [Admin]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Rendered user list page (HTML)
 *       403:
 *         description: Admin access required
 */
router.get("/users", adminController.listUsers);

// This route shows the page where an admin can create a new user
router.get("/users/create", adminController.renderCreateUserPage);

// This route handles the creation of a new user
/**
 * @swagger
 * /admin/users/create:
 *   post:
 *     summary: Create a new user (Admin)
 *     tags: [Admin]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       302:
 *         description: Redirects to user list on success
 *       400:
 *         description: Validation Error 
 *       401:
 *         description: Unauthorized (Not logged in)
 *       403:
 *         description: Forbidden (Not an admin)
 *       500:
 *         description: Internal Server Error
 */
router.post("/users/create", adminController.createUser);

// This route shows the page where an admin can edit a user's information
router.get("/users/edit/:id", adminController.renderEditUserPage);

// This route handles the updating of a user's information
/**
 * @swagger
 * /admin/users/edit/{id}:
 *   post:
 *     summary: Update a user's information
 *     tags: [Admin]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       302:
 *         description: Redirects to user list on success
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not an admin)
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal Server Error
 */
router.post("/users/edit/:id", adminController.updateUser);

// This route handles the deletion of a user
/**
 * @swagger
 * /admin/users/delete/{id}:
 *   post:
 *     summary: Delete a user
 *     tags: [Admin]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       302:
 *         description: Redirects to user list on success
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal Server Error
 */
router.post("/users/delete/:id", adminController.deleteUser);

// Export the router to be used in other files
module.exports = router;
