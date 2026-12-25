/** Shows a 6-digit code as "123 456" for readability. */
export const formatOTPInput = (value: string) =>
  value.replace(/(\d{3})(\d{1,3})/, "$1 $2");
/** The OTP backend expects a numeric user id; anything else is a stale/broken value. */
export const readRegistrationUserId = (): string | null => {
  try {
    const raw = (localStorage.getItem("userId") ?? "").trim();
    return /^[1-9]\d*$/.test(raw) ? raw : null;
  } catch {
    return null;
  }
};
