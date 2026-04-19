/** KSA mobile: national format must be 05 + 8 digits (10 total). */

const KSA_NATIONAL = /^05\d{8}$/;

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Returns E.164 e.g. +966512345678 or null if invalid. */
export function ksaNationalToE164(nationalDigits: string): string | null {
  const d = digitsOnly(nationalDigits);
  if (!KSA_NATIONAL.test(d)) return null;
  return `+966${d.slice(1)}`;
}

export function isValidKsaNational(digits: string): boolean {
  return KSA_NATIONAL.test(digitsOnly(digits));
}
