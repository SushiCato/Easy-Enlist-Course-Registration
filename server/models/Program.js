// PROGRAM entity + REQUIRES relationship (Category: Core/Elective)
const mongoose = require("mongoose");

const programSchema = new mongoose.Schema({
  programId: { type: String, required: true, unique: true }, // PK, e.g. "CS-BS"
  programName: { type: String, required: true },
  programType: { type: String, enum: ["Major", "Minor"], required: true },
  requires: [
    {
      courseId: { type: String, required: true }, // -> Course.courseId
      category: { type: String, enum: ["Core", "Elective"], default: "Core" },
    },
  ],
});

module.exports = mongoose.model("Program", programSchema);
