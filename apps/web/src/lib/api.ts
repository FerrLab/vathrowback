/**
 * Base URL of the Laravel API (apps/api), without a trailing slash.
 *
 * Set VITE_API_URL in apps/web/.env.local to point the app somewhere else,
 * for example a Herd site (http://vathrowback.test/api) or a deployed API.
 * Without it, the app talks to `php artisan serve` on port 8000.
 */
export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8000/api").replace(/\/+$/, "");

/** Builds a full API URL from a path such as `throwback/${cid}`. */
export const apiUrl = (path: string): string => `${API_URL}/${path.replace(/^\/+/, "")}`;
