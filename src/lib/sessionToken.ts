const TTL_MS = 3 * 60 * 1000;

const generateToken = () => {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

class SessionTokenStore {
  private token: string | null = null;
  private expiresAt = 0;

  getToken() {
    const now = Date.now();
    if (!this.token || now >= this.expiresAt) {
      this.token = generateToken();
      this.expiresAt = now + TTL_MS;
    }
    return this.token;
  }

  reset() {
    this.token = null;
    this.expiresAt = 0;
  }
}

export const placesSessionToken = new SessionTokenStore();
