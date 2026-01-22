import CryptoJS from 'crypto-js';

/**
 * Derives a deterministic encryption key from a password and a salt.
 * In a real ZK system, the salt would be unique per user.
 * For this MVP, we can use the user's ID or email as a salt source.
 */
export const deriveKey = (password: string, salt: string): string => {
  return CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: 5000, // Increased iterations for better security
  }).toString();
};

/**
 * Encrypts a string using AES.
 */
export const encryptData = (plainText: string, key: string): string => {
  return CryptoJS.AES.encrypt(plainText, key).toString();
};

/**
 * Decrypts an AES encrypted string.
 */
export const decryptData = (cipherText: string, key: string): string => {
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, key);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedData) return '';
    return decryptedData;
  } catch (error) {
    console.error('Decryption failed:', error);
    return '';
  }
};
