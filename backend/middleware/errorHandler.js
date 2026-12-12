export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, req, res, next) {
  void next;
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let details;

  console.error("Request failed", {
    name: error.name,
    statusCode,
    stack: error.stack,
  });

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    details = Object.values(error.errors).map((item) => item.message);
  }

  if (error.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${error.path}`;
  }

  if (error.name === "MulterError") {
    statusCode = 400;
    message = error.message;
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = error.keyPattern?.fingerprint
      ? "This image has already been uploaded."
      : "A record with that value already exists";
  }

  const response = {
    success: false,
    message,
  };

  if (details) response.details = details;

  res.status(statusCode).json(response);
}
