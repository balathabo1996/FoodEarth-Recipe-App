const jwt = require("jsonwebtoken");
const User = require("../models/user");

// Middleware for protecting web routes
const protect = async (req, res, next) => {
  let token;

  if (req.cookies.token) {
    try {
      token = req.cookies.token;
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user to the request object, which will be used in controllers
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        // If user not found in DB (e.g., deleted), clear cookie and redirect
        res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
        return res.redirect("/login");
      }

      next();
    } catch (error) {
      // Token is invalid
      res.redirect("/login");
    }
  } else {
    // No token found in cookies
    res.redirect("/login");
  }
};

// Middleware to check for admin role
const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.redirect("/?error=not_authorized");
  }
};

module.exports = { protect, admin };
