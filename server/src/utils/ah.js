// Wraps async route handlers so thrown errors or rejected promises reach Express error middleware
export const ah = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Creates an Error object carrying an HTTP status code for consistent error responses
export const httpError = (status, message) =>
  Object.assign(new Error(message), { status });