// Import the mongoose library to create a schema
const mongoose = require("mongoose");
// Import the bcrypt library to hash passwords
const bcrypt = require("bcryptjs");

// This is the schema for a user
const userSchema = new mongoose.Schema(
  {
    // The user's username
    username: { type: String, required: true, unique: true },
    // The user's email address
    email: {
      type: String,
      required: true,
      unique: true,
      // This is a regular expression to check if the email is valid
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Invalid email"],
    },
    // The user's password
    password: { type: String, required: true, minlength: 6 },
    // The user's role, which can be either "user" or "admin"
    role: { type: String, enum: ["user", "admin"], default: "user" },
    // The user's favorite recipes
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Recipe" }],
    // The user's meal plan
    mealPlan: [{
      day: { type: String, required: true }, // Monday, Tuesday, etc.
      mealType: { type: String, required: true, enum: ['Breakfast', 'Lunch', 'Dinner'] },
      recipe: { type: mongoose.Schema.Types.ObjectId, ref: "Recipe" }
    }],
  },
  {
    // Automatically add timestamps for when the user was created and updated
    timestamps: true
  }
);

// This function hashes the password before saving the user to the database
userSchema.pre("save", async function () {
  // If the password has not been changed, do nothing
  if (!this.isModified("password")) return;
  // Generate a salt to add to the password
  const salt = await bcrypt.genSalt(10);
  // Hash the password with the salt
  this.password = await bcrypt.hash(this.password, salt);
});

// This function compares a password with the user's hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  // Compare the entered password with the hashed password in the database
  return await bcrypt.compare(enteredPassword, this.password);
};

// Export the User model to be used in other files
module.exports = mongoose.model("User", userSchema);
