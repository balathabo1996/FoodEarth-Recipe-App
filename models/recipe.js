// Import the mongoose library to create a schema
const mongoose = require("mongoose");

// This is the schema for the nutrition information of a recipe
const NutritionSchema = new mongoose.Schema({
  // The number of calories in the recipe
  calories: { type: Number, min: 0 },
  // The amount of protein in the recipe
  protein: { type: Number, min: 0 },
  // The amount of fat in the recipe
  fat: { type: Number, min: 0 },
  // The amount of sugar in the recipe
  sugar: { type: Number, min: 0 },
});

// This is the main schema for a recipe
const RecipeSchema = new mongoose.Schema(
  {
    // A link to the user who created the recipe
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },

    // A unique ID for the recipe
    recipeId: {
      type: Number,
      required: true,
      unique: true,
    },

    // The name of the recipe
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // A list of ingredients for the recipe
    ingredients: [
      {
        type: String,
        trim: true,
      },
    ],

    // The instructions for making the recipe
    instructions: {
      type: String,
      trim: true,
    },

    // The nutrition information for the recipe
    nutrition: NutritionSchema,

    // Whether the recipe is vegetarian or not
    isVegetarian: {
      type: Boolean,
      default: false,
    },

    // A URL for an image of the recipe
    image: {
      type: String,
      default: "",
    },

    // The country where the recipe comes from
    originCountry: {
      type: String,
      default: "Unknown",
    },

    // The time it takes to prepare the recipe in minutes
    prepTimeMinutes: {
      type: Number,
      min: 0,
    },

    // The rating of the recipe from 0 to 5
    rating: {
      type: Number,
      min: 0,
      max: 5,
    },

    // A list of tags for the recipe
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    // Automatically add timestamps for when the recipe was created and updated
    timestamps: true, 
    // The name of the collection in the database
    collection: "Recipes", 
  }
);

// Export the Recipe model to be used in other files
module.exports = mongoose.model("Recipe", RecipeSchema, "Recipes");
