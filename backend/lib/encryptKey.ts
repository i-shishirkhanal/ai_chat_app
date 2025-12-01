import CryptoJS from 'crypto-js';

const SECRET_KEY = process.env.JWT_SECRET || 'fallback-secret-key';

export const encryptKey = (apiKey: string): string => {
    return CryptoJS.AES.encrypt(apiKey, SECRET_KEY).toString();
};
