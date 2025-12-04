// This file is used to create the initial admin users in the database.

// Import the mongoose library to connect to the database
const mongoose = require("mongoose");
// This line loads the environment variables from the .env file
require("dotenv").config();
// Import the User model to create new users
const User = require("./models/user");

// A list of admin users to create
const admins = [
  {
    username: "Thabo",
    email: "balathabo96@gmail.com",
    password: "Thabo@1996",
    role: "admin",
  },
  {
    username: "Janu",
    email: "jahnavietikoti1999@gmail.com",
    password: "Janvi@2312",
    role: "admin",
  },
  {
    username: "Nainil",
    email: "nainil0512@gmail.com",
    password: "Nainil@0512",
    role: "admin",
  },
];

// This function connects to the database and creates the admin users if they don't already exist.
const seedAdmins = async () => {
  try {
    // Connect to the database
    await mongoose.connect(
      `${process.env.MONGO_URI}/${process.env.MONGO_DB}?retryWrites=true&w=majority`
    );
    console.log("MongoDB connected for seeding admins");

    // Loop through the list of admins
    for (const admin of admins) {
      // Check if the admin user already exists
      const exists = await User.findOne({ email: admin.email });
      // If the admin user doesn't exist, create it
      if (!exists) {
        await User.create(admin);
        console.log(`Admin created: ${admin.email}`);
      } else {
        // If the admin user already exists, do nothing
        console.log(`Admin already exists: ${admin.email}`);
      }
    }

    // Close the connection to the database
    mongoose.connection.close();
    console.log("Admin seeding finished");
  } catch (err) {
    // If there is an error, log it to the console and close the connection to the database
    console.error(err);
    mongoose.connection.close();
  }
};

// Run the seedAdmins function
seedAdmins();
