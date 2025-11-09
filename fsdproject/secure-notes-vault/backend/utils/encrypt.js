import crypto from "crypto";

const algorithm = "aes-256-ctr";

// Create a 32-byte key from the secret
const getKey = (secretKey) => {
  return crypto.createHash('sha256').update(secretKey).digest();
};

export const encryptContent = (text, secretKey) => {
  if (!text) return text;
  const iv = crypto.randomBytes(16);
  const key = getKey(secretKey);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
};

export const decryptContent = (encryptedText, secretKey) => {
  if (!encryptedText || !encryptedText.includes(":")) return encryptedText;
  try {
    const parts = encryptedText.split(":");
    const iv = Buffer.from(parts[0], "hex");
    const encrypted = parts[1];
    const key = getKey(secretKey);
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (error) {
    console.error("Decryption error:", error);
    return encryptedText;
  }
};
