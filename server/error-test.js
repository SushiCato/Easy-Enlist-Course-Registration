const { RegError, errorHandler } = require("./errors");

const e = new RegError("PREREQ_NOT_MET", { missing: ["ICSI201", "MATH111"] });
console.log(e.code, e.status, e.message);

console.log(new RegError("NOPE").code);

const res = {
  status(s) { console.log("status:", s); return this; },
  json(body) { console.log("body:", body); },
};
errorHandler(new RegError("SECTION_FULL", { classNbr: "1090", courseId: "ICSI424" }), {}, res, () => {});
errorHandler(new Error("random crash"), {}, res, () => {});