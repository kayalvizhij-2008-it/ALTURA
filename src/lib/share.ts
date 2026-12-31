/* Shareable scenario links: encode a small scenario state into the URL. */

export type ShareState = {
  v: 1;
  budget: number;
  events: Record<string, boolean>;
  subs: Record<string, string>;
  costOverrides: Record<string, number>;
  austerity: boolean;
  lang?: string;
  scan?: Record<string, unknown>;
};

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): string {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeScenario(state: ShareState): string {
  return toBase64Url(JSON.stringify(state));
}

export function decodeScenario(value: string): ShareState | null {
  try {
    const parsed = JSON.parse(fromBase64Url(value)) as ShareState;
    if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) return null;
    if (typeof parsed.budget !== 'number' || !Number.isFinite(parsed.budget)) return null;
    return parsed;
  } catch {
    return null;
  }
}
