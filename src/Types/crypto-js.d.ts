/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'crypto-js' {
  interface CryptoJSStatic {
    AES: {
      encrypt(message: string, key: string): { toString(): string }
      decrypt(
        ciphertext: string,
        key: string
      ): { toString(encoding: any): string }
    }
    enc: {
      Utf8: any
    }
  }

  const CryptoJS: CryptoJSStatic
  export = CryptoJS
}
