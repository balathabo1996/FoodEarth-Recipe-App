// Import the express library to create a router
const express = require("express");
// Create a new router
const router = express.Router();
// Import the recipe controller to handle the logic for the recipe routes
const recipeController = require("../controllers/recipeController");
// Import the authentication middleware to protect the routes
const { protect, checkUser } = require("../middleware/authMiddleware");

// This route shows the homepage
router.get("/", checkUser, recipeController.renderHomePage);

// This route shows a list of all recipes
/**
 * @swagger
 * /recipes/list:
 *   get:
 *     summary: List all recipes
 *     tags: [Recipes]
 *     responses:
 *       200:
 *         description: Page listing all recipes (HTML)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 9
 *         description: Items per page
 */
router.get("/list", checkUser, recipeController.allRecipes);

// This route shows a list of all the different countries where recipes come from
/**
 * @swagger
 * /recipes/origins:
 *   get:
 *     summary: List distinct recipe origins
 *     tags: [Recipes]
 *     responses:
 *       200:
 *         description: Page listing origins (HTML)
 */
router.get("/origins", checkUser, recipeController.listOrigins);

// This route shows all the recipes from a specific country
/**
 * @swagger
 * /recipes/origin/{country}:
 *   get:
 *     summary: List recipes by country
 *     tags: [Recipes]
 *     parameters:
 *       - in: path
 *         name: country
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Page listing recipes from country (HTML)
 */
router.get("/origin/:country", checkUser, recipeController.showByOrigin);

// This route handles searching recipes using GET request 
// (GET is used instead of POST to allow for shareable URLs and standard pagination links)
/**
 * @swagger
 * /recipes/search:
 *   get:
 *     summary: Search for recipes with pagination
 *     description: Retrieve a paginated list of recipes based on search filters.
 *     tags: [Recipes]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 9
 *         description: Number of recipes per page
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Search by recipe name (partial match)
 *       - in: query
 *         name: minRating
 *         schema:
 *           type: number
 *         description: Filter by exact star rating (e.g. 4 for 4-star range)
 *     responses:
 *       200:
 *         description: Search results page (HTML)
 */
router.get("/search", checkUser, recipeController.searchRecipes);

// This route shows the page where a user can create a new recipe
router.get("/create", protect, recipeController.renderCreatePage);

// This route handles the creation of a new recipe
/**
 * @swagger
 * /recipes/create:
 *   post:
 *     summary: Create a new recipe
 *     tags: [Recipes]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - ingredients
 *               - instructions
 *               - cookingTime
 *               - calories
 *               - difficulty
 *             properties:
 *               title:
 *                 type: string
 *               ingredients:
 *                 type: string
 *               instructions:
 *                 type: string
 *               cookingTime:
 *                 type: number
 *               calories:
 *                 type: number
 *               difficulty:
 *                 type: string
 *               image:
 *                 type: string
 *               isVegetarian:
 *                 type: string
 *                 description: "'on' if checked"
 *     responses:
 *       302:
 *         description: Redirects to home/list on success
 *       400:
 *         description: Validation Error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */
router.post("/create", protect, recipeController.createRecipe);

// This route shows the details of a single recipe
/**
 * @swagger
 * /recipes/view/{id}:
 *   get:
 *     summary: View recipe details
 *     tags: [Recipes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Recipe details page (HTML)
 *       404:
 *         description: Recipe not found
 *       500:
 *         description: Internal Server Error
 */
router.get("/view/:id", checkUser, recipeController.viewRecipe);

// This route shows the page where a user can edit a recipe
router.get("/edit/:id", protect, recipeController.renderEditPage);

// This route handles the updating of a recipe
/**
 * @swagger
 * /recipes/edit/{id}:
 *   post:
 *     summary: Update an existing recipe
 *     tags: [Recipes]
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
 *               title:
 *                 type: string
 *               ingredients:
 *                 type: string
 *               instructions:
 *                 type: string
 *               cookingTime:
 *                 type: number
 *               calories:
 *                 type: number
 *               difficulty:
 *                 type: string
 *     responses:
 *       302:
 *         description: Redirects to recipe view on success
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not the owner)
 *       404:
 *         description: Recipe not found
 *       500:
 *         description: Internal Server Error
 */
router.post("/edit/:id", protect, recipeController.updateRecipe);

// This route handles the deletion of a recipe
/**
 * @swagger
 * /recipes/delete/{id}:
 *   post:
 *     summary: Delete a recipe
 *     tags: [Recipes]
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
 *         description: Redirects to home on success
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not the owner)
 *       404:
 *         description: Recipe not found
 *       500:
 *         description: Internal Server Error
 */
router.post("/delete/:id", protect, recipeController.deleteRecipe);

// Export the router to be used in other files
module.exports = router;
