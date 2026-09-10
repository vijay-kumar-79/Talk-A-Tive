import { initSodium, generateKeyPair, encryptMessage, decryptMessage } from './crypto';

describe('Crypto Module', () => {
  beforeAll(async () => {
    await initSodium();
  });

  test('generateKeyPair returns valid keys', () => {
    const { publicKey, privateKey } = generateKeyPair();
    expect(publicKey).toBeDefined();
    expect(privateKey).toBeDefined();
    expect(typeof publicKey).toBe('string');
    expect(typeof privateKey).toBe('string');
  });

  test('encrypt and decrypt message', () => {
    const sender = generateKeyPair();
    const recipient = generateKeyPair();
    const { ciphertext, nonce } = encryptMessage('Hello, World!', sender.privateKey, recipient.publicKey);
    const decrypted = decryptMessage(ciphertext, nonce, recipient.privateKey, sender.publicKey);
    expect(decrypted).toBe('Hello, World!');
  });
});