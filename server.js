// Load environment variables
require("dotenv").config();

// Import dependencies
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require("cookie-parser");
const { engine } = require("express-handlebars");

// Import routes
const recipeRoutes = require("./routes/recipeRoutes");
const authRoutes = require("./routes/authRoutes"); // User auth routes
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes"); // Admin routes
const { protect, admin } = require("./middleware/authMiddleware"); // JWT middleware

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Handlebars setup
app.engine(
  ".hbs",
  engine({
    extname: ".hbs",
    defaultLayout: "main",
    layoutsDir: path.join(__dirname, "views/layouts"),
    partialsDir: path.join(__dirname, "views/partials"),
    helpers: {
      json: (context) => JSON.stringify(context),
      eq: (a, b) => a === b,
    },
  })
);
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

// Environment variables
const PORT = process.env.PORT || 8000;
const DB_NAME = process.env.MONGO_DB || "FoodEarthDB";
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("Error: MONGO_URI is not defined in .env");
  process.exit(1);
}

// Build MongoDB connection URI
const uri = `${MONGO_URI}/${DB_NAME}?retryWrites=true&w=majority`;

// Connect to MongoDB
mongoose
  .connect(uri)
  .then(() => console.log(`MongoDB connected: ${DB_NAME}`))
  .catch((err) => console.error("MongoDB connection error:", err));

// Mongoose event listeners
mongoose.connection.on("connected", () => console.log("Mongoose connected"));
mongoose.connection.on("error", (err) => console.error("Mongoose error:", err));
mongoose.connection.on("disconnected", () =>
  console.log("Mongoose disconnected")
);

// Graceful shutdown
const gracefulShutdown = async () => {
  await mongoose.connection.close();
  console.log("Mongoose disconnected on app termination");
  process.exit(0);
};

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);

// Middleware to make user info available to all views
app.use(async (req, res, next) => {
  if (req.cookies.token) {
    try {
      const decoded = require("jsonwebtoken").verify(
        req.cookies.token,
        process.env.JWT_SECRET
      );
      const User = require("./models/user");
      // Make user object available in templates
      res.locals.user = await User.findById(decoded.id).select("-password");
    } catch (error) {
      res.locals.user = null;
    }
  }
  next();
});

// Middleware to handle flash messages from query params
app.use((req, res, next) => {
  const message = req.query.message;
  const error = req.query.error;

  if (message === "logout_success") {
    res.locals.success_msg = "You have been logged out successfully.";
  } else if (message === "register_success") {
    res.locals.success_msg = "You have registered successfully! Please log in.";
  } else if (message === "login_success") {
    res.locals.success_msg = "You have logged in successfully.";
  } else if (message === "username_updated") {
    res.locals.success_msg = "Your username has been updated successfully.";
  } else if (message === "email_updated") {
    res.locals.success_msg = "Your email has been updated successfully.";
  } else if (message === "password_updated") {
    res.locals.success_msg = "Your password has been updated successfully.";
  } else if (message === "user_created") {
    res.locals.success_msg = "User has been created successfully.";
  } else if (message === "user_updated") {
    res.locals.success_msg = "User has been updated successfully.";
  } else if (message === "user_deleted") {
    res.locals.success_msg = "User has been deleted successfully.";
  }

  if (error === "not_authorized") {
    res.locals.error_msg = "You are not authorized to perform that action.";
  } else if (error === "cannot_delete_self") {
    res.locals.error_msg =
      "You cannot delete your own account from the admin panel.";
  } else if (error === "user_not_found") {
    res.locals.error_msg = "User not found.";
  } else if (error === "cannot_edit_admin") {
    res.locals.error_msg = "Administrators cannot edit other admin accounts.";
  }

  next();
});

// Home route
const recipeController = require("./controllers/recipeController");
app.get("/", recipeController.renderHomePage);

// View routes for login and registration
app.get("/login", (req, res) => {
  res.render("login", { title: "Login", active: { login: true } });
});

app.get("/register", (req, res) => {
  res.render("register", {
    title: "Register",
    active: { register: true },
    pageClass: "auth-page", // Add this class for vertical centering
  });
});

// Auth API routes
app.use("/api/users", authRoutes);

// User Profile routes
app.use("/user", userRoutes);

// Recipe API routes
// Protect only routes that modify data (POST, PUT, DELETE)
app.use("/api/recipes", recipeRoutes);

// Admin routes
app.use("/admin", adminRoutes);

// Public view routes for recipes
app.use("/recipes", recipeRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res
    .status(500)
    .json({ error: "Internal Server Error", details: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
