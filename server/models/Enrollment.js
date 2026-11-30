// ENROLLMENT associative entity (STUDENT -MAKES-> ENROLLMENT -FOR-> SECTION)
const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema({
  enrollmentId: { type: String, required: true, unique: true }, // PK
  studentId: { type: String, required: true },
  classNbr: { type: String, required: true },
  enrollDate: { type: Date, default: Date.now },
  status: { type: String, enum: ["Enrolled", "Dropped"], default: "Enrolled" }, // drop = status change, not delete
});

module.exports = mongoose.model("Enrollment", enrollmentSchema);
