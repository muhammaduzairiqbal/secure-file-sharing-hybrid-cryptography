# Secure File Sharing Using Hybrid Cryptography
## Speaker Script (5–7 minutes) + Viva Questions & Answers

**Presenters:** Muhammad Uzair Iqbal & Mudassir Hussain
**Subject:** Advanced Information Security

> How to use: Muhammad Uzair Iqbal speaks Part 1, Mudassir Hussain speaks Part 2, Muhammad Uzair Iqbal does the live demo,
> Mudassir Hussain closes. Speak slowly. Short sentences are fine. If you forget a line,
> look at the slide heading and say the main point in your own words.

---

## PART 1 — MUHAMMAD UZAIR IQBAL (about 2.5 minutes)

**[Slide 1 — Title]**
"Assalam-o-Alaikum. Our project is **Secure File Sharing Using Hybrid Cryptography**.
We used three algorithms from our course: **AES, RSA, and SHA-256**.
I am Muhammad Uzair Iqbal, and this is my partner, Mudassir Hussain."

**[Slide 2 — Introduction]**
"Every day we send files — assignments, documents, photos — through email and messaging apps.
But a normal file can be read or changed by anyone who intercepts it.
Our project solves this. The sender locks the file, and only the correct receiver can open it.
If anyone changes the file on the way, our system detects it."

**[Slide 3 — Problem Statement]**
"There are three problems. One: **confidentiality** — others can read the file.
Two: **integrity** — others can change the file and we will not know.
Three: **key sharing** — if we use one password for encryption, how do we send that password safely?
Our system solves all three problems together."

**[Slide 4 — Research & Course Concepts]**
"From our course, we used the **CIA triad**: Confidentiality, Integrity, and Availability.
We also studied two types of cryptography. **Symmetric** cryptography uses one key — it is fast.
**Asymmetric** cryptography uses two keys — a public key and a private key — so the secret key
never needs to be shared. Our project combines both. That is why it is called **hybrid** cryptography."

## PART 2 — MUDASSIR HUSSAIN (about 2.5 minutes)

**[Slide 5 — Algorithms]**
"We used three algorithms, and each one has a clear job.
**AES-256-GCM** encrypts the file. It is symmetric and very fast, so it works for big files.
**RSA-OAEP with a 2048-bit key** protects the AES key. The receiver's public key locks the AES key,
and only the receiver's private key can unlock it.
**SHA-256** makes a fingerprint of the original file. After decryption we check the fingerprint.
If it matches, the file is untouched."

**[Slide 6 — System Architecture & Flow]**
"The flow is simple. First, the receiver generates a key pair and shares the public key.
The sender creates a random AES key, encrypts the file, locks the AES key with RSA,
and stores the SHA-256 fingerprint inside one encrypted package.
The package can travel through any channel — email, USB, anything.
The receiver unlocks the AES key with the private key, decrypts the file,
and verifies the fingerprint."

**[Slide 7 — Implementation]**
"We implemented this as a working web application using the browser's WebCrypto API.
Everything runs locally on the device — no file is uploaded to any server, and it works fully offline.
These are real screenshots of our system: key generation, encryption, decryption with integrity
verified, and the tamper attack being rejected."

## PART 3 — MUHAMMAD UZAIR IQBAL: LIVE DEMO (about 1.5 minutes)

**[Slide 8 — Live Demo Steps, then show the app]**
"Now I will show the live demo."
1. "First, I generate the receiver's RSA key pair. Public key can be shared. Private key stays secret."
2. "I type a secret message and encrypt it. The system creates a random AES key, encrypts the message,
   locks the AES key with RSA, and calculates the SHA-256 fingerprint."
3. "Now I decrypt it with the private key. You can see: **INTEGRITY VERIFIED** — the fingerprint matches,
   and the original message is recovered exactly."
4. "Finally, the attack demo. I change bytes inside the encrypted package and try to decrypt.
   The system rejects it: **ATTACK DETECTED**. The attacker gains nothing."

*(Safety tip: if anything goes wrong live, press "Run One-Click Full Demo" — it does all four steps automatically.)*

## PART 4 — MUDASSIR HUSSAIN: RESULTS & CLOSING (about 1.5 minutes)

**[Slide 9 — Results & Testing]**
"We tested the system properly. Ten out of ten tests passed.
Text files and a one-megabyte binary file came back byte-for-byte identical.
Tampered data was detected and rejected. A wrong private key could not decrypt.
And the same file encrypts differently every time, because a fresh AES key and IV are used."

**[Slide 10 — Security Analysis, Limitations & Future Work]**
"The security is strong because the AES key is random for every file, RSA protects that key,
and AES-GCM plus SHA-256 detect any change. Our limitation is that the private key must be
protected by the user, and we do not yet verify the sender's identity.
In future work we can add digital signatures for authentication and a user account system."

**[Slide 11 — Conclusion]**
"To conclude: hybrid cryptography gives us the speed of AES, the safe key sharing of RSA,
and the integrity proof of SHA-256 — together in one practical file-sharing system.
Thank you. We are ready for your questions."

---

## VIVA QUESTIONS & SHORT ANSWERS

**Q1. Why is it called "hybrid" cryptography?**
Because we combine symmetric cryptography (AES) and asymmetric cryptography (RSA) in one system.

**Q2. Why not encrypt the whole file with RSA only?**
RSA is slow and can only encrypt very small data — with a 2048-bit key and OAEP padding,
only about 190 bytes at a time. AES is fast and handles any file size. So AES encrypts the
file, and RSA only protects the small AES key. This is exactly how TLS/HTTPS works too.

**Q3. Why not use AES only, with a shared password?**
Because then we must share the AES key/password with the receiver safely — that is the original
problem. With RSA, the sender only needs the receiver's public key, which is safe to share openly.

**Q4. What does SHA-256 do in your project?**
It creates a fixed 256-bit fingerprint of the original file. After decryption we calculate it
again and compare. Same fingerprint means the file was not changed. It is one-way — you cannot
get the file back from the hash.

**Q5. What is AES-GCM, and why GCM mode?**
AES is the block cipher; GCM is the mode of operation. GCM gives confidentiality **and**
authentication — it produces a tag that fails verification if the ciphertext is modified.
Older modes like ECB leak patterns, and CBC has no built-in integrity check.

**Q6. What is the IV, and why must it be random?**
IV means Initialization Vector. It makes every encryption unique, even for the same file and key.
In GCM, reusing the same key + IV pair is dangerous, so we generate a fresh random AES key
**and** a fresh random 12-byte IV for every file.

**Q7. What happens if the private key leaks?**
Anyone with the private key can decrypt every file sent to that receiver. That is why the
private key must never be shared and should be stored safely. The public key can be shared freely.

**Q8. What happens if an attacker changes the encrypted package?**
Decryption fails. AES-GCM's authentication tag does not verify, and the SHA-256 fingerprint
would not match. Our tamper demo shows this live — the file is rejected.

**Q9. Can the sender deny sending the file? Does your system prove who sent it?**
Not yet. Our system gives confidentiality and integrity, not authentication/non-repudiation.
Adding RSA digital signatures is our future work — the sender would sign the hash with their
private key.

**Q10. Why 2048-bit RSA and 256-bit AES?**
These are standard, recommended sizes. AES-256 is approved for top-secret data by NIST.
RSA-2048 gives roughly 112 bits of security and is the common minimum today; larger keys
like 3072 or 4096 are slower.

**Q11. Where do the keys and files go? Is anything uploaded?**
No. Everything runs locally in the browser using the WebCrypto API. The app works fully
offline, and no file or key leaves the device.

**Q12. What is OAEP?**
Optimal Asymmetric Encryption Padding. It is the secure padding scheme for RSA encryption
(RFC 8017). Plain "textbook RSA" without padding is deterministic and insecure.

**Q13. How is this different from just putting a password on a ZIP file?**
A ZIP password must be shared with the receiver through some safe channel, and anyone with
the password can open it. In our system, only the receiver's private key can open the file,
the password/key is never shared, and tampering is detected.

**Q14. What are the limitations of your project?**
The private key must be protected by the user; there is no sender authentication yet;
key exchange is manual (copy/paste or file); and very large files are limited by browser memory.

**Q15. Where is hybrid cryptography used in real life?**
HTTPS/TLS, PGP email encryption, WhatsApp/Signal-style secure messaging key exchange,
and encrypted cloud storage all use the same idea: symmetric encryption for data,
asymmetric cryptography for key protection.
