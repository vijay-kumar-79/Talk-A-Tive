import sodium from 'libsodium-wrappers';

let sodiumReady = false;

export const initSodium = async () => {
  if (!sodiumReady) {
    await sodium.ready;
    sodiumReady = true;
  }
};

export const generateKeyPair = () => {
  const keyPair = sodium.crypto_box_keypair();
  return {
    publicKey: sodium.to_base64(keyPair.publicKey),
    privateKey: sodium.to_base64(keyPair.privateKey)
  };
};

const deriveSharedSecret = (privateKey, publicKey) => {
  return sodium.crypto_box_beforenm(
    sodium.from_base64(publicKey),
    sodium.from_base64(privateKey)
  );
};

export const encryptPrivateKey = (privateKey, password) => {
  const salt = sodium.randombytes_buf(sodium.crypto_pwhash_SALTBYTES);
  const key = sodium.crypto_pwhash(
    sodium.crypto_secretbox_KEYBYTES,
    password,
    salt,
    sodium.crypto_pwhash_OPSLIMIT_MODERATE,
    sodium.crypto_pwhash_MEMLIMIT_MODERATE
  );
  const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
  const encrypted = sodium.crypto_secretbox_easy(
    sodium.from_base64(privateKey),
    nonce,
    key
  );
  return {
    encryptedKey: sodium.to_base64(encrypted),
    nonce: sodium.to_base64(nonce),
    salt: sodium.to_base64(salt)
  };
};

export const decryptPrivateKey = (encryptedKeyData, password) => {
  const { encryptedKey, nonce, salt } = encryptedKeyData;
  const key = sodium.crypto_pwhash(
    sodium.crypto_secretbox_KEYBYTES,
    password,
    sodium.from_base64(salt),
    sodium.crypto_pwhash_OPSLIMIT_MODERATE,
    sodium.crypto_pwhash_MEMLIMIT_MODERATE
  );
  const decrypted = sodium.crypto_secretbox_open_easy(
    sodium.from_base64(encryptedKey),
    sodium.from_base64(nonce),
    key
  );
  return sodium.to_base64(decrypted);
};

export const encryptMessage = (plaintext, senderPrivateKey, recipientPublicKey) => {
  const sharedSecret = deriveSharedSecret(senderPrivateKey, recipientPublicKey);
  const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES);
  const plaintextBytes = typeof plaintext === 'string' ? sodium.from_string(plaintext) : plaintext;
  const ciphertext = sodium.crypto_box_easy_afternm(plaintextBytes, nonce, sharedSecret);
  return {
    ciphertext: sodium.to_base64(ciphertext),
    nonce: sodium.to_base64(nonce)
  };
};

export const decryptMessage = (ciphertext, nonce, recipientPrivateKey, senderPublicKey) => {
  const sharedSecret = deriveSharedSecret(recipientPrivateKey, senderPublicKey);
  const decrypted = sodium.crypto_box_open_easy_afternm(
    sodium.from_base64(ciphertext),
    sodium.from_base64(nonce),
    sharedSecret
  );
  return sodium.to_string(decrypted);
};

export const generateGroupKey = () => {
  return sodium.to_base64(sodium.randombytes_buf(32));
};

export const encryptGroupKey = (groupKey, userPublicKey) => {
  const ephemeralKeyPair = sodium.crypto_box_keypair();
  const sharedSecret = sodium.crypto_box_beforenm(
    sodium.from_base64(userPublicKey),
    ephemeralKeyPair.privateKey
  );
  const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES);
  const encrypted = sodium.crypto_box_easy(
    sodium.from_base64(groupKey),
    nonce,
    sharedSecret
  );
  return {
    encryptedKey: sodium.to_base64(encrypted),
    nonce: sodium.to_base64(nonce),
    ephemeralPublicKey: sodium.to_base64(ephemeralKeyPair.publicKey)
  };
};

export const decryptGroupKey = (encryptedKeyData, userPrivateKey) => {
  const { encryptedKey, nonce, ephemeralPublicKey } = encryptedKeyData;
  const sharedSecret = sodium.crypto_box_beforenm(
    sodium.from_base64(ephemeralPublicKey),
    sodium.from_base64(userPrivateKey)
  );
  const decrypted = sodium.crypto_box_open_easy(
    sodium.from_base64(encryptedKey),
    sodium.from_base64(nonce),
    sharedSecret
  );
  return sodium.to_base64(decrypted);
};