const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";

/** Random whole number from 0 to max - 1, from the browser's secure source. */
function secureRandomInt(max: number): number {
  // Drop values from the uneven tail, so every result is equally likely.
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

const pick = (characters: string) =>
  characters[secureRandomInt(characters.length)];

/** 12-character password with at least one letter of each case, one digit and one special character. */
export function generatePassword(
  specialCharacters = "!@#$%^&*()_+",
  length = 12,
): string {
  const sets = [UPPERCASE, LOWERCASE, DIGITS, specialCharacters];
  const all = sets.join("");
  const characters = sets.map(pick);
  while (characters.length < length) characters.push(pick(all));

  for (let i = characters.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [characters[i], characters[j]] = [characters[j], characters[i]];
  }
  return characters.join("");
}
