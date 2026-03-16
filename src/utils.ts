/**
 * Sanitize a string for use as a filename.
 */
export function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 200)
}

/**
 * Check if a string looks like a URL (starts with http(s) or has a dot in the first segment).
 */
export function isUrl(input: string): boolean {
  return /^https?:\/\//.test(input.trim())
}

/**
 * Encode a filename for Content-Disposition header (RFC 5987).
 */
export function encodeContentDisposition(filename: string): string {
  const sanitized = sanitizeFilename(filename)
  const encoded = encodeURIComponent(sanitized).replace(/['()]/g, escape)
  return `attachment; filename="${sanitized}"; filename*=UTF-8''${encoded}`
}
