/**
 * Shareable list links have exactly one shape: `/list/<CODE>`.
 */

const CODE_PATTERN = /^[A-Z0-9]{3,20}$/;
const LIST_PREFIX = 'list';

export const normalizeListCode = (raw: string) =>
  (raw || '').replace(/\s+/g, '').toUpperCase().trim();

export const isValidListCode = (raw: string) => CODE_PATTERN.test(normalizeListCode(raw));

export const listPath = (code: string) =>
  `/${LIST_PREFIX}/${encodeURIComponent(normalizeListCode(code))}`;

export const listUrl = (code: string) =>
  typeof window === 'undefined'
    ? listPath(code)
    : `${window.location.origin}${listPath(code)}`;

/** List code encoded in the current URL, if any (`/list/111111`). */
export function readListCodeFromLocation(
  location: Pick<Location, 'pathname'> = window.location,
): string | null {
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length !== 2 || segments[0].toLowerCase() !== LIST_PREFIX) return null;

  let code = segments[1];
  try {
    code = decodeURIComponent(code);
  } catch {
    // keep the raw segment
  }

  return isValidListCode(code) ? normalizeListCode(code) : null;
}

/** Change the address bar without a page reload. */
export function setUrlPath(path: string, replace = true) {
  if (typeof window === 'undefined') return;

  const current = `${window.location.pathname}${window.location.search}`;
  if (current === path) return;

  if (replace) window.history.replaceState({}, '', path);
  else window.history.pushState({}, '', path);
}
