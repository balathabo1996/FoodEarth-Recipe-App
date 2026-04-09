// This line loads the environment variables from the .env file
require("dotenv").config();

// Import all the necessary libraries
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require("cookie-parser");
const { engine } = require("express-handlebars");

// Import all the routes
const recipeRoutes = require("./routes/recipeRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { protect, admin } = require("./middleware/authMiddleware");

// Create a new express app
const app = express();

// Use the middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// Serve static files from the public folder
// Serve static files from the public folder
app.use(express.static(path.join(__dirname, "public")));

// --- Swagger Documentation ---
const swaggerUi = require('swagger-ui-express');
const swaggerDocs = require('./config/swagger');
// Serve documentation at /api-docs
const swaggerUiOptions = {
  customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.3.0/swagger-ui.min.css',
  customJs: [
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.3.0/swagger-ui-bundle.js',
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.3.0/swagger-ui-standalone-preset.js'
  ]
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs, swaggerUiOptions));
console.log('Swagger Docs available at http://localhost:8000/api-docs');

// Set up the handlebars view engine
app.engine(
  ".hbs",
  engine({
    extname: ".hbs",
    defaultLayout: "main",
    layoutsDir: path.join(__dirname, "views/layouts"),
    partialsDir: path.join(__dirname, "views/partials"),
    helpers: {
      // A helper function to convert an object to a JSON string
      json: (context) => JSON.stringify(context),
      // A helper function to check if two values are equal
      eq: (a, b) => a === b,
    },
    runtimeOptions: {
      allowProtoPropertiesByDefault: true,
      allowProtoMethodsByDefault: true,
    },
  })
);
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

// Get the environment variables
const PORT = process.env.PORT || 8000;
const DB_NAME = process.env.MONGO_DB || "FoodEarthDB";
const MONGO_URI = process.env.MONGO_URI;

// If the MongoDB URI is not defined, exit the process
if (!MONGO_URI) {
  console.error("Error: MONGO_URI is not defined in .env");
  process.exit(1);
}

// Create the MongoDB connection string
const uri = `${MONGO_URI}/${DB_NAME}?retryWrites=true&w=majority`;

// Connect to the MongoDB database
mongoose
  .connect(uri)
  .then(() => console.log(`MongoDB connected: ${DB_NAME}`))
  .catch((err) => console.error("MongoDB connection error:", err));

// Set up event listeners for the mongoose connection
mongoose.connection.on("connected", () => console.log("Mongoose connected"));
mongoose.connection.on("error", (err) => console.error("Mongoose error:", err));
mongoose.connection.on("disconnected", () =>
  console.log("Mongoose disconnected")
);

// This function closes the mongoose connection when the app is terminated
const gracefulShutdown = async () => {
  await mongoose.connection.close();
  console.log("Mongoose disconnected on app termination");
  process.exit(0);
};

// Listen for the SIGINT and SIGTERM signals to gracefully shut down the app
process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);

// --- Global Authentication Middleware ---
// This middleware runs for EVERY request.
// It checks if a valid JWT token exists in the "token" cookie.
// If valid, it decodes the user ID, fetches the user from MongoDB,
// and attaches the user object to 'req.user' (for controllers) and 'res.locals.user' (for views).
app.use(async (req, res, next) => {
  // 1. Check for token in cookies or Authorization header
  let token = req.cookies.token;

  // Check Authorization Header (Bearer Token)
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      // 2. Verify and Decode the token
      const decoded = require("jsonwebtoken").verify(
        token,
        process.env.JWT_SECRET
      );
      // 3. Fetch User from Database (excluding password)
      const User = require("./models/user");
      const user = await User.findById(decoded.id).select("-password").lean();

      // 4. Attach User to Request & Response
      // 'res.locals' makes 'user' available in Handlebars templates automatically
      res.locals.user = user;
      // 'req.user' makes 'user' available in our Controllers
      req.user = user;
    } catch (error) {
      // Token invalid or expired - treat as guest
      res.locals.user = null;
    }
  }
  // 5. Proceed to the next middleware or route handler
  next();
});

// This middleware handles flash messages from the query parameters
app.use((req, res, next) => {
  // Get the message and error from the query parameters
  const message = req.query.message;
  const error = req.query.error;

  // Set the success message based on the message query parameter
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
  } else if (message === "review_added") {
    res.locals.success_msg =
      "Thank you for your valuable feedback and reviews";
  }

  // Set the error message based on the error query parameter
  if (error === "not_authorized") {
    res.locals.error_msg = "You are not authorized to perform that action.";
  } else if (error === "cannot_delete_self") {
    res.locals.error_msg =
      "You cannot delete your own account from the admin panel.";
  } else if (error === "user_not_found") {
    res.locals.error_msg = "User not found.";
  } else if (error === "cannot_edit_admin") {
    res.locals.error_msg = "Administrators cannot edit other admin accounts.";
  } else if (error === "cannot_delete_admin") {
    res.locals.error_msg = "You cannot delete another admin account.";
  } else if (error === "server_error") {
    res.locals.error_msg = "An unexpected error occurred. Please try again.";
  }

  // Continue to the next middleware
  next();
});

// Use the index routes (Home, Login, Register)
const indexRoutes = require("./routes/indexRoutes");
app.use("/", indexRoutes);

// Use the authentication routes
app.use("/api/users", authRoutes);

// Use the user profile routes
app.use("/user", userRoutes);

// Use the recipe routes
app.use("/api/recipes", recipeRoutes);

// Use the admin routes
app.use("/admin", adminRoutes);

// Use the review routes
const reviewRoutes = require("./routes/reviewRoutes");
app.use("/reviews", reviewRoutes);

// Use the recipe routes for the public views
app.use("/recipes", recipeRoutes);

// This middleware handles 404 errors
app.use((req, res) => {
  if (req.accepts('json', 'html') === 'json') {
    return res.status(404).json({ error: "Route not found" });
  }
  res.status(404).render("404", {
    title: "Page Not Found",
    layout: "main",
    hideNavbar: true
  });
});

// This is the global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res
    .status(500)
    .json({ error: "Internal Server Error", details: err.message });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
