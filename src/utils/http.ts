/**
 * HTTP client utilities for Seats.aero SDK
 * Provides type-safe fetch wrappers and error handling
 */

/**
 * Custom error class for API errors
 */
export class SeatsAeroApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public response?: unknown
  ) {
    super(message);
    this.name = 'SeatsAeroApiError';
  }
}

/**
 * Builds a complete URL with optional query parameters
 * @param baseUrl - The base URL (e.g., 'https://api.seats.aero')
 * @param path - The API path (e.g., '/v1/search')
 * @param params - Optional query parameters as key-value pairs
 * @returns Complete URL with encoded query parameters
 */
export function buildUrl(
  baseUrl: string,
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  const url = new URL(path, baseUrl);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

/**
 * Creates HTTP headers with authentication and optional extra headers
 * @param apiKey - The Seats.aero Partner API key
 * @param extraHeaders - Optional additional headers to include
 * @returns Headers object ready for fetch requests
 */
export function createHeaders(
  apiKey: string,
  extraHeaders?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    'Partner-Authorization': apiKey,
    'Content-Type': 'application/json',
  };

  if (extraHeaders) {
    Object.assign(headers, extraHeaders);
  }

  return headers;
}

/**
 * Handles HTTP response and throws appropriate errors based on status code
 * @param response - The fetch Response object
 * @returns Parsed JSON response data
 * @throws SeatsAeroApiError for error status codes
 */
export async function handleResponse<T>(response: Response): Promise<T> {
  // Handle successful responses
  if (response.ok) {
    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    const data = await response.json();
    return data as T;
  }

  // Try to parse error response body
  let errorData: unknown;
  try {
    errorData = await response.json();
  } catch {
    errorData = await response.text();
  }

  // Handle specific error status codes
  switch (response.status) {
    case 401:
      throw new SeatsAeroApiError(
        'Unauthorized: Invalid or missing API key',
        401,
        errorData
      );

    case 404:
      throw new SeatsAeroApiError(
        'Not Found: The requested resource does not exist',
        404,
        errorData
      );

    case 429:
      throw new SeatsAeroApiError(
        'Rate Limit Exceeded: Too many requests',
        429,
        errorData
      );

    case 400:
      throw new SeatsAeroApiError(
        'Bad Request: Invalid request parameters',
        400,
        errorData
      );

    case 403:
      throw new SeatsAeroApiError(
        'Forbidden: Access denied',
        403,
        errorData
      );

    case 500:
    case 502:
    case 503:
    case 504:
      throw new SeatsAeroApiError(
        `Server Error: ${response.status} ${response.statusText}`,
        response.status,
        errorData
      );

    default:
      throw new SeatsAeroApiError(
        `HTTP Error: ${response.status} ${response.statusText}`,
        response.status,
        errorData
      );
  }
}
