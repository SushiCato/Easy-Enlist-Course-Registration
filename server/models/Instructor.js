// INSTRUCTOR entity
const mongoose = require("mongoose");

const instructorSchema = new mongoose.Schema({
  instructorId: { type: String, required: true, unique: true }, // PK
  name: { type: String, required: true },
  email: { type: String, required: true },
});

module.exports = mongoose.model("Instructor", instructorSchema);
