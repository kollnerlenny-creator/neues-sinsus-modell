export const PASTEL_MINT = '#7BE0B8';
export const PASTEL_SKY = '#93C0FC';
export const PASTEL_AQUA = '#7CE2F2';
export const PASTEL_AMBER = '#F8D07A';
export const PASTEL_LAVENDER = '#C4B0FC';
export const PASTEL_ROSE = '#F99CA8';

const LEGACY_TO_PASTEL_MAP: Record<string, string> = {
  '#10b981': PASTEL_MINT,
  '#059669': '#4CC99A',
  '#34d399': PASTEL_MINT,
  '#3b82f6': PASTEL_SKY,
  '#2563eb': '#5E98F2',
  '#0284c7': '#8AD4FA',
  '#06b6d4': PASTEL_AQUA,
  '#0891b2': '#43C6DC',
  '#f59e0b': PASTEL_AMBER,
  '#d97706': '#F4BE7C',
  '#8b5cf6': PASTEL_LAVENDER,
  '#7c3aed': PASTEL_LAVENDER,
  '#a78bfa': PASTEL_LAVENDER,
  '#ef4444': PASTEL_ROSE,
  '#dc2626': '#E36C7D',
  '#f87171': PASTEL_ROSE,
  '#f97316': '#FBB288',
};

/**
 * Normalizes any legacy saturated palette color onto the cohesive pastel palette
 * used across all UI cards, bars, and controls.
 */
export function toPastelHex(hex: string): string {
  const normalized = hex.trim().toLowerCase();
  return LEGACY_TO_PASTEL_MAP[normalized] ?? hex;
}

const PASTEL_TO_VIVID_3D_MAP: Record<string, string> = {
  '#7be0b8': '#10b981',
  '#4cc99a': '#059669',
  '#8ee8b8': '#22c55e',
  '#93c0fc': '#3b82f6',
  '#5e98f2': '#2563eb',
  '#8ad4fa': '#0284c7',
  '#7ce2f2': '#06b6d4',
  '#43c6dc': '#0891b2',
  '#f8d07a': '#f59e0b',
  '#f4be7c': '#d97706',
  '#c4b0fc': '#8b5cf6',
  '#f99ca8': '#f43f5e',
  '#e36c7d': '#e11d48',
  '#fbb288': '#f97316',
};

const VIVID_EMISSIVE_3D_MAP: Record<string, string> = {
  '#7be0b8': '#065f46',
  '#4cc99a': '#065f46',
  '#10b981': '#065f46',
  '#059669': '#065f46',
  '#93c0fc': '#1e3a8a',
  '#5e98f2': '#1e3a8a',
  '#3b82f6': '#1e3a8a',
  '#7ce2f2': '#164e63',
  '#43c6dc': '#164e63',
  '#06b6d4': '#164e63',
  '#f8d07a': '#78350f',
  '#f4be7c': '#78350f',
  '#f59e0b': '#78350f',
  '#c4b0fc': '#4c1d95',
  '#8b5cf6': '#4c1d95',
  '#f99ca8': '#881337',
  '#e36c7d': '#881337',
  '#f43f5e': '#881337',
  '#ef4444': '#881337',
};

/**
 * Maps pastel UI colors back to the vivid saturated tones used inside the 3D WebGL scene.
 */
export function toVivid3DHex(hex: string): string {
  const normalized = hex.trim().toLowerCase();
  return PASTEL_TO_VIVID_3D_MAP[normalized] ?? hex;
}

export function toVivid3DEmissiveHex(hex: string): string {
  const normalized = hex.trim().toLowerCase();
  return VIVID_EMISSIVE_3D_MAP[normalized] ?? hex;
}

/**
 * Converts a 3- or 6-digit hex color to an rgba() string with clamped alpha.
 */
export function hexToRgba(hex: string, alpha: number): string {
  const safeHex = toPastelHex(hex).replace('#', '').trim();
  const full =
    safeHex.length === 3
      ? safeHex
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : safeHex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(255, 255, 255, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
