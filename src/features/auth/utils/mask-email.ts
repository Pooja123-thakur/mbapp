export function maskEmail(email: string) {
  const trimmed = email.trim();
  const [user, domain] = trimmed.split('@');
  if (!user || !domain) {
    return trimmed;
  }
  const visible = user.slice(0, Math.min(8, user.length));
  return `${visible}***@${domain}`;
}
