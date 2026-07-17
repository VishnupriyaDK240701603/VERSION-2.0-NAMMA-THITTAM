/**
 * Safe Type Casting Utilities
 *
 * Supabase (and other APIs) can return boolean columns as string
 * "true"/"false" values. TypeScript `as boolean` doesn't coerce at
 * runtime — the string passes through unchanged. When these values
 * reach React Native's native bridge, Android throws:
 *   java.lang.String cannot be cast to java.lang.Boolean
 *
 * These utilities ensure proper runtime coercion for all DB values
 * before they enter the React component tree.
 */

/**
 * Safe boolean coercion — handles string "true"/"false", numbers, null, undefined.
 * Always returns a proper JavaScript boolean.
 */
export function toBool(val: unknown, fallback: boolean = false): boolean {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") return val.toLowerCase() === "true";
  if (typeof val === "number") return val !== 0;
  return fallback;
}

/**
 * Safe number coercion — handles string numbers, null, undefined.
 * Returns null for non-numeric values unless a fallback is provided.
 */
export function toNum(val: unknown, fallback: number | null = null): number | null {
  if (typeof val === "number" && !isNaN(val)) return val;
  if (typeof val === "string") {
    const n = parseFloat(val);
    return isNaN(n) ? fallback : n;
  }
  return fallback;
}
