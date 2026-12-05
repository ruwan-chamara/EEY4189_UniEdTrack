
// Handles requests to routes that do not exist in the application.
function notFoundHandler(req, res) {
  // Return a 404 status code with the requested HTTP method and URL.
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Handles errors that occur anywhere in the application.
function errorHandler(err, req, res, _next) {

  // Check whether the error is a Mongoose validation error.
  if (err.name === "ValidationError") {

    // Get all validation error messages from the error object.
    const details = Object.values(err.errors).map((e) => e.message);

    // Return a 400 Bad Request response with validation details.
    return res.status(400).json({
      message: details[0] || "Validation error",
      errors: details,
    });
  }

  // Check whether the error is caused by a duplicate unique value.
  if (err.code === 11000) {

    // Identify the field that contains the duplicate value.
    const field = Object.keys(err.keyValue || {})[0] || "field";

    // Return a 409 Conflict response.
    return res.status(409).json({
      message: `Duplicate value for ${field}. It must be unique.`,
    });
  }

  // Check whether the provided ID or value has an invalid format.
  if (err.name === "CastError") {

    // Return a 400 Bad Request response with the invalid field and value.
    return res.status(400).json({
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  // Use the error's status code if available; otherwise, use 500.
  const status = err.statusCode || 500;

  // Return the error message to the client.
  return res.status(status).json({
    message: err.message || "Internal server error",
  });
}

// Export both middleware functions so they can be used in other files.
module.exports = {
  notFoundHandler,
  errorHandler,
};
