const CITIZENSHIP_ALPHA2: Record<string, string> = {
  spain: 'ES',
  france: 'FR',
  italy: 'IT',
  india: 'IN',
  'united kingdom': 'GB',
  'great britain': 'GB',
};

export function resolveCitizenshipAlpha2(citizenship: string, fallback = 'ES') {
  const normalized = citizenship.trim().toLowerCase();
  return CITIZENSHIP_ALPHA2[normalized] ?? fallback;
}
