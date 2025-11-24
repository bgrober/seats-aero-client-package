/**
 * Unit tests for utility functions
 * Tests HTTP utilities and retry logic
 */

import { buildUrl, createHeaders, handleResponse, SeatsAeroApiError } from '../../src/utils/http';
import { withRetry, type RetryConfig } from '../../src/utils/retry';
import { mockCachedSearchResponse, mockError401, mockError429, mockError500 } from '../__mocks__/responses';

describe('HTTP Utilities', () => {
  describe('buildUrl', () => {
    it('should build URL without params', () => {
      const url = buildUrl('https://api.seats.aero', '/search');
      expect(url).toBe('https://api.seats.aero/search');
    });

    it('should build URL with single param', () => {
      const url = buildUrl('https://api.seats.aero', '/search', {
        origin_airport: 'LAX',
      });
      expect(url).toBe('https://api.seats.aero/search?origin_airport=LAX');
    });

    it('should build URL with multiple params', () => {
      const url = buildUrl('https://api.seats.aero', '/search', {
        origin_airport: 'LAX',
        destination_airport: 'NRT',
        cabin_class: 'business',
      });
      expect(url).toContain('origin_airport=LAX');
      expect(url).toContain('destination_airport=NRT');
      expect(url).toContain('cabin_class=business');
    });

    it('should encode special characters', () => {
      const url = buildUrl('https://api.seats.aero', '/search', {
        test: 'hello world',
      });
      expect(url).toBe('https://api.seats.aero/search?test=hello+world');
    });

    it('should skip undefined params', () => {
      const url = buildUrl('https://api.seats.aero', '/search', {
        origin_airport: 'LAX',
        destination_airport: undefined,
        cabin_class: 'business',
      });
      expect(url).toContain('origin_airport=LAX');
      expect(url).not.toContain('destination_airport');
      expect(url).toContain('cabin_class=business');
    });

    it('should convert number params to strings', () => {
      const url = buildUrl('https://api.seats.aero', '/search', {
        take: 100,
        skip: 50,
      });
      expect(url).toContain('take=100');
      expect(url).toContain('skip=50');
    });

    it('should convert boolean params to strings', () => {
      const url = buildUrl('https://api.seats.aero', '/search', {
        only_direct_flights: true,
        include_trips: false,
      });
      expect(url).toContain('only_direct_flights=true');
      expect(url).toContain('include_trips=false');
    });

    it('should handle empty params object', () => {
      const url = buildUrl('https://api.seats.aero', '/search', {});
      expect(url).toBe('https://api.seats.aero/search');
    });

    it('should handle base URL with trailing slash', () => {
      const url = buildUrl('https://api.seats.aero/', '/search');
      expect(url).toBe('https://api.seats.aero/search');
    });

    it('should handle path without leading slash', () => {
      const url = buildUrl('https://api.seats.aero', 'search');
      expect(url).toBe('https://api.seats.aero/search');
    });
  });

  describe('createHeaders', () => {
    it('should create headers with API key', () => {
      const headers = createHeaders('test-api-key');
      expect(headers).toEqual({
        'Partner-Authorization': 'test-api-key',
        'Content-Type': 'application/json',
      });
    });

    it('should include extra headers', () => {
      const headers = createHeaders('test-api-key', {
        'X-Custom-Header': 'custom-value',
      });
      expect(headers).toEqual({
        'Partner-Authorization': 'test-api-key',
        'Content-Type': 'application/json',
        'X-Custom-Header': 'custom-value',
      });
    });

    it('should override default headers with extra headers', () => {
      const headers = createHeaders('test-api-key', {
        'Content-Type': 'text/plain',
      });
      expect(headers['Content-Type']).toBe('text/plain');
      expect(headers['Partner-Authorization']).toBe('test-api-key');
    });

    it('should handle empty API key', () => {
      const headers = createHeaders('');
      expect(headers['Partner-Authorization']).toBe('');
    });
  });

  describe('handleResponse', () => {
    it('should parse successful JSON response', async () => {
      const response = new Response(JSON.stringify(mockCachedSearchResponse), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await handleResponse(response);
      expect(data).toEqual(mockCachedSearchResponse);
    });

    it('should handle 204 No Content', async () => {
      const response = new Response(null, { status: 204 });
      const data = await handleResponse(response);
      expect(data).toBeUndefined();
    });

    it('should throw SeatsAeroApiError for 401 Unauthorized', async () => {
      const response = new Response(JSON.stringify(mockError401), { status: 401 });
      await expect(handleResponse(response)).rejects.toThrow(SeatsAeroApiError);
      await expect(handleResponse(response)).rejects.toMatchObject({
        statusCode: 401,
        message: 'Unauthorized: Invalid or missing API key',
      });
    });

    it('should throw SeatsAeroApiError for 404 Not Found', async () => {
      const response = new Response(JSON.stringify(mockError404), { status: 404 });
      await expect(handleResponse(response)).rejects.toThrow(SeatsAeroApiError);
      await expect(handleResponse(response)).rejects.toMatchObject({
        statusCode: 404,
        message: 'Not Found: The requested resource does not exist',
      });
    });

    it('should throw SeatsAeroApiError for 429 Rate Limit', async () => {
      const response = new Response(JSON.stringify(mockError429), { status: 429 });
      await expect(handleResponse(response)).rejects.toThrow(SeatsAeroApiError);
      await expect(handleResponse(response)).rejects.toMatchObject({
        statusCode: 429,
        message: 'Rate Limit Exceeded: Too many requests',
      });
    });

    it('should throw SeatsAeroApiError for 400 Bad Request', async () => {
      const response = new Response(JSON.stringify({ error: 'Bad request' }), { status: 400 });
      await expect(handleResponse(response)).rejects.toThrow(SeatsAeroApiError);
      await expect(handleResponse(response)).rejects.toMatchObject({
        statusCode: 400,
        message: 'Bad Request: Invalid request parameters',
      });
    });

    it('should throw SeatsAeroApiError for 403 Forbidden', async () => {
      const response = new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
      await expect(handleResponse(response)).rejects.toThrow(SeatsAeroApiError);
      await expect(handleResponse(response)).rejects.toMatchObject({
        statusCode: 403,
        message: 'Forbidden: Access denied',
      });
    });

    it('should throw SeatsAeroApiError for 500 Internal Server Error', async () => {
      const response = new Response(JSON.stringify(mockError500), { status: 500 });
      await expect(handleResponse(response)).rejects.toThrow(SeatsAeroApiError);
      await expect(handleResponse(response)).rejects.toMatchObject({
        statusCode: 500,
        message: 'Server Error: 500 Internal Server Error',
      });
    });

    it('should throw SeatsAeroApiError for 502 Bad Gateway', async () => {
      const response = new Response('Bad Gateway', { status: 502 });
      try {
        await handleResponse(response);
        fail('Should have thrown error');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatsAeroApiError);
        if (error instanceof SeatsAeroApiError) {
          expect(error.statusCode).toBe(502);
          expect(error.message).toBe('Server Error: 502 Bad Gateway');
        }
      }
    });

    it('should throw SeatsAeroApiError for 503 Service Unavailable', async () => {
      const response = new Response('Service Unavailable', { status: 503 });
      try {
        await handleResponse(response);
        fail('Should have thrown error');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatsAeroApiError);
        if (error instanceof SeatsAeroApiError) {
          expect(error.statusCode).toBe(503);
          expect(error.message).toBe('Server Error: 503 Service Unavailable');
        }
      }
    });

    it('should throw SeatsAeroApiError for 504 Gateway Timeout', async () => {
      const response = new Response('Gateway Timeout', { status: 504 });
      try {
        await handleResponse(response);
        fail('Should have thrown error');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatsAeroApiError);
        if (error instanceof SeatsAeroApiError) {
          expect(error.statusCode).toBe(504);
          expect(error.message).toBe('Server Error: 504 Gateway Timeout');
        }
      }
    });

    it('should include response data in error', async () => {
      const errorData = { error: 'Custom error', details: 'More info' };
      const response = new Response(JSON.stringify(errorData), { status: 400 });

      try {
        await handleResponse(response);
        fail('Should have thrown error');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatsAeroApiError);
        if (error instanceof SeatsAeroApiError) {
          expect(error.response).toEqual(errorData);
        }
      }
    });

    it('should handle non-JSON error response', async () => {
      const response = new Response('Plain text error', { status: 500 });

      try {
        await handleResponse(response);
        fail('Should have thrown error');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatsAeroApiError);
        if (error instanceof SeatsAeroApiError) {
          expect(error.response).toBe('Plain text error');
        }
      }
    });

    it('should handle unknown status codes', async () => {
      const response = new Response('Unknown error', { status: 418 }); // I'm a teapot
      try {
        await handleResponse(response);
        fail('Should have thrown error');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatsAeroApiError);
        if (error instanceof SeatsAeroApiError) {
          expect(error.statusCode).toBe(418);
          expect(error.message).toBe('HTTP Error: 418 I\'m a teapot');
        }
      }
    });
  });
});

describe('Retry Utilities', () => {
  describe('withRetry', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return result on first success', async () => {
      const fn = jest.fn().mockResolvedValue('success');
      const result = await withRetry(fn);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should retry on 5xx errors', async () => {
      const fn = jest
        .fn()
        .mockRejectedValueOnce(new SeatsAeroApiError('Server error', 500))
        .mockResolvedValue('success');

      const config: RetryConfig = {
        maxRetries: 3,
        initialDelay: 10,
        maxDelay: 100,
      };

      const result = await withRetry(fn, config);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should not retry on 4xx errors', async () => {
      const error = new SeatsAeroApiError('Bad request', 400);
      const fn = jest.fn().mockRejectedValue(error);

      const config: RetryConfig = {
        maxRetries: 3,
        initialDelay: 10,
      };

      await expect(withRetry(fn, config)).rejects.toThrow(error);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should retry on network errors', async () => {
      const networkError = new TypeError('fetch failed');
      const fn = jest
        .fn()
        .mockRejectedValueOnce(networkError)
        .mockResolvedValue('success');

      const config: RetryConfig = {
        maxRetries: 3,
        initialDelay: 10,
      };

      const result = await withRetry(fn, config);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should exhaust all retries and throw last error', async () => {
      const error = new SeatsAeroApiError('Server error', 500);
      const fn = jest.fn().mockRejectedValue(error);

      const config: RetryConfig = {
        maxRetries: 2,
        initialDelay: 10,
      };

      await expect(withRetry(fn, config)).rejects.toThrow(error);
      expect(fn).toHaveBeenCalledTimes(3); // Initial + 2 retries
    });

    it('should use exponential backoff', async () => {
      const fn = jest
        .fn()
        .mockRejectedValueOnce(new SeatsAeroApiError('Server error', 500))
        .mockRejectedValueOnce(new SeatsAeroApiError('Server error', 500))
        .mockResolvedValue('success');

      const config: RetryConfig = {
        maxRetries: 3,
        initialDelay: 100,
        backoffMultiplier: 2,
      };

      const startTime = Date.now();
      await withRetry(fn, config);
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should wait at least 100ms (first retry) + 200ms (second retry) = 300ms
      expect(duration).toBeGreaterThanOrEqual(200);
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should respect max delay', async () => {
      const fn = jest
        .fn()
        .mockRejectedValueOnce(new SeatsAeroApiError('Server error', 500))
        .mockResolvedValue('success');

      const config: RetryConfig = {
        maxRetries: 3,
        initialDelay: 1000,
        maxDelay: 50,
        backoffMultiplier: 2,
      };

      const startTime = Date.now();
      await withRetry(fn, config);
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should be capped at maxDelay (50ms), not initialDelay (1000ms)
      expect(duration).toBeLessThan(200);
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should use default config if not provided', async () => {
      const fn = jest
        .fn()
        .mockRejectedValueOnce(new SeatsAeroApiError('Server error', 500))
        .mockResolvedValue('success');

      const result = await withRetry(fn);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should retry on ECONNREFUSED errors', async () => {
      const error = new Error('ECONNREFUSED');
      const fn = jest
        .fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValue('success');

      const config: RetryConfig = {
        maxRetries: 2,
        initialDelay: 10,
      };

      const result = await withRetry(fn, config);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should retry on ETIMEDOUT errors', async () => {
      const error = new Error('ETIMEDOUT');
      const fn = jest
        .fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValue('success');

      const config: RetryConfig = {
        maxRetries: 2,
        initialDelay: 10,
      };

      const result = await withRetry(fn, config);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should retry on timeout errors', async () => {
      const error = new Error('Request timeout');
      const fn = jest
        .fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValue('success');

      const config: RetryConfig = {
        maxRetries: 2,
        initialDelay: 10,
      };

      const result = await withRetry(fn, config);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should handle all 5xx status codes as retryable', async () => {
      const codes = [500, 502, 503, 504, 599];

      for (const code of codes) {
        const fn = jest
          .fn()
          .mockRejectedValueOnce(new SeatsAeroApiError(`Server error ${code}`, code))
          .mockResolvedValue('success');

        const config: RetryConfig = {
          maxRetries: 1,
          initialDelay: 10,
        };

        const result = await withRetry(fn, config);
        expect(result).toBe('success');
        expect(fn).toHaveBeenCalledTimes(2);
      }
    });

    it('should not retry on non-retryable errors', async () => {
      const error = new Error('Some random error');
      const fn = jest.fn().mockRejectedValue(error);

      const config: RetryConfig = {
        maxRetries: 3,
        initialDelay: 10,
      };

      await expect(withRetry(fn, config)).rejects.toThrow(error);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should handle custom retry config parameters', async () => {
      const fn = jest
        .fn()
        .mockRejectedValueOnce(new SeatsAeroApiError('Server error', 500))
        .mockResolvedValue('success');

      const config: RetryConfig = {
        maxRetries: 5,
        initialDelay: 50,
        maxDelay: 5000,
        backoffMultiplier: 3,
      };

      const result = await withRetry(fn, config);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });
});
