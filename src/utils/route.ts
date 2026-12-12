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

/**
 * Which screen a history entry belongs to.
 *
 * The login gate and the list itself live at the same URL (`/list/<CODE>`),
 * so the path alone cannot tell Back/Forward which screen to show. The
 * screen is stored in `history.state` instead.
 */
export type HistoryScreen = 'login' | 'list';

export interface AppHistoryState {
  screen: HistoryScreen;
}

export function readHistoryScreen(
  state: unknown = typeof window === 'undefined' ? null : window.history.state,
): HistoryScreen | null {
  const screen = (state as AppHistoryState | null)?.screen;
  return screen === 'login' || screen === 'list' ? screen : null;
}

/**
 * Change the address bar without a page reload.
 *
 * Pass `replace = false` for real navigations (login, logout) so the browser
 * Back button has an entry to return to; use replace only to stamp the
 * current entry (initial load, canonicalizing).
 */
export function setUrlPath(path: string, replace = true, screen?: HistoryScreen) {
  if (typeof window === 'undefined') return;

  const current = `${window.location.pathname}${window.location.search}`;
  if (current === path && (screen === undefined || readHistoryScreen() === screen)) return;

  const state: AppHistoryState | Record<string, never> = screen ? { screen } : {};

  if (replace) window.history.replaceState(state, '', path);
  else window.history.pushState(state, '', path);
}

/** Stamp the current history entry with the screen it is showing. */
export function stampHistoryScreen(screen: HistoryScreen) {
  if (typeof window === 'undefined') return;

  setUrlPath(
    `${window.location.pathname}${window.location.search}`,
    true,
    screen,
  );
}
