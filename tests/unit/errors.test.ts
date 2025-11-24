/**
 * Unit tests for error classes
 * Tests all custom error types and their properties
 */

import {
  SeatsAeroError,
  SeatsAeroAuthError,
  SeatsAeroNotFoundError,
  SeatsAeroRateLimitError,
  SeatsAeroServerError,
  SeatsAeroValidationError,
  SeatsAeroNetworkError,
  type ValidationErrorDetail,
} from '../../src/errors';

describe('Error Classes', () => {
  describe('SeatsAeroError', () => {
    it('should create error with message only', () => {
      const error = new SeatsAeroError('Test error');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(SeatsAeroError);
      expect(error.message).toBe('Test error');
      expect(error.name).toBe('SeatsAeroError');
      expect(error.statusCode).toBeUndefined();
      expect(error.cause).toBeUndefined();
    });

    it('should create error with status code', () => {
      const error = new SeatsAeroError('Test error', 400);
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(400);
      expect(error.cause).toBeUndefined();
    });

    it('should create error with cause', () => {
      const cause = new Error('Original error');
      const error = new SeatsAeroError('Test error', 500, cause);
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(500);
      expect(error.cause).toBe(cause);
    });

    it('should have proper stack trace', () => {
      const error = new SeatsAeroError('Test error');
      expect(error.stack).toBeDefined();
      expect(error.stack).toContain('SeatsAeroError');
    });

    it('should be catchable as Error', () => {
      try {
        throw new SeatsAeroError('Test error');
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(SeatsAeroError);
      }
    });
  });

  describe('SeatsAeroAuthError', () => {
    it('should create error with default message', () => {
      const error = new SeatsAeroAuthError();
      expect(error).toBeInstanceOf(SeatsAeroError);
      expect(error.name).toBe('SeatsAeroAuthError');
      expect(error.message).toBe('Authentication failed. Please check your API key.');
      expect(error.statusCode).toBe(401);
    });

    it('should create error with custom message', () => {
      const error = new SeatsAeroAuthError('Invalid API key');
      expect(error.message).toBe('Invalid API key');
      expect(error.statusCode).toBe(401);
    });

    it('should create error with cause', () => {
      const cause = new Error('Network error');
      const error = new SeatsAeroAuthError('Auth failed', cause);
      expect(error.message).toBe('Auth failed');
      expect(error.cause).toBe(cause);
    });

    it('should have instanceof check', () => {
      const error = new SeatsAeroAuthError();
      expect(error instanceof SeatsAeroAuthError).toBe(true);
      expect(error instanceof SeatsAeroError).toBe(true);
      expect(error instanceof Error).toBe(true);
    });
  });

  describe('SeatsAeroNotFoundError', () => {
    it('should create error with default message', () => {
      const error = new SeatsAeroNotFoundError();
      expect(error).toBeInstanceOf(SeatsAeroError);
      expect(error.name).toBe('SeatsAeroNotFoundError');
      expect(error.message).toBe('Resource not found.');
      expect(error.statusCode).toBe(404);
    });

    it('should create error with custom message', () => {
      const error = new SeatsAeroNotFoundError('Trip not found');
      expect(error.message).toBe('Trip not found');
      expect(error.statusCode).toBe(404);
    });

    it('should create error with cause', () => {
      const cause = new Error('API error');
      const error = new SeatsAeroNotFoundError('Not found', cause);
      expect(error.cause).toBe(cause);
    });

    it('should have instanceof check', () => {
      const error = new SeatsAeroNotFoundError();
      expect(error instanceof SeatsAeroNotFoundError).toBe(true);
      expect(error instanceof SeatsAeroError).toBe(true);
    });
  });

  describe('SeatsAeroRateLimitError', () => {
    it('should create error with default message', () => {
      const error = new SeatsAeroRateLimitError();
      expect(error).toBeInstanceOf(SeatsAeroError);
      expect(error.name).toBe('SeatsAeroRateLimitError');
      expect(error.message).toBe('Rate limit exceeded. Pro users are limited to 1,000 calls per day.');
      expect(error.statusCode).toBe(429);
      expect(error.retryAfter).toBeUndefined();
    });

    it('should create error with custom message', () => {
      const error = new SeatsAeroRateLimitError('Too many requests');
      expect(error.message).toBe('Too many requests');
      expect(error.statusCode).toBe(429);
    });

    it('should create error with retryAfter', () => {
      const error = new SeatsAeroRateLimitError('Rate limited', 60);
      expect(error.retryAfter).toBe(60);
      expect(error.statusCode).toBe(429);
    });

    it('should create error with retryAfter and cause', () => {
      const cause = new Error('HTTP 429');
      const error = new SeatsAeroRateLimitError('Rate limited', 120, cause);
      expect(error.retryAfter).toBe(120);
      expect(error.cause).toBe(cause);
    });

    it('should have instanceof check', () => {
      const error = new SeatsAeroRateLimitError();
      expect(error instanceof SeatsAeroRateLimitError).toBe(true);
      expect(error instanceof SeatsAeroError).toBe(true);
    });

    it('should allow retryAfter to be 0', () => {
      const error = new SeatsAeroRateLimitError('Rate limited', 0);
      expect(error.retryAfter).toBe(0);
    });
  });

  describe('SeatsAeroServerError', () => {
    it('should create error with default values', () => {
      const error = new SeatsAeroServerError();
      expect(error).toBeInstanceOf(SeatsAeroError);
      expect(error.name).toBe('SeatsAeroServerError');
      expect(error.message).toBe('Server error occurred.');
      expect(error.statusCode).toBe(500);
    });

    it('should create error with custom message', () => {
      const error = new SeatsAeroServerError('Internal error');
      expect(error.message).toBe('Internal error');
      expect(error.statusCode).toBe(500);
    });

    it('should create error with custom status code', () => {
      const error = new SeatsAeroServerError('Bad gateway', 502);
      expect(error.message).toBe('Bad gateway');
      expect(error.statusCode).toBe(502);
    });

    it('should create error with cause', () => {
      const cause = new Error('Database error');
      const error = new SeatsAeroServerError('Server error', 500, cause);
      expect(error.cause).toBe(cause);
    });

    it('should handle all 5xx status codes', () => {
      const codes = [500, 502, 503, 504];
      codes.forEach((code) => {
        const error = new SeatsAeroServerError('Server error', code);
        expect(error.statusCode).toBe(code);
      });
    });

    it('should have instanceof check', () => {
      const error = new SeatsAeroServerError();
      expect(error instanceof SeatsAeroServerError).toBe(true);
      expect(error instanceof SeatsAeroError).toBe(true);
    });
  });

  describe('SeatsAeroValidationError', () => {
    it('should create error with validation errors', () => {
      const validationErrors: ValidationErrorDetail[] = [
        {
          path: ['originAirport'],
          message: 'Required',
          code: 'invalid_type',
        },
      ];
      const error = new SeatsAeroValidationError('Validation failed', validationErrors);
      expect(error).toBeInstanceOf(SeatsAeroError);
      expect(error.name).toBe('SeatsAeroValidationError');
      expect(error.message).toBe('Validation failed');
      expect(error.statusCode).toBe(400);
      expect(error.validationErrors).toEqual(validationErrors);
    });

    it('should create error with multiple validation errors', () => {
      const validationErrors: ValidationErrorDetail[] = [
        {
          path: ['originAirport'],
          message: 'Required',
          code: 'invalid_type',
        },
        {
          path: ['destinationAirport'],
          message: 'Required',
          code: 'invalid_type',
        },
        {
          path: ['startDate'],
          message: 'Invalid date format',
          code: 'custom',
        },
      ];
      const error = new SeatsAeroValidationError('Multiple validation errors', validationErrors);
      expect(error.validationErrors).toHaveLength(3);
      expect(error.validationErrors).toEqual(validationErrors);
    });

    it('should create error with cause', () => {
      const validationErrors: ValidationErrorDetail[] = [
        {
          path: ['test'],
          message: 'Invalid',
          code: 'custom',
        },
      ];
      const cause = new Error('Zod error');
      const error = new SeatsAeroValidationError('Validation failed', validationErrors, cause);
      expect(error.cause).toBe(cause);
    });

    it('should handle empty validation errors array', () => {
      const error = new SeatsAeroValidationError('Validation failed', []);
      expect(error.validationErrors).toEqual([]);
    });

    it('should handle nested paths', () => {
      const validationErrors: ValidationErrorDetail[] = [
        {
          path: ['trip', 'segments', 0, 'flightNumber'],
          message: 'Required',
          code: 'invalid_type',
        },
      ];
      const error = new SeatsAeroValidationError('Nested validation error', validationErrors);
      expect(error.validationErrors[0].path).toEqual(['trip', 'segments', 0, 'flightNumber']);
    });

    it('should have instanceof check', () => {
      const error = new SeatsAeroValidationError('Validation failed', []);
      expect(error instanceof SeatsAeroValidationError).toBe(true);
      expect(error instanceof SeatsAeroError).toBe(true);
    });
  });

  describe('SeatsAeroNetworkError', () => {
    it('should create error with default message', () => {
      const error = new SeatsAeroNetworkError();
      expect(error).toBeInstanceOf(SeatsAeroError);
      expect(error.name).toBe('SeatsAeroNetworkError');
      expect(error.message).toBe('Network request failed.');
      expect(error.statusCode).toBeUndefined();
    });

    it('should create error with custom message', () => {
      const error = new SeatsAeroNetworkError('Connection timeout');
      expect(error.message).toBe('Connection timeout');
      expect(error.statusCode).toBeUndefined();
    });

    it('should create error with cause', () => {
      const cause = new TypeError('fetch failed');
      const error = new SeatsAeroNetworkError('Network error', cause);
      expect(error.cause).toBe(cause);
    });

    it('should not have status code', () => {
      const error = new SeatsAeroNetworkError('Network error');
      expect(error.statusCode).toBeUndefined();
    });

    it('should have instanceof check', () => {
      const error = new SeatsAeroNetworkError();
      expect(error instanceof SeatsAeroNetworkError).toBe(true);
      expect(error instanceof SeatsAeroError).toBe(true);
    });
  });

  describe('Error Inheritance', () => {
    it('should all inherit from SeatsAeroError', () => {
      const errors = [
        new SeatsAeroError('test'),
        new SeatsAeroAuthError(),
        new SeatsAeroNotFoundError(),
        new SeatsAeroRateLimitError(),
        new SeatsAeroServerError(),
        new SeatsAeroValidationError('test', []),
        new SeatsAeroNetworkError(),
      ];

      errors.forEach((error) => {
        expect(error instanceof SeatsAeroError).toBe(true);
        expect(error instanceof Error).toBe(true);
      });
    });

    it('should have unique instanceof checks', () => {
      const authError = new SeatsAeroAuthError();
      const notFoundError = new SeatsAeroNotFoundError();

      expect(authError instanceof SeatsAeroAuthError).toBe(true);
      expect(authError instanceof SeatsAeroNotFoundError).toBe(false);
      expect(notFoundError instanceof SeatsAeroNotFoundError).toBe(true);
      expect(notFoundError instanceof SeatsAeroAuthError).toBe(false);
    });
  });

  describe('ValidationErrorDetail Type', () => {
    it('should accept valid validation error detail', () => {
      const detail: ValidationErrorDetail = {
        path: ['field'],
        message: 'Error message',
        code: 'invalid_type',
      };
      expect(detail.path).toEqual(['field']);
      expect(detail.message).toBe('Error message');
      expect(detail.code).toBe('invalid_type');
    });

    it('should accept numeric path segments', () => {
      const detail: ValidationErrorDetail = {
        path: ['items', 0, 'name'],
        message: 'Required',
        code: 'required',
      };
      expect(detail.path).toEqual(['items', 0, 'name']);
    });
  });
});
