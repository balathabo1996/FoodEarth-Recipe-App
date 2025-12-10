// Import the jsonwebtoken library to create and verify tokens
const jwt = require("jsonwebtoken");
// Import the User model to interact with the database
const User = require("../models/user");

// This function checks if a user is logged in
const protect = async (req, res, next) => {
  let token;

  // Check if there is a token in the cookies
  if (req.cookies.token) {
    try {
      // Get the token from the cookies
      token = req.cookies.token;
      // Check if the token is valid
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get the user's information from the database and attach it to the request
      req.user = await User.findById(decoded.id).select("-password");

      // If the user doesn't exist in the database, clear the cookie and go to the login page
      if (!req.user) {
        res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
        return res.redirect("/login");
      }

      // If everything is okay, continue to the next function
      next();
    } catch (error) {
      // If the token is not valid, go to the login page
      res.redirect("/login");
    }
  } else {
    // If there is no token in the cookies, go to the login page
    res.redirect("/login");
  }
};

// This function checks if a user is an admin
const admin = (req, res, next) => {
  // If the user is logged in and is an admin, continue to the next function
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    // If the user is not an admin, go to the homepage with an error message
    res.redirect("/?error=not_authorized");
  }
};

// This function checks if a user is logged in but doesn't enforce it (for public pages)
const checkUser = async (req, res, next) => {
  if (req.user) return next(); // Already set by global middleware
  let token;
  if (req.cookies.token) {
    try {
      token = req.cookies.token;
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");
      // Make user available to views
      res.locals.user = req.user;
    } catch (error) {
      // If token is invalid, just continue without user
      req.user = null;
      res.locals.user = null;
    }
  } else {
    req.user = null;
    res.locals.user = null;
  }
  next();
};

// Export the functions to be used in other files
module.exports = { protect, admin, checkUser };
