/** Reduces 98765 43210, 098765 43210 and +91 98765 43210 to the ten-digit number. */
export function toTenDigits(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function isIndianMobile(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits);
}

/** Drops characters that cannot be part of a phone number while someone types. */
export function cleanPhoneInput(input: string): string {
  return input.replace(/[^\d+ -]/g, "");
}
