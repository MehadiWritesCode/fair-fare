const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

function toNumber(s: string): number | null {
  const t = s
    .trim()
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .replace(/,/g, "");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

// Accepts Bangla or English digits. Returns null for empty, zero or invalid input.
export function parseNumber(s: string): number | null {
  const n = toNumber(s);
  return n !== null && n > 0 ? n : null;
}

// Same, but zero is allowed.
export function parseNonNegative(s: string): number | null {
  const n = toNumber(s);
  return n !== null && n >= 0 ? n : null;
}

export const bn = (n: number, maxFraction = 0) =>
  n.toLocaleString("bn-BD", { maximumFractionDigits: maxFraction });
