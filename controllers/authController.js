// Import the User model to interact with the database
const User = require("../models/user");
// Import the jsonwebtoken library to create and verify tokens
const jwt = require("jsonwebtoken");
// Import the express-validator library to check if the user entered the correct information
const { validationResult } = require("express-validator");

// This function creates a token that is used to check if a user is logged in
const generateToken = (id) => {
  // Create a token with the user's ID, a secret key, and an expiration time of 1 hour
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" });
};

/**
 * This function renders the login page.
 */
exports.renderLoginPage = (req, res) => {
  if (req.accepts('json', 'html') === 'json') {
    return res.json({ message: "Render Login Page" });
  }
  res.render("login", { title: "Login", active: { login: true } });
};

/**
 * This function renders the register page.
 */
exports.renderRegisterPage = (req, res) => {
  if (req.accepts('json', 'html') === 'json') {
    return res.json({ message: "Render Register Page" });
  }
  res.render("register", {
    title: "Register",
    active: { register: true },
    pageClass: "auth-page",
  });
};

/**
 * This function creates a new user account.
 */
exports.registerUser = async (req, res) => {
  // Check if there are any errors in the information the user entered
  const errors = validationResult(req);
  // Get the name, email, and password from the form
  const { name, email, password } = req.body;

  // If there are errors, show the register page again with an error message
  if (!errors.isEmpty()) {
    if (req.accepts('json', 'html') === 'json') {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    return res.status(400).render("register", {
      title: "Register",
      active: { register: true },
      error_msg: errors.array()[0].msg,
      name,
      email,
    });
  }

  try {
    // Create a new user with the information and save them to the database
    const newUser = await User.create({ name, email, password, role: "user" });

    // Check if client wants JSON
    if (req.accepts('json', 'html') === 'json') {
      return res.status(201).json({
        message: "User registered successfully",
        user: { id: newUser._id, name: newUser.name, email: newUser.email }
      });
    }

    // Go to the login page with a success message
    res.redirect("/login?message=register_success");
  } catch (err) {
    if (req.accepts('json', 'html') === 'json') {
      return res.status(500).json({ message: err.message });
    }
    // If something goes wrong, show an error message
    res.status(500).json({ message: err.message });
  }
};

/**
 * This function logs in a user.
 */
exports.loginUser = async (req, res) => {
  // Check if there are any errors in the information the user entered
  const errors = validationResult(req);
  // Get the email and password from the form
  const { email, password } = req.body;

  // If there are errors, show the login page again with an error message
  if (!errors.isEmpty()) {
    if (req.accepts('json', 'html') === 'json') {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    return res.status(400).render("login", {
      title: "Login",
      active: { login: true },
      error_msg: errors.array()[0].msg,
      email,
    });
  }

  try {
    // Find the user in the database with the email they entered
    const user = await User.findOne({ email });
    // If the user exists and the password is correct
    if (user && (await user.matchPassword(password))) {
      // Create a token for the user
      const token = generateToken(user._id);

      // Save the token in a cookie
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 3600 * 1000,
      });

      // Check if client wants JSON
      if (req.accepts('json', 'html') === 'json') {
        return res.json({
          message: "Login successful",
          token,
          user: { id: user._id, name: user.name, email: user.email }
        });
      }

      // Go to the homepage with a success message
      res.redirect("/?message=login_success");
    } else {
      // If the user doesn't exist or the password is incorrect
      if (req.accepts('json', 'html') === 'json') {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Show the login page again with an error message
      res.status(401).render("login", {
        title: "Login",
        active: { login: true },
        error_msg: "Invalid email or password",
        email: email,
      });
    }
  } catch (err) {
    // If something goes wrong, show an error message
    res.status(500).json({ message: err.message });
  }
};

/**
 * This function logs out a user.
 */
exports.logoutUser = (req, res) => {
  // Clear the token cookie
  res.cookie("token", "", { httpOnly: true, expires: new Date(0) });

  if (req.accepts('html', 'json') === 'json') {
    return res.json({ message: "Logged out successfully" });
  }

  // Go to the homepage with a success message
  res.redirect("/?message=logout_success");
};
