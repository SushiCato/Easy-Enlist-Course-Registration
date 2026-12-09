 // Error definitions for class registration and enrollment checks
const ERRORS = {
  BAD_REQUEST: {
    status: 400,
    message: (d) => d.reason || "Missing or invalid request data.",
  },
  STUDENT_NOT_FOUND: {
    status: 404,
    message: () => "We couldn't find your student record.",
  },
  SECTION_NOT_FOUND: {
    status: 404,
    message: (d) => `Section ${d.classNbr} doesn't exist.`,
  },
  ALREADY_REGISTERED: {
    status: 409,
    message: (d) => `You're already registered for ${d.courseId}.`,
  },
  SECTION_FULL: {
    status: 409,
    message: (d) => `Section ${d.classNbr} (${d.courseId}) has no open seats.`,
  },
  PREREQ_NOT_MET: {
    status: 422,
    message: (d) => `Missing prerequisite: ${d.missing.join(", ")}.`,
  },
  TIME_CONFLICT: {
    status: 409,
    message: (d) => `Conflicts with ${d.withCourseId} (section ${d.withClassNbr}).`,
  },
  LAB_REQUIRED: {
    status: 422,
    message: (d) =>
      `${d.courseId} requires one section per type (${d.types.join(", ")}). Available sections: ${d.options.join(", ")}.`,
  },
  INVALID_LINKED_SECTION: {
    status: 422,
    message: (d) => `Section ${d.linkedClassNbr} isn't a lab/discussion for section ${d.classNbr}.`,
  },
    LECTURE_REQUIRED: {
    status: 422,
    message: (d) => `Register for lecture section ${d.lectureClassNbr} first.`,
  },
  DROP_CONFIRMATION_REQUIRED: {
    status: 409,
    message: () => "Review the current list of affected sections and confirm the drop again.",
  },
  NOT_REGISTERED: {
    status: 404,
    message: (d) => `You aren't registered for section ${d.classNbr}.`,
  },
  SERVER_ERROR: {
    status: 500,
    message: () => "Something went wrong on our end. Please try again.",
  },
};

class RegError extends Error {
  constructor(code, details = {}) {
    const def = ERRORS[code] || ERRORS.SERVER_ERROR;
    super(def.message(details));
    this.code = ERRORS[code] ? code : "SERVER_ERROR";
    this.status = def.status;
    this.details = details;
  }
}

// Throws error as JSON HTTP responsesfunction errorHandler(err, req, res, next) {
function errorHandler(err, req, res, next) {
  if (err instanceof RegError) {
    return res.status(err.status).json({
      success: false,
      code: err.code,
      message: err.message,
      details: err.details,
    });
  }
  console.error(err);
  const fallback = new RegError("SERVER_ERROR");
  res.status(500).json({ success: false, code: fallback.code, message: fallback.message });
}

module.exports = { RegError, errorHandler };