// End-to-End Encryption (E2EE) Utilities using the Web Crypto API
// Native browser support with no external dependencies

export const e2ee = {
  // 1. Generate a new ECDH Key Pair for the user
  generateKeyPair: async (): Promise<{ publicKey: string; privateKey: any }> => {
    const keyPair = await window.crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      true, 
      ['deriveKey', 'deriveBits']
    );

    const exportedPubKey = await window.crypto.subtle.exportKey('jwk', keyPair.publicKey);
    const exportedPrivKey = await window.crypto.subtle.exportKey('jwk', keyPair.privateKey);

    return {
      publicKey: JSON.stringify(exportedPubKey),
      privateKey: exportedPrivKey,
    };
  },

  // 2. Import Public Key from string (JWK serialized)
  importPublicKey: async (jwkStr: string): Promise<CryptoKey> => {
    const jwk = JSON.parse(jwkStr);
    return window.crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      []
    );
  },

  // 3. Import Private Key from JWK object
  importPrivateKey: async (jwk: any): Promise<CryptoKey> => {
    return window.crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      ['deriveKey', 'deriveBits']
    );
  },

  // 4. Derive Shared AES-GCM Key
  deriveKey: async (myPrivKey: CryptoKey, theirPubKey: CryptoKey): Promise<CryptoKey> => {
    return window.crypto.subtle.deriveKey(
      { name: 'ECDH', public: theirPubKey },
      myPrivKey,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  },

  // 5. Encrypt with IV
  encrypt: async (text: string, aesKey: CryptoKey): Promise<{ encrypted: string; iv: string }> => {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(text);

    const encryptedContent = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      encoded
    );

    return {
      encrypted: btoa(String.fromCharCode(...new Uint8Array(encryptedContent))),
      iv: btoa(String.fromCharCode(...iv)),
    };
  },

  // 6. Decrypt with IV
  decrypt: async (encrypted: string, iv: string, aesKey: CryptoKey): Promise<string> => {
    try {
        const encryptedBuf = Uint8Array.from(atob(encrypted), c => c.charCodeAt(0));
        const ivBuf = Uint8Array.from(atob(iv), c => c.charCodeAt(0));
    
        const decryptedContent = await window.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: ivBuf },
          aesKey,
          encryptedBuf
        );
    
        return new TextDecoder().decode(decryptedContent);
    } catch (err) {
        console.error('Decryption failed. Secure signal locked or corrupted.', err);
        return '[ ENCRYPTED MESSAGE ]';
    }
  }
};
