export function extractTokensFromAuthPayload(data: unknown): {
  accessToken: string;
  refreshToken?: string;
} | null {
  if (!data || typeof data !== 'object') {
    return null;
  }
  const o = data as Record<string, unknown>;
  const nested =
    o.data != null && typeof o.data === 'object'
      ? (o.data as Record<string, unknown>)
      : null;
  const layers = nested ? [o, nested] : [o];

  for (const layer of layers) {
    const access =
      layer.accessToken ?? layer.access_token ?? layer.token ?? layer.access;
    if (typeof access === 'string' && access.length > 0) {
      const refresh = layer.refreshToken ?? layer.refresh_token;
      return {
        accessToken: access,
        refreshToken: typeof refresh === 'string' ? refresh : undefined,
      };
    }
  }
  return null;
}

export function extractResetToken(data: unknown): string | null {
  if (!data || typeof data !== 'object') {
    return null;
  }
  const o = data as Record<string, unknown>;
  const nested =
    o.data != null && typeof o.data === 'object'
      ? (o.data as Record<string, unknown>)
      : null;
  for (const layer of nested ? [o, nested] : [o]) {
    const t = layer.resetToken ?? layer.reset_token;
    if (typeof t === 'string' && t.length > 0) {
      return t;
    }
  }
  return null;
}
