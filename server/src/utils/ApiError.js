/**
 * @class ApiError
 * @extends Error
 * @description A custom error class for handling API errors with status codes.
 * @param {number} statusCode - The HTTP status code for the error.
 * @param {string} message - The error message.
 * @param {boolean} isOperational - A flag to indicate if the error is operational (predictable) vs. a bug.
 * @param {string} stack - The stack trace for the error.
 */
class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // Determine the status string ('fail' or 'error') based on the status code
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
