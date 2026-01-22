import { deriveKey, encryptData, decryptData } from './crypto';

describe('Crypto Utilities', () => {
  const password = 'my-secret-password';
  const salt = 'user@example.com';
  const plainText = 'Hello, this is a secret message!';

  it('should derive the same key for the same password and salt', () => {
    const key1 = deriveKey(password, salt);
    const key2 = deriveKey(password, salt);
    expect(key1).toBe(key2);
  });

  it('should derive different keys for different passwords', () => {
    const key1 = deriveKey(password, salt);
    const key2 = deriveKey('different-password', salt);
    expect(key1).not.toBe(key2);
  });

  it('should encrypt and decrypt data correctly', () => {
    const key = deriveKey(password, salt);
    const cipherText = encryptData(plainText, key);
    expect(cipherText).not.toBe(plainText);

    const decrypted = decryptData(cipherText, key);
    expect(decrypted).toBe(plainText);
  });

  it('should fail to decrypt with the wrong key', () => {
    const key = deriveKey(password, salt);
    const wrongKey = deriveKey('wrong-password', salt);
    const cipherText = encryptData(plainText, key);

    const decrypted = decryptData(cipherText, wrongKey);
    expect(decrypted).not.toBe(plainText);
  });
});
