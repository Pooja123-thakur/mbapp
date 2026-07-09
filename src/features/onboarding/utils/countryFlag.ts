export function normalizeAlpha2Code(alpha2: string): string {
  return alpha2.trim().toUpperCase();
}

export function getFlagEmojiFromAlpha2(alpha2: string): string {
  const normalized = normalizeAlpha2Code(alpha2);

  if (!/^[A-Z]{2}$/.test(normalized)) {
    return '🌐';
  }

  const codePoints = Array.from(normalized).map(
    (char) => 127397 + char.charCodeAt(0),
  );
  return String.fromCodePoint(...codePoints);
}
