const mongoose = require("mongoose");
const dbPass = process.env.DB_PASSWORD;

const DBLink = `mongodb+srv://gorainanirban:${dbPass}@ex-can-cluster.mvm9vd8.mongodb.net/?retryWrites=true&w=majority&appName=Ex-Can-Cluster`;

function connectDB() {
  return mongoose.connect(DBLink);
}

module.exports = connectDB;
