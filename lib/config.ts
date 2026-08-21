/**
 * Centralized environment configuration.
 *
 * All NEXT_PUBLIC_* variables are read and validated here.
 * The rest of the codebase must import from this module — never
 * read process.env directly outside of this file.
 *
 * IMPORTANT: Next.js inlines NEXT_PUBLIC_* values at build time via static
 * analysis. Dynamic access (process.env[varName]) is NOT inlined and produces
 * undefined in client bundles. Each variable MUST be accessed by its exact
 * literal name: process.env.NEXT_PUBLIC_API_URL, etc.
 *
 * Throws at module evaluation time if a required variable is absent,
 * so a missing config fails loudly during development and at build
 * time rather than producing silent runtime errors.
 */

/** Strip trailing slash(es) so callers never produce double-slash URLs. */
function normalizeUrl(raw: string): string {
  return raw.replace(/\/+$/, '');
}

/**
 * Validate a resolved env var value and throw a clear error if missing.
 * The key name is passed only for the error message — the value must already
 * have been read via a literal `process.env.NEXT_PUBLIC_*` expression.
 */
function validate(value: string | undefined, key: string): string {
  if (!value || value.trim() === '') {
    throw new Error(
      `[config] Required environment variable "${key}" is missing or empty.\n` +
        `Copy .env.example to .env.local and fill in the values.`
    );
  }
  return value.trim();
}

/**
 * REST API base URL (e.g. https://example.com/api)
 * All REST endpoints are appended to this value.
 */
export const API_URL: string = normalizeUrl(
  // Literal access required for Next.js build-time inlining.
  validate(process.env.NEXT_PUBLIC_API_URL, 'NEXT_PUBLIC_API_URL')
);

/**
 * WebSocket / Socket.IO base URL (e.g. https://example.com)
 * Socket.IO connects to the root host; do NOT append /api here.
 */
export const WS_URL: string = normalizeUrl(
  // Literal access required for Next.js build-time inlining.
  validate(process.env.NEXT_PUBLIC_WS_URL, 'NEXT_PUBLIC_WS_URL')
);

