// Override with EXPO_PUBLIC_API_URL in a .env file (see .env.example).
const rawUrl = process.env.EXPO_PUBLIC_API_URL ?? 'https://queuex-backend-9j2a.onrender.com';

export const API_BASE = `${rawUrl.replace(/\/$/, '')}/api`;

/** Files travel as base64 inside JSON, so keep them well below the server's 50 MB body limit. */
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
