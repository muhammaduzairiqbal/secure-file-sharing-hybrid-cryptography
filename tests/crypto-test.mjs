// Real crypto tests mirroring Secure-File-Sharing.html algorithms exactly:
// RSA-OAEP 2048 (SHA-256) wraps a random AES-256-GCM key; SHA-256 fingerprint verified.
import { webcrypto as crypto } from "node:crypto";
const subtle = crypto.subtle;
let pass = 0, fail = 0;
const results = [];
function check(name, cond, detail = "") {
  const line = `${cond ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`;
  results.push(line); console.log(line);
  cond ? pass++ : fail++;
}
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");

async function encryptPackage(data, pub) {
  const aesKey = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await subtle.encrypt({ name: "AES-GCM", iv }, aesKey, data);
  const rawAes = await subtle.exportKey("raw", aesKey);
  const wrapped = await subtle.encrypt({ name: "RSA-OAEP" }, pub, rawAes);
  const digest = hex(await subtle.digest("SHA-256", data));
  return { iv, cipher, wrapped, sha256: digest };
}
async function decryptPackage(pkg, priv) {
  const rawAes = await subtle.decrypt({ name: "RSA-OAEP" }, priv, pkg.wrapped);
  const aesKey = await subtle.importKey("raw", rawAes, { name: "AES-GCM" }, false, ["decrypt"]);
  const plain = await subtle.decrypt({ name: "AES-GCM", iv: pkg.iv }, aesKey, pkg.cipher);
  const digest = hex(await subtle.digest("SHA-256", plain));
  return { plain, hashMatch: digest === pkg.sha256 };
}

const t0 = Date.now();
const pair = await subtle.generateKey(
  { name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true, ["encrypt", "decrypt"]);
check("RSA-OAEP 2048 key pair generated", !!pair.publicKey && !!pair.privateKey,
      `${Date.now() - t0} ms`);

// 1. Text round-trip
const msg = new TextEncoder().encode("Assalam-o-Alaikum! Secret semester-project file. AES + RSA + SHA-256.");
let pkg = await encryptPackage(msg, pair.publicKey);
let out = await decryptPackage(pkg, pair.privateKey);
check("Text file round-trip byte-identical",
      Buffer.from(out.plain).equals(Buffer.from(msg)));
check("SHA-256 integrity verified after decryption", out.hashMatch, pkg.sha256.slice(0, 16) + "…");
check("Ciphertext differs from plaintext (really encrypted)",
      !Buffer.from(pkg.cipher).equals(Buffer.from(msg)),
      `${msg.length} B plain -> ${pkg.cipher.byteLength} B cipher (incl. 16 B GCM tag)`);

// 2. Binary round-trip, 1 MiB random
const bin = new Uint8Array(1024 * 1024);
for (let i = 0; i < bin.length; i += 65536)
  crypto.getRandomValues(bin.subarray(i, i + 65536));
const te = Date.now();
pkg = await encryptPackage(bin, pair.publicKey);
const encMs = Date.now() - te;
const td = Date.now();
out = await decryptPackage(pkg, pair.privateKey);
const decMs = Date.now() - td;
check("1 MiB binary file round-trip byte-identical",
      Buffer.from(out.plain).equals(Buffer.from(bin)));
check("1 MiB SHA-256 integrity verified", out.hashMatch);
console.log(`INFO  1 MiB encrypt ${encMs} ms, decrypt+verify ${decMs} ms (this machine, Node WebCrypto)`);
results.push(`INFO  1 MiB encrypt ${encMs} ms, decrypt+verify ${decMs} ms (this machine, Node WebCrypto)`);

// 3. Tamper detection: flip ciphertext bytes
const tampered = { ...pkg, cipher: pkg.cipher.slice(0) };
const tb = new Uint8Array(tampered.cipher);
for (let i = 0; i < 8; i++) tb[i] ^= 0xff;
let tamperCaught = false;
try { const r = await decryptPackage(tampered, pair.privateKey); tamperCaught = !r.hashMatch; }
catch { tamperCaught = true; }
check("Tampered ciphertext detected and rejected (AES-GCM tag)", tamperCaught);

// 4. Wrong private key cannot decrypt
const other = await subtle.generateKey(
  { name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true, ["encrypt", "decrypt"]);
let wrongKeyFails = false;
try { await decryptPackage(pkg, other.privateKey); } catch { wrongKeyFails = true; }
check("Wrong private key cannot unwrap/decrypt", wrongKeyFails);

// 5. Modified stored hash is caught by fingerprint comparison
const badHash = { ...pkg, sha256: "0".repeat(64) };
const r5 = await decryptPackage(badHash, pair.privateKey);
check("Modified SHA-256 fingerprint detected (mismatch)", r5.hashMatch === false);

// 6. Fresh AES key + IV every time: same file encrypts differently
const p1 = await encryptPackage(msg, pair.publicKey);
const p2 = await encryptPackage(msg, pair.publicKey);
check("Same file encrypts differently each time (fresh AES key + IV)",
      !Buffer.from(p1.cipher).equals(Buffer.from(p2.cipher)) &&
      !Buffer.from(p1.wrapped).equals(Buffer.from(p2.wrapped)));

console.log(`\n${pass} passed, ${fail} failed`);
results.push("", `${pass} passed, ${fail} failed`);
import { writeFileSync } from "node:fs";
writeFileSync(new URL("./test-results.txt", import.meta.url),
  "Secure File Sharing — crypto test results (Node WebCrypto, same algorithms as the app)\n" +
  new Date().toISOString() + "\n\n" + results.join("\n") + "\n");
process.exit(fail ? 1 : 0);
