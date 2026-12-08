// In-memory TTL cache with automatic prefix invalidation for rarely changing data
// (site_settings, active services, active products, active portfolio, sitemap)

const DEFAULT_TTL_MS = 5 * 60 * 1000;

class MemoryCache {
  constructor() {
    this.store = new Map();
    this.inFlight = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value, ttlMs = DEFAULT_TTL_MS) {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs
    });
    return value;
  }

  async getOrSet(key, loader, ttlMs = DEFAULT_TTL_MS) {
    const cached = this.get(key);
    if (cached !== undefined) {
      return { value: cached, hit: true };
    }

    // Coalesce concurrent cache misses for the same key
    if (this.inFlight.has(key)) {
      const value = await this.inFlight.get(key);
      return { value, hit: true };
    }

    const promise = Promise.resolve()
      .then(loader)
      .then((value) => {
        this.set(key, value, ttlMs);
        return value;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, promise);
    const value = await promise;
    return { value, hit: false };
  }

  invalidatePrefix(prefix) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  invalidatePrefixes(prefixes = []) {
    for (const prefix of prefixes) {
      this.invalidatePrefix(prefix);
    }
  }

  clear() {
    this.store.clear();
  }

  stats() {
    return {
      size: this.store.size,
      keys: Array.from(this.store.keys())
    };
  }
}

export const appCache = new MemoryCache();

export const CACHE_PREFIXES = {
  SITE: "site:",
  SETTINGS: "settings:",
  SERVICES: "services:",
  PRODUCTS: "products:",
  PORTFOLIO: "portfolio:",
  SITEMAP: "sitemap:"
};
