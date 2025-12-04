// This line loads the environment variables from the .env file
require('dotenv').config();

// Get the database name from the environment variables
const dbName = process.env.MONGO_DB;
// Get the collection name from the environment variables
const collectionName = process.env.MONGO_COLLECTION;

// Export the database configuration
module.exports = {
  // The connection string for the MongoDB database
  url: `${process.env.MONGO_URI}/${dbName}?retryWrites=true&w=majority`,
  // The port number for the server
  port: process.env.PORT || 8000,
  // The current environment (development, production, etc.)
  env: process.env.NODE_ENV || "development",
  // The name of the database
  dbName,
  // The name of the collection
  collectionName
};
