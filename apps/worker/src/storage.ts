import { isAbsolute, resolve, sep } from 'node:path';

/**
 * Resolves a database storage key inside `UPLOAD_DIR`. Mirrors the API rule:
 * absolute paths and `..` segments can never escape the upload root.
 */
export function resolveUploadPath(baseDir: string, key: string): string {
  if (!key || key.includes('\0')) {
    throw new Error('Invalid storage key');
  }
  const normalized = key.replace(/\\/g, '/');
  if (isAbsolute(normalized) || normalized.startsWith('/')) {
    throw new Error('Absolute storage keys are not allowed');
  }
  if (normalized.split('/').includes('..')) {
    throw new Error('Path traversal is not allowed');
  }
  const resolvedBase = resolve(baseDir);
  const resolved = resolve(resolvedBase, normalized);
  const prefix = resolvedBase.endsWith(sep) ? resolvedBase : `${resolvedBase}${sep}`;
  if (resolved !== resolvedBase && !resolved.toLowerCase().startsWith(prefix.toLowerCase())) {
    throw new Error('Storage key escapes the upload root');
  }
  return resolved;
}
