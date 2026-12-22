export const OTP_LENGTH = 6;
export const OTP_RESEND_COOLDOWN_SECONDS = 30;
export const OTP_REGEX = /^\d{6}$/;

/**
 * Strips non-numeric characters and limits the value to 6 digits for OTP entry.
 */
export function sanitizeOtpInput(raw: string): string {
  return raw.replace(/\D+/g, "").slice(0, OTP_LENGTH);
}

/**
 * Checks whether a string is a valid 6-digit numeric OTP code.
 */
export function isValidOtp(value: string): boolean {
  return OTP_REGEX.test(value.trim());
}
