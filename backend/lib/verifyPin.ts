import bcrypt from 'bcryptjs';

export const verifyPin = async (pin: string, hash: string): Promise<boolean> => {
    return await bcrypt.compare(pin, hash);
};
