export const createId = () => globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 24);
