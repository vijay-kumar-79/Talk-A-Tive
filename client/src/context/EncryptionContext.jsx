import React, { createContext, useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import {
  initSodium,
  generateKeyPair,
  encryptPrivateKey,
  decryptPrivateKey,
  encryptMessage as cryptoEncrypt,
  decryptMessage as cryptoDecrypt,
} from "../utils/crypto";
import { uploadKeysRoute, getPrivateKeyRoute, allUsersRoute } from "../utils/APIRoutes";

const EncryptionContext = createContext(null);

const EncryptionProvider = ({ children }) => {
  const [keys, setKeys] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sodiumReady, setSodiumReady] = useState(false);
  const publicKeyCache = useRef({});

  useEffect(() => {
    initSodium().then(() => setSodiumReady(true));
  }, []);

  const generateAndUploadKeys = useCallback(async (password) => {
    if (!sodiumReady) throw new Error("Crypto not initialized");
    const { publicKey, privateKey } = generateKeyPair();
    const encryptedKeyData = encryptPrivateKey(privateKey, password);

    const user = JSON.parse(localStorage.getItem("chat-app-user"));
    await axios.post(uploadKeysRoute, {
      userId: user._id,
      publicKey,
      encryptedPrivateKey: encryptedKeyData,
    });

    const storedKeys = { publicKey, privateKey };
    localStorage.setItem("encryption-keys", JSON.stringify(storedKeys));
    setKeys(storedKeys);
    return storedKeys;
  }, [sodiumReady]);

  const fetchAndDecryptPrivateKey = useCallback(async (password) => {
    if (!sodiumReady) throw new Error("Crypto not initialized");
    const user = JSON.parse(localStorage.getItem("chat-app-user"));
    const { data } = await axios.get(`${getPrivateKeyRoute}/${user._id}`);
    const privateKey = decryptPrivateKey(data.encryptedPrivateKey, password);

    const storedKeys = { publicKey: data.publicKey, privateKey };
    localStorage.setItem("encryption-keys", JSON.stringify(storedKeys));
    setKeys(storedKeys);
    return storedKeys;
  }, [sodiumReady]);

  const getPublicKey = useCallback(async (userId) => {
    if (publicKeyCache.current[userId]) return publicKeyCache.current[userId];
    const { data } = await axios.get(`${allUsersRoute}`);
    const user = data.find((u) => u._id === userId);
    if (user?.publicKey) {
      publicKeyCache.current[userId] = user.publicKey;
      return user.publicKey;
    }
    throw new Error("Public key not found for user");
  }, []);

  const encryptMsg = useCallback((plaintext, recipientPublicKey) => {
    if (!keys?.privateKey) throw new Error("Private key not loaded");
    return cryptoEncrypt(plaintext, keys.privateKey, recipientPublicKey);
  }, [keys]);

  const decryptMsg = useCallback((ciphertext, nonce, senderPublicKey) => {
    if (!keys?.privateKey) throw new Error("Private key not loaded");
    return cryptoDecrypt(ciphertext, nonce, keys.privateKey, senderPublicKey);
  }, [keys]);

  useEffect(() => {
    if (!sodiumReady) return;
    const stored = localStorage.getItem("encryption-keys");
    if (stored) {
      setKeys(JSON.parse(stored));
    }
    setLoading(false);
  }, [sodiumReady]);

  return (
    <EncryptionContext.Provider
      value={{
        keys,
        loading,
        generateAndUploadKeys,
        fetchAndDecryptPrivateKey,
        getPublicKey,
        encryptMsg,
        decryptMsg,
      }}
    >
      {children}
    </EncryptionContext.Provider>
  );
};

const useEncryption = () => {
  const context = React.useContext(EncryptionContext);
  if (!context) throw new Error("useEncryption must be used within EncryptionProvider");
  return context;
};

export { EncryptionProvider, useEncryption };
export default EncryptionContext;
