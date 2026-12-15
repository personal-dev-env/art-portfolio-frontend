export type AdminSession = { token: string; expiresAt: number };
export const adminSessionKey = (api: string) => `saman-studio-session:${api}`;

export function readAdminSession(api: string): AdminSession | null {
  try {
    const value = localStorage.getItem(adminSessionKey(api));
    if (!value) return null;
    const session = JSON.parse(value);
    if (typeof session?.token === 'string' && session.token.length > 0 && typeof session.expiresAt === 'number' && Number.isFinite(session.expiresAt) && session.expiresAt > Date.now()) {
      return { token: session.token, expiresAt: session.expiresAt };
    }
    localStorage.removeItem(adminSessionKey(api));
  } catch { /* An unavailable storage provider should not prevent signing in. */ }
  return null;
}

export function saveAdminSession(api: string, session: AdminSession | null) {
  try {
    if (session) localStorage.setItem(adminSessionKey(api), JSON.stringify(session));
    else localStorage.removeItem(adminSessionKey(api));
  } catch { /* Continue with the in-memory session if storage is unavailable. */ }
}
