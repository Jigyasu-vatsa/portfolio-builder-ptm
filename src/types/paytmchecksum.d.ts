declare module 'paytmchecksum' {
  export default class PaytmChecksum {
    static generateSignature(params: Record<string, any> | string, key: string): Promise<string>;
    static verifySignature(params: Record<string, any> | string, key: string, checksum: string): Promise<boolean>;
    static encrypt(input: string, key: string): string;
    static decrypt(encrypted: string, key: string): string;
  }
}
