const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const Recipe = require("../models/recipe");
const mongoose = require("mongoose");

// Helper: validate MongoDB ObjectId
const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Get all recipes with pagination and optional filters
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.category) {
      filter.RecipeCategory = { $regex: req.query.category, $options: "i" };
    }

    if (req.query.search) {
      filter.Name = { $regex: req.query.search, $options: "i" };
    }

    if (req.query.vegetarian) {
      filter.IsVegetarian = req.query.vegetarian === "true";
    }

    const recipes = await Recipe.find(filter).skip(skip).limit(limit);
    const total = await Recipe.countDocuments(filter);

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: recipes,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


//Get Recipe by RecipeId
router.get("/:id", async (req, res) => {
  const id = req.params.id;
  console.log("Searching RecipeId:", id);

  try {
    const recipe = await Recipe.findOne({
      $or: [{ RecipeId: parseInt(id) }, { RecipeId: id }]
    });

    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    res.json(recipe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
