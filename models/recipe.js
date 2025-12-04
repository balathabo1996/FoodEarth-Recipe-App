const mongoose = require("mongoose");

// 1. Define the Nested Schema for Nutrition
// This matches the "nutrition": { ... } object in your JSON
const NutritionSchema = new mongoose.Schema({
  calories: { type: Number, min: 0 },
  protein: { type: Number, min: 0 },
  fat: { type: Number, min: 0 },
  sugar: { type: Number, min: 0 },
});

// 2. Define the Main Recipe Schema
const RecipeSchema = new mongoose.Schema(
  {
    // Link to the user who created the recipe
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },

    // Matches "recipeId": 1001
    recipeId: {
      type: Number,
      required: true,
      unique: true,
    },

    // Matches "title": "Classic Margherita Pizza"
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Matches "ingredients": ["Dough", "Sauce"]
    // (Your JSON has an array of Strings, not Objects)
    ingredients: [
      {
        type: String,
        trim: true,
      },
    ],

    // Matches "instructions": "Roll dough..."
    instructions: {
      type: String,
      trim: true,
    },

    // Matches "nutrition": { ... }
    // This satisfies the "ONE nested object" requirement
    nutrition: NutritionSchema,

    // Matches "isVegetarian": true
    // This satisfies the "ONE boolean field" requirement
    isVegetarian: {
      type: Boolean,
      default: false,
    },

    // Matches "image": "https://..."
    // This satisfies the "ONE image URL field" requirement
    image: {
      type: String,
      default: "",
    },

    // Matches "originCountry": "Italy"
    // This satisfies the "ONE location field" requirement
    originCountry: {
      type: String,
      default: "Unknown",
    },

    // Matches "prepTimeMinutes": 15
    prepTimeMinutes: {
      type: Number,
      min: 0,
    },

    // Matches "rating": 4.8
    rating: {
      type: Number,
      min: 0,
      max: 5,
    },

    // Matches "tags": ["Dinner", "Italian"]
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
    collection: "Recipes", // Forces Mongoose to look in the "Recipes" collection
  }
);

module.exports = mongoose.model("Recipe", RecipeSchema, "Recipes");
