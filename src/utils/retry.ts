/**
 * Retry utilities with exponential backoff for the Seats.aero SDK
 * Handles transient failures and network errors
 */

import { SeatsAeroApiError } from './http';

/**
 * Configuration options for retry behavior
 */
export interface RetryConfig {
  /**
   * Maximum number of retry attempts (default: 3)
   */
  maxRetries?: number;

  /**
   * Initial delay in milliseconds before first retry (default: 1000ms)
   */
  initialDelay?: number;

  /**
   * Maximum delay in milliseconds between retries (default: 10000ms)
   */
  maxDelay?: number;

  /**
   * Multiplier for exponential backoff (default: 2)
   */
  backoffMultiplier?: number;
}

/**
 * Default retry configuration
 */
const DEFAULT_RETRY_CONFIG: Required<RetryConfig> = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
};

/**
 * Determines if an error should be retried
 * @param error - The error that occurred
 * @returns true if the error is retryable, false otherwise
 */
function isRetryableError(error: unknown): boolean {
  // Network errors (fetch failures)
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return true;
  }

  // API errors with 5xx status codes (server errors)
  if (error instanceof SeatsAeroApiError) {
    return error.statusCode >= 500 && error.statusCode < 600;
  }

  // Generic network errors
  if (
    error instanceof Error &&
    (error.message.includes('network') ||
      error.message.includes('timeout') ||
      error.message.includes('ECONNREFUSED') ||
      error.message.includes('ETIMEDOUT'))
  ) {
    return true;
  }

  return false;
}

/**
 * Calculates the delay before the next retry attempt using exponential backoff
 * @param attempt - Current attempt number (0-based)
 * @param config - Retry configuration
 * @returns Delay in milliseconds
 */
function calculateDelay(attempt: number, config: Required<RetryConfig>): number {
  const delay = config.initialDelay * Math.pow(config.backoffMultiplier, attempt);
  return Math.min(delay, config.maxDelay);
}

/**
 * Sleeps for the specified duration
 * @param ms - Milliseconds to sleep
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Wraps an async function with retry logic and exponential backoff
 * @param fn - The async function to execute with retries
 * @param config - Optional retry configuration
 * @returns Promise that resolves with the function result or rejects after all retries exhausted
 *
 * @example
 * ```typescript
 * const data = await withRetry(
 *   () => fetch('https://api.seats.aero/v1/search'),
 *   { maxRetries: 5, initialDelay: 2000 }
 * );
 * ```
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  config?: RetryConfig
): Promise<T> {
  const finalConfig: Required<RetryConfig> = {
    ...DEFAULT_RETRY_CONFIG,
    ...config,
  };

  let lastError: unknown;

  for (let attempt = 0; attempt <= finalConfig.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry if this is the last attempt
      if (attempt === finalConfig.maxRetries) {
        break;
      }

      // Don't retry if the error is not retryable (e.g., 4xx client errors)
      if (!isRetryableError(error)) {
        throw error;
      }

      // Calculate delay and wait before retrying
      const delay = calculateDelay(attempt, finalConfig);
      await sleep(delay);
    }
  }

  // All retries exhausted, throw the last error
  throw lastError;
}
