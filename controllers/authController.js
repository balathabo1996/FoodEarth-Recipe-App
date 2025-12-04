const User = require("../models/user");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" });
};

// Register normal user
exports.registerUser = async (req, res) => {
  const errors = validationResult(req);
  const { username, email, password } = req.body;

  if (!errors.isEmpty()) {
    return res.status(400).render("register", {
      title: "Register",
      active: { register: true },
      error_msg: errors.array()[0].msg, // Show the first error
      username,
      email,
    });
  }

  try {
    await User.create({ username, email, password, role: "user" });

    // Redirect to the login page after successful registration
    res.redirect("/login?message=register_success");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Login user (admin or normal)
exports.loginUser = async (req, res) => {
  const errors = validationResult(req);
  const { email, password } = req.body;

  if (!errors.isEmpty()) {
    return res.status(400).render("login", {
      title: "Login",
      active: { login: true },
      error_msg: errors.array()[0].msg,
      email, // Repopulate email
    });
  }

  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      const token = generateToken(user._id);

      // Set token in a secure, httpOnly cookie
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // set to true in production
        sameSite: "strict",
        maxAge: 3600 * 1000, // 1 hour
      });

      // Redirect to the home page
      res.redirect("/?message=login_success");
    } else {
      // Render login page with an error
      res.status(401).render("login", {
        title: "Login",
        active: { login: true },
        error_msg: "Invalid email or password",
        email: email, // Repopulate the email field
      });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Logout user
exports.logoutUser = (req, res) => {
  res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
  res.redirect("/?message=logout_success");
};
