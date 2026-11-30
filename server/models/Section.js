// SECTION entity + OFFERED AS, TEACHES, LINKED TO, MEETS AT (MEETING TIME embedded)
const mongoose = require("mongoose");

const meetingTimeSchema = new mongoose.Schema({
  meetingId: { type: String, required: true },
  day: { type: String, enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], required: true },
  startTime: { type: String, required: true }, // "HH:MM" 24-hour, e.g. "10:25"
  endTime: { type: String, required: true },
});

const sectionSchema = new mongoose.Schema({
  classNbr: { type: String, required: true, unique: true }, // PK, e.g. "1001"
  courseId: { type: String, required: true },                // OFFERED AS -> Course
  term: { type: String, required: true },                    // "Spring 2027"
  sectionType: { type: String, enum: ["Lecture", "Lab", "Discussion"], default: "Lecture" },
  mode: { type: String, enum: ["In Person", "Online", "Hybrid"], default: "In Person" },
  location: { type: String, default: "TBA" },
  seatLimit: { type: Number, required: true },
  instructorId: { type: String, default: null },             // TEACHES (null = TBA)
  linkedTo: { type: String, default: null },                 // LINKED TO: lab/disc -> lecture classNbr
  meetingTimes: [meetingTimeSchema],                         // MEETS AT
});

// Available seats are NOT stored (business rule 1) - count active Enrollments instead.

module.exports = mongoose.model("Section", sectionSchema);
