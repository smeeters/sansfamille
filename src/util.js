// Petits utilitaires purs, partagés par la sandbox (plugin.js) et les tests.

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const r3 = (v) => Math.round((v ?? 1) * 1000) / 1000;
export const clip = (t, n = 48) => { const x = String(t ?? ''); return x.length > n ? x.slice(0, n) + '…' : x; };

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** Uint8Array -> base64 (la sandbox n'a ni btoa ni Buffer). */
export function toBase64(bytes) {
  let out = '', i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + B64[(n >> 6) & 63] + B64[n & 63];
  }
  if (i < bytes.length) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=') + '=';
  }
  return out;
}
