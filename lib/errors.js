/**
 * Application error with HTTP status for use with central error middleware.
 * @extends Error
 */
class AppError extends Error {
  /**
   * @param {string} message - Human-readable error message
   * @param {number} [statusCode=500] - HTTP status code
   * @param {string} [code] - Optional machine-readable code (e.g. 'VALIDATION_ERROR')
   */
  constructor(message, statusCode = 500, code) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

module.exports = { AppError };
