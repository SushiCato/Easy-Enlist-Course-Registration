// COURSE entity + HAS PREREQ (Course -> Course, with ReqType and MinGrade)
const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  courseId: { type: String, required: true, unique: true }, // PK, e.g. "ICSI311"
  subject: { type: String, required: true },                 // "ICSI"
  courseNumber: { type: String, required: true },            // "311"
  title: { type: String, required: true },
  credits: { type: Number, required: true },
  description: { type: String, default: "" },
  prereqs: [
    {
      courseId: { type: String, required: true }, // -> Course.courseId
      reqType: { type: String, enum: ["Prereq", "Coreq"], default: "Prereq" },
      minGrade: { type: String, default: "D" },
    },
  ],
});

courseSchema.index({ title: "text", description: "text" }); // keyword search (US-06)

module.exports = mongoose.model("Course", courseSchema);
