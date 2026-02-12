const crypto = require('crypto');

class CacheService {
    constructor(ttl = 3600) { // Default 1 hour TTL
        this.cache = new Map();
        this.ttl = ttl * 1000;
    }

    /**
     * Generate a deterministic cache key from request data
     */
    generateKey(endpoint, data) {
        const raw = `${endpoint}:${JSON.stringify(data)}`;
        return crypto.createHash('md5').update(raw).digest('hex');
    }

    set(key, value) {
        const expiry = Date.now() + this.ttl;
        this.cache.set(key, { value, expiry });
    }

    get(key) {
        const cached = this.cache.get(key);
        if (!cached) return null;

        if (Date.now() > cached.expiry) {
            this.cache.delete(key);
            return null;
        }

        return cached.value;
    }

    clear() {
        this.cache.clear();
    }
}

module.exports = new CacheService();
