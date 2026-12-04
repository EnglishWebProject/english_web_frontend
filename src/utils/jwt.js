export function getJwtExpirationMs(token) {
  if (typeof token !== 'string') return null;

  const segments = token.split('.');
  if (segments.length !== 3 || !segments[1]) return null;

  try {
    // The API verifies the signature; the client only reads exp to schedule logout.
    const base64 = segments[1].replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const payload = JSON.parse(atob(paddedBase64));
    return Number.isFinite(payload.exp) ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}
