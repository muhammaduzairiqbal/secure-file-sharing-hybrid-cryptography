# Secure File Sharing Using Hybrid Cryptography
### AES-256-GCM + RSA-OAEP 2048 + SHA-256
**Advanced Information Security — Semester Project**
Muhammad Uzair Iqbal & Mudassir Hussain

A working secure file-sharing system. The sender locks a file so that **only the
intended receiver can open it**, and **any change to the file in transit is detected**.

- **AES-256-GCM** encrypts the file (fast, any size, fresh random key + IV every time)
- **RSA-OAEP 2048** locks the AES key with the receiver's public key
- **SHA-256** fingerprint proves the recovered file is byte-for-byte the original

Everything runs **locally in the browser** (WebCrypto API). No server, no upload,
works **fully offline**.

---

## What's in this package

| File | What it is |
|---|---|
| `Secure-File-Sharing.html` | The working project — double-click to open in Chrome/Edge/Firefox |
| `Secure-File-Sharing-Presentation.pptx` | Presentation slides (editable) |
| `Secure-File-Sharing-Presentation.pdf` | Same slides as PDF backup |
| `Speaker-Script-and-Viva-QA.pdf` / `.md` | 5–7 minute speaking script + teacher Q&A |
| `screenshots/` | Real screenshots of the app |
| `tests/` | Crypto test script + measured results (10/10 passed) |

> **Presenters:** Muhammad Uzair Iqbal & Mudassir Hussain.

---

## Exact demo steps (simple words)

1. Open **`Secure-File-Sharing.html`** by double-clicking it.
2. **Step 1 (Receiver):** Click **"Generate RSA-2048 Key Pair"**.
   - Public key = share with sender. Private key = keep secret, never share.
   - Both keys auto-fill into Steps 2 and 3.
3. **Step 2 (Sender):** Choose a file **or** type a secret message.
   Click **"Encrypt File"**. You get an encrypted package (`.vault.json`) —
   click **"Download Encrypted Package"** to save it. This package is what you "send".
4. **Step 3 (Receiver):** Click **"Decrypt & Verify Integrity"**.
   - Green **"INTEGRITY VERIFIED"** = SHA-256 fingerprint matches, file is untouched.
   - Click **"Download Recovered Original File"** to get the exact original back.
5. **Step 4 (Attack demo):** Click **"Tamper With the Package & Try to Decrypt"**.
   - Red **"ATTACK DETECTED — INTEGRITY FAILED"** = the change was caught, file rejected.

### One-click safety demo
Press **"▶ Run One-Click Full Demo"** at the top — it does all four steps
automatically (keys → encrypt → decrypt → verify → tamper fails).
Use this if anything goes wrong live, or to show the whole story in ~10 seconds.

### Two-person demo (sender + receiver on different devices)
1. Receiver generates keys and sends the **public key** text to the sender.
2. Sender pastes it in Step 2, encrypts, and sends back the **`.vault.json`** package
   (email/USB/WhatsApp — the channel does not need to be secure).
3. Receiver loads the package in Step 3 and decrypts with the **private key**.
   Only the receiver can open it.

---

## How it works

```
File ──► AES-256-GCM (random key + IV) ──► ciphertext
              │
              └─ AES key ──► RSA-OAEP encrypt with receiver PUBLIC key ──► wrapped key
Original file ──► SHA-256 ──► fingerprint stored in package

Package = { file name/type/size, IV, wrapped key, ciphertext, SHA-256 }

Receiver: private key unwraps AES key ──► AES-GCM decrypt ──► SHA-256 re-checked
```

This is the same hybrid idea used by HTTPS/TLS and PGP: symmetric encryption for
the data (speed), asymmetric cryptography for key protection (safe sharing),
hashing/authentication for integrity (tamper detection).

## Tests

`tests/crypto-test.mjs` runs the exact algorithms with Node WebCrypto:
text + 1 MiB binary round-trips byte-identical, SHA-256 verified, tampered
ciphertext rejected, wrong private key rejected, modified fingerprint detected,
fresh key+IV uniqueness. **Result: 10 passed, 0 failed** (see `tests/test-results.txt`).

## Limitations & future work
- Private key must be protected by the user; losing it means files cannot be recovered.
- No sender authentication yet — add RSA digital signatures (sign the SHA-256 hash).
- Manual key exchange — add user accounts / a public-key directory.
- Very large files are limited by browser memory — add chunked/streaming encryption.

## References
- NIST FIPS 197, *Advanced Encryption Standard (AES)*, 2001.
- NIST SP 800-38D, *Galois/Counter Mode (GCM)*, 2007.
- NIST FIPS 180-4, *Secure Hash Standard (SHS)* — SHA-256, 2015.
- RFC 8017, *PKCS #1: RSA Cryptography Specifications v2.2* (RSA-OAEP), 2016.
- W3C, *Web Cryptography API* — browser implementation used in this project.
