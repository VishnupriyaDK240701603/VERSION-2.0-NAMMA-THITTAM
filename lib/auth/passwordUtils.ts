/**
 * Password Utilities
 *
 * Hashing and verification using expo-crypto.
 * Uses SHA-256 with a random salt for each password.
 * Never stores plain-text passwords.
 */

import * as Crypto from "expo-crypto";

const SALT_LENGTH = 16;

/** Generate a random hex salt */
async function generateSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(SALT_LENGTH);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Hash a password with a salt using SHA-256 */
async function hashWithSalt(password: string, salt: string): Promise<string> {
  const salted = salt + password;
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    salted
  );
}

/**
 * Hash a password for storage.
 * Returns "salt:hash" string to store in the database.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await generateSalt();
  const hash = await hashWithSalt(password, salt);
  return `${salt}:${hash}`;
}

/**
 * Verify a plain-text password against a stored "salt:hash" string.
 */
export async function verifyPassword(
  plainPassword: string,
  storedHash: string
): Promise<boolean> {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const computedHash = await hashWithSalt(plainPassword, salt);
  return computedHash === hash;
}

/**
 * Evaluate password strength.
 * Returns "weak" | "medium" | "strong"
 */
export function getPasswordStrength(
  password: string
): "weak" | "medium" | "strong" {
  if (password.length < 6) return "weak";
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  if (score <= 2) return "weak";
  if (score <= 3) return "medium";
  return "strong";
}
