import * as https from 'https';
import * as http from 'http';
import { URL } from 'url';
import { OnUnauthorizedCallback } from '../types/auth';

/**
 * API Service for making HTTP requests to the Azure Functions backend
 * 
 * Handles:
 * - HTTP requests with proper headers
 * - Error handling and retry logic
 * - Authentication token injection (JWT)
 * - Online/offline detection
 * - 401 handling for token refresh
 * 
 * ## URL Contract
 * 
 * - `baseUrl`: Full URL to API root (e.g., `http://localhost:7071/api`)
 *   - Trailing slashes are automatically stripped
 * - `path`: API endpoint path, MUST start with `/` (e.g., `/skills`, `/auth/login`)
 *   - Paths without leading `/` will trigger a warning and be auto-corrected
 * 
 * Final URL = `${baseUrl}${path}` (simple concatenation)
 * 
 * @example
 * ```ts
 * const api = new ApiService('http://localhost:7071/api');
 * api.get('/skills');      // → GET http://localhost:7071/api/skills
 * api.post('/auth/login'); // → POST http://localhost:7071/api/auth/login
 * ```
 */
export class ApiService {
    private readonly baseUrl: string;
    private authToken: string | null = null;
    private isOnline: boolean = true;
    private onUnauthorized: OnUnauthorizedCallback | null = null;

    /**
     * Create a new ApiService instance
     * @param baseUrl - Full URL to API root (trailing slashes will be stripped)
     */
    constructor(baseUrl: string = 'http://localhost:7071/api') {
        // Normalize: strip trailing slash to ensure clean concatenation
        this.baseUrl = baseUrl.replace(/\/+$/, '');
        console.log('[ApiService] Initialized with baseUrl:', this.baseUrl);
    }

    /**
     * Set the authentication token for API requests
     */
    setAuthToken(token: string | null): void {
        this.authToken = token;
    }

    /**
     * Set callback for 401 Unauthorized responses
     * Used to trigger token refresh or re-authentication
     */
    setOnUnauthorized(callback: OnUnauthorizedCallback | null): void {
        this.onUnauthorized = callback;
    }

    /**
     * Check if API is reachable (basic online check)
     */
    async checkOnline(): Promise<boolean> {
        try {
            await this.get('/health', { timeout: 3000 });
            this.isOnline = true;
            return true;
        } catch {
            this.isOnline = false;
            return false;
        }
    }

    /**
     * GET request
     */
    async get<T>(path: string, options: RequestOptions = {}): Promise<T> {
        return this.request<T>('GET', path, undefined, options);
    }

    /**
     * POST request
     */
    async post<T>(path: string, body: any, options: RequestOptions = {}): Promise<T> {
        return this.request<T>('POST', path, body, options);
    }

    /**
     * PUT request
     */
    async put<T>(path: string, body: any, options: RequestOptions = {}): Promise<T> {
        return this.request<T>('PUT', path, body, options);
    }

    /**
     * DELETE request
     */
    async delete<T>(path: string, options: RequestOptions = {}): Promise<T> {
        return this.request<T>('DELETE', path, undefined, options);
    }

    /**
     * Make HTTP request
     * @param method - HTTP method
     * @param path - API path (must start with `/`)
     * @param body - Request body (will be JSON stringified)
     * @param options - Additional request options
     */
    private request<T>(
        method: string,
        path: string,
        body?: any,
        options: RequestOptions = {}
    ): Promise<T> {
        return new Promise((resolve, reject) => {
            // Validate and normalize path per contract
            const normalizedPath = this.normalizePath(path);
            
            // Simple concatenation: baseUrl (no trailing /) + path (with leading /)
            const fullUrl = this.baseUrl + normalizedPath;
            const url = new URL(fullUrl);
            
            console.log(`[ApiService] ${method} ${url.toString()}`);
            const protocol = url.protocol === 'https:' ? https : http;

            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
                ...options.headers
            };

            // Add auth token if available
            if (this.authToken) {
                headers['Authorization'] = `Bearer ${this.authToken}`;
            }

            // TODO: Add user ID header (temp until Azure AD integration)
            if (options.userId) {
                headers['x-user-id'] = options.userId;
            }

            const bodyString = body ? JSON.stringify(body) : undefined;
            if (bodyString) {
                headers['Content-Length'] = Buffer.byteLength(bodyString).toString();
            }

            const req = protocol.request(
                {
                    hostname: url.hostname,
                    port: url.port,
                    path: url.pathname + url.search,
                    method,
                    headers,
                    timeout: options.timeout || 30000
                },
                (res) => {
                    let data = '';

                    res.on('data', (chunk) => {
                        data += chunk;
                    });

                    res.on('end', () => {
                        try {
                            const statusCode = res.statusCode || 500;

                            // Success
                            if (statusCode >= 200 && statusCode < 300) {
                                const result = data ? JSON.parse(data) : {};
                                resolve(result as T);
                                return;
                            }

                            // Handle 401 Unauthorized - trigger callback for token refresh
                            if (statusCode === 401 && this.onUnauthorized) {
                                this.onUnauthorized().catch(console.error);
                            }

                            // Error response
                            const error = data ? JSON.parse(data) : { error: 'Unknown error' };
                            reject(new ApiError(error.error || 'Request failed', statusCode, error));
                        } catch (parseError) {
                            reject(new ApiError('Failed to parse response', res.statusCode || 500));
                        }
                    });
                }
            );

            req.on('error', (error) => {
                this.isOnline = false;
                reject(new ApiError(`Network error: ${error.message}`, 0, error));
            });

            req.on('timeout', () => {
                req.destroy();
                reject(new ApiError('Request timeout', 0));
            });

            if (bodyString) {
                req.write(bodyString);
            }

            req.end();
        });
    }

    /**
     * Normalize path to ensure it starts with `/`
     * 
     * Enforces the URL contract:
     * - Path MUST start with `/`
     * - Logs warning for invalid paths (helps catch misuse during development)
     * 
     * @param path - The API path to normalize
     * @returns Path guaranteed to start with `/`
     */
    private normalizePath(path: string): string {
        if (!path.startsWith('/')) {
            console.warn(
                `[ApiService] Path "${path}" does not start with '/'. ` +
                `This violates the API contract. Auto-correcting to "/${path}".`
            );
            return '/' + path;
        }
        return path;
    }

    /**
     * Get current online status
     */
    getOnlineStatus(): boolean {
        return this.isOnline;
    }
}

/**
 * API error class
 */
export class ApiError extends Error {
    constructor(
        message: string,
        public readonly statusCode: number,
        public readonly details?: any
    ) {
        super(message);
        this.name = 'ApiError';
    }

    isNetworkError(): boolean {
        return this.statusCode === 0;
    }

    isNotFound(): boolean {
        return this.statusCode === 404;
    }

    isUnauthorized(): boolean {
        return this.statusCode === 401;
    }
}

interface RequestOptions {
    headers?: Record<string, string>;
    timeout?: number;
    userId?: string; // TODO: Remove when Azure AD integrated
}
