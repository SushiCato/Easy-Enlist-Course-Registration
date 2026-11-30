// STUDENT entity + DECLARES (-> Program) + COMPLETED (-> Course, with Grade and Term)
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true }, // PK
  name: { type: String, required: true },
  email: { type: String, required: true },
  classStanding: { type: String, enum: ["Freshman", "Sophomore", "Junior", "Senior"], required: true },
  programs: [{ type: String }], // DECLARES -> Program.programId (major and/or minors)
  completed: [
    {
      courseId: { type: String, required: true },
      grade: { type: String, required: true }, // "A", "B+", "C-", ...
      term: { type: String, required: true },
    },
  ],
});

module.exports = mongoose.model("Student", studentSchema);
