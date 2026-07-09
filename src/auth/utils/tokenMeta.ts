/**
 * Decode JWT expiry (seconds) when payload is a standard JWT. Returns null if not a JWT.
 */
export function readJwtExpirySeconds(token: string): number | null {
  const parts = token.split('.');
  if (parts.length < 2) {
    return null;
  }
  try {
    const payload = JSON.parse(atob(parts[1])) as { exp?: number };
    return typeof payload.exp === 'number' ? payload.exp : null;
  } catch {
    return null;
  }
}

export function isAccessTokenExpiringSoon(
  token: string,
  skewSeconds = 60,
): boolean {
  const exp = readJwtExpirySeconds(token);
  if (!exp) {
    return false;
  }
  const now = Math.floor(Date.now() / 1000);
  return exp - now <= skewSeconds;
}
