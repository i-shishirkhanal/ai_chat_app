import CryptoJS from 'crypto-js';

const SECRET_KEY = process.env.JWT_SECRET || 'fallback-secret-key';

export const decryptKey = (encryptedKey: string): string => {
    const bytes = CryptoJS.AES.decrypt(encryptedKey, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
};
