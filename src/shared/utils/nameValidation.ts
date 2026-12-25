// First / Middle / Last name: letters only (any language), spaces . ' - allowed;
// no digits or other symbols.
// (RegExp constructor: the `u` flag literal needs an ES2018 TS target)
export const NAME_PATTERN = new RegExp("^[\\p{L}][\\p{L}\\p{M}\\s.'-]*$", "u");

export const MAX_TEXT_FIELD_LENGTH = 255;

export const nameError = (label: string, value: any): string | undefined => {
  const v = value === null || value === undefined ? "" : String(value).trim();
  if (v.length > MAX_TEXT_FIELD_LENGTH) {
    return `${label} cannot exceed ${MAX_TEXT_FIELD_LENGTH} characters.`;
  }
  if (!v || NAME_PATTERN.test(v)) return undefined;
  return /\d/.test(v)
    ? `${label} cannot contain numbers.`
    : `${label} can contain letters only.`;
};
