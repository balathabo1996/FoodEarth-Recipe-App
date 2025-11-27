const mongoose = require("mongoose");

const IngredientSchema = new mongoose.Schema({
  Quantity: { type: Number, min: 0 },
  Part: { type: String, trim: true }
});

const LocationSchema = new mongoose.Schema({
  City: { type: String, default: "" },
  State: { type: String, default: "" },
  Country: { type: String, default: "" }
});

const RecipeSchema = new mongoose.Schema({
  RecipeId: String,
  Name: { type: String, required: true },
  AuthorId: Number,
  AuthorName: String,
  CookTime: String,
  PrepTime: String,
  TotalTime: String,
  DatePublished: { type: Date, default: Date.now },
  Description: String,

  Images: [String],
  RecipeCategory: String,
  Keywords: [{ type: String, trim: true }],

  Ingredients: [IngredientSchema],

  AggregatedRating: { type: Number, min: 0 },
  ReviewCount: { type: Number, min: 0 },

  Calories: { type: Number, min: 0 },
  FatContent: { type: Number, min: 0 },
  SaturatedFatContent: { type: Number, min: 0 },
  CholesterolContent: { type: Number, min: 0 },
  SodiumContent: { type: Number, min: 0 },
  CarbohydrateContent: { type: Number, min: 0 },
  FiberContent: { type: Number, min: 0 },
  SugarContent: { type: Number, min: 0 },
  ProteinContent: { type: Number, min: 0 },

  RecipeServings: { type: Number, min: 0 },
  RecipeYield: String,
  RecipeInstructions: [{ type: String, trim: true }],

  IsVegetarian: { type: Boolean, default: false },

  Location: LocationSchema
}, { timestamps: true });


module.exports = mongoose.model("Recipe", RecipeSchema, "Recipes");
