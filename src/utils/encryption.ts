import EthCrypto from 'eth-crypto';

// 1. Encrypt a string/file
export const encryptData = async (publicKey: string, data: string) => {
    const encrypted = await EthCrypto.encryptWithPublicKey(
        publicKey,
        data
    );
    return EthCrypto.cipher.stringify(encrypted);
};

// 2. Decrypt a string/file
export const decryptData = async (privateKey: string, encryptedData: string) => {
    const parsed = EthCrypto.cipher.parse(encryptedData);
    const decrypted = await EthCrypto.decryptWithPrivateKey(
        privateKey,
        parsed
    );
    return decrypted;
};