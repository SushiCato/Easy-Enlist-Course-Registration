// Add the new sample catalog to an existing database without resetting student records.
const { db, client, connectDB } = require("./db");
const extra = require("./expandedCatalog");
const keys = {
  enrollments: ["enrollmentId"], courses: ["courseId"], sections: ["classNbr"], meeting_times: ["meetingId"],
  program_requirements: ["programId", "courseId"], prerequisites: ["courseId", "requiredCourseId", "reqType"]
};

async function update() {
  await connectDB();
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      for (const [name, fields] of Object.entries(keys)) {
        const operations = extra[name].map(record => ({
          updateOne: {
            filter: Object.fromEntries(fields.map(field => [field, record[field]])),
            update: { $setOnInsert: record }, upsert: true
          }
        }));
        await db.collection(name).bulkWrite(operations, { session });
      }
      // Earlier catalog versions explicitly marked these sample courses as unassigned.
      for (const [genEd, ids] of Object.entries(require("./generalEducation").categories)) {
        await db.collection("courses").updateMany({ courseId: { $in: ids }, genEd: "None designated" },
          { $set: { genEd } }, { session });
      }
      const sample = require("./seed");
      for (const [name, key, fields] of [
        ["courses", "courseId", ["school", "genEd", "grading"]],
        ["sections", "classNbr", ["session"]]
      ]) {
        const updates = sample[name].flatMap(row => fields.map(field => ({
          updateOne: { filter: { [key]: row[key], [field]: { $exists: false } }, update: { $set: { [field]: row[field] } } }
        })));
        await db.collection(name).bulkWrite(updates, { session });
      }
    });
  } finally { await session.endSession(); }
}
update().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(() => client.close());
