import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 32768, r = 8, p = 3, bytes = 32;
function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, bytes, { N, r, p, maxmem: 64 * 1024 * 1024 }, (error, key) => {
      if (error) reject(error); else resolve(key);
    });
  });
}
export function validPassword(password: string): boolean {
  return password.length >= 12 && Buffer.byteLength(password, "utf8") <= 128;
}
export async function hashPassword(password: string): Promise<string> {
  if (!validPassword(password)) throw new Error("Senha deve ter pelo menos 12 caracteres e até 128 bytes.");
  const salt = randomBytes(16);
  return `scrypt$32768$8$3$${salt.toString("hex")}$${(await derive(password, salt)).toString("hex")}`;
}
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!validPassword(password)) return false;
  const parts = /^scrypt\$32768\$8\$3\$([a-f0-9]{32})\$([a-f0-9]{64})$/.exec(hash);
  if (!parts) return false;
  const key = await derive(password, Buffer.from(parts[1], "hex"));
  return timingSafeEqual(key, Buffer.from(parts[2], "hex"));
}
