export class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: "API route not found." });
}

export function errorHandler(err, _req, res, _next) {
  if (err.name === "ZodError") {
    return res.status(422).json({
      error: "Validation failed.",
      details: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: "Uploaded file exceeds the maximum allowed size."
    });
  }

  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      error: "A record with that unique value already exists."
    });
  }

  const status = err.statusCode || 500;
  const payload = {
    error: status >= 500 && process.env.NODE_ENV === "production"
      ? "An unexpected internal server error occurred."
      : err.message || "Request failed."
  };

  if (err.details) {
    payload.details = err.details;
  }

  if (status >= 500) {
    console.error("[Server Error]", err);
  }

  return res.status(status).json(payload);
}
