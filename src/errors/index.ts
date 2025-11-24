/**
 * Custom error classes for the Seats.aero SDK
 */

/**
 * Base error class for all Seats.aero SDK errors
 */
export class SeatsAeroError extends Error {
  override cause?: unknown;
  statusCode?: number;

  constructor(message: string, statusCode?: number, cause?: unknown) {
    super(message);
    this.name = 'SeatsAeroError';
    if (statusCode !== undefined) {
      this.statusCode = statusCode;
    }
    if (cause !== undefined) {
      this.cause = cause;
    }

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Error thrown when authentication fails
 */
export class SeatsAeroAuthError extends SeatsAeroError {
  constructor(
    message: string = 'Authentication failed. Please check your API key.',
    cause?: unknown
  ) {
    super(message, 401, cause);
    this.name = 'SeatsAeroAuthError';
  }
}

/**
 * Error thrown when a requested resource is not found
 */
export class SeatsAeroNotFoundError extends SeatsAeroError {
  constructor(message: string = 'Resource not found.', cause?: unknown) {
    super(message, 404, cause);
    this.name = 'SeatsAeroNotFoundError';
  }
}

/**
 * Error thrown when rate limit is exceeded
 */
export class SeatsAeroRateLimitError extends SeatsAeroError {
  retryAfter?: number;

  constructor(
    message: string = 'Rate limit exceeded. Pro users are limited to 1,000 calls per day.',
    retryAfter?: number,
    cause?: unknown
  ) {
    super(message, 429, cause);
    this.name = 'SeatsAeroRateLimitError';
    if (retryAfter !== undefined) {
      this.retryAfter = retryAfter;
    }
  }
}

/**
 * Error thrown when a server error occurs (5xx status codes)
 */
export class SeatsAeroServerError extends SeatsAeroError {
  constructor(
    message: string = 'Server error occurred.',
    statusCode: number = 500,
    cause?: unknown
  ) {
    super(message, statusCode, cause);
    this.name = 'SeatsAeroServerError';
  }
}

/**
 * Validation error details from Zod
 */
export interface ValidationErrorDetail {
  path: (string | number)[];
  message: string;
  code: string;
}

/**
 * Error thrown when validation fails (typically Zod validation)
 */
export class SeatsAeroValidationError extends SeatsAeroError {
  validationErrors: ValidationErrorDetail[];

  constructor(
    message: string,
    validationErrors: ValidationErrorDetail[],
    cause?: unknown
  ) {
    super(message, 400, cause);
    this.name = 'SeatsAeroValidationError';
    this.validationErrors = validationErrors;
  }
}

/**
 * Error thrown when a network request fails (timeout, connection issues, etc.)
 */
export class SeatsAeroNetworkError extends SeatsAeroError {
  constructor(message: string = 'Network request failed.', cause?: unknown) {
    super(message, undefined, cause);
    this.name = 'SeatsAeroNetworkError';
  }
}
