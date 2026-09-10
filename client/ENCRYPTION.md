# End-to-End Encryption

This application uses client-side end-to-end encryption for text messages.

## How It Works

1. **Key Generation**: Each user generates an X25519 key pair on registration
2. **Key Storage**: Public keys are stored on the server; private keys are encrypted with the user's password
3. **Message Encryption**: Messages are encrypted with XChaCha20-Poly1305 using a shared secret derived from sender's private key and recipient's public key
4. **Forward Secrecy**: Each message uses a random nonce, ensuring past messages remain secure even if keys are compromised

## Features

- Text message encryption
- Server-assisted key exchange
- Key recovery via password
- Key rotation
- Group chat encryption

## Technical Details

- **Algorithm**: X25519 for key exchange, XChaCha20-Poly1305 for encryption
- **Library**: libsodium.js
- **Key Storage**: localStorage with server backup (encrypted with user's password)

## Limitations

- Images are not encrypted (yet)
- No key verification (trust on first use)
- No multi-device sync

## Future Enhancements

- Image/file encryption
- Key verification (QR codes, safety numbers)
- Multi-device key sync
- Disappearing messages
