import { projectId, publicAnonKey } from './supabase/info';
import { ThemeId } from './theme';

export const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-8ad449ec`;

export interface ListInfo {
  code: string;
  name: string;
  description?: string;
  ownerEmail: string;
  theme?: ThemeId;
  createdAt?: string;
}

export const formatListCode = (code: string) => {
  const normalized = (code || '').replace(/\s+/g, '').toUpperCase();
  return /^\d{6}$/.test(normalized)
    ? `${normalized.slice(0, 3)} ${normalized.slice(3)}`
    : normalized;
};

interface ApiFetchOptions {
  method?: string;
  email?: string;
  listCode?: string;
  body?: unknown;
}

export function apiFetch(path: string, options: ApiFetchOptions = {}) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${publicAnonKey}`,
  };

  if (options.email) headers['X-User-Email'] = options.email;
  if (options.listCode) headers['X-List-Code'] = options.listCode;

  let body: string | undefined;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  return fetch(`${API_BASE}${path}`, {
    method: options.method || 'GET',
    headers,
    body,
  });
}
