const mongoose = require("mongoose");
require("dotenv").config();
const User = require("./models/user");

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

const seedAdmins = async () => {
  try {
    await mongoose.connect(
      `${process.env.MONGO_URI}/${process.env.MONGO_DB}?retryWrites=true&w=majority`
    );
    console.log("MongoDB connected for seeding admins");

    for (const admin of admins) {
      const exists = await User.findOne({ email: admin.email });
      if (!exists) {
        await User.create(admin);
        console.log(`Admin created: ${admin.email}`);
      } else {
        console.log(`Admin already exists: ${admin.email}`);
      }
    }

    mongoose.connection.close();
    console.log("Admin seeding finished");
  } catch (err) {
    console.error(err);
    mongoose.connection.close();
  }
};

seedAdmins();
