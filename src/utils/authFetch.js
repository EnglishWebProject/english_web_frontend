export const AUTH_SESSION_EXPIRED_EVENT = 'auth-session-expired';

export async function authenticatedFetch(input, options = {}) {
  const authorization = new Headers(options.headers).get('Authorization') || '';
  const token = /^Bearer\s+(.+)$/i.exec(authorization)?.[1];
  const response = await fetch(input, options);

  if (response.status === 401 && token) {
    window.dispatchEvent(new CustomEvent(AUTH_SESSION_EXPIRED_EVENT, {
      detail: { token },
    }));
  }

  return response;
}
