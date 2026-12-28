import { API_URL } from '../api.js';

export function imgUrl(src) {
  if (!src || typeof src !== 'string') return '';
  const s = src.trim();
  if (!s) return '';
  return s.startsWith('http') || s.startsWith('data:') || s.startsWith('blob:') ? s : `${API_URL}${s}`;
}

export function hideBroken(e) {
  e.currentTarget.onerror = null;
  e.currentTarget.style.display = 'none';
}
