/**
 * Generate a unique ID without requiring crypto.getRandomValues().
 * React Native's JS engine doesn't support the Web Crypto API,
 * so we use a timestamp + random suffix approach instead of uuid v4.
 */
export function generateId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 10);
    const extra = Math.random().toString(36).substring(2, 6);
    return `${timestamp}-${random}-${extra}`;
}
