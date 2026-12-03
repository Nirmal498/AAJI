import CryptoJS from 'crypto-js'

/**
 * Encryption key - in production, this should come from environment variables
 * For now, using a fixed key. Consider using a more secure approach.
 */
const ENCRYPTION_KEY =
  (import.meta.env.VITE_ENCRYPTION_KEY as string) ||
  'your-secret-key-change-in-production'

/**
 * Encrypts data to a string format
 */
export const encryptData = (data: unknown): string => {
  try {
    const jsonString = JSON.stringify(data)

    const encrypted: unknown = CryptoJS.AES.encrypt(
      jsonString,
      ENCRYPTION_KEY
    ).toString()
    return encrypted as string
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error(
      'Encryption failed:',
      error instanceof Error ? error.message : String(error)
    )
    return ''
  }
}

/**
 * Decrypts encrypted string back to original data
 */
export const decryptData = (encryptedData: string): unknown => {
  try {
    const decrypted: unknown = CryptoJS.AES.decrypt(
      encryptedData,
      ENCRYPTION_KEY
    ).toString(CryptoJS.enc.Utf8)
    return JSON.parse(decrypted as string)
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error(
      'Decryption failed:',
      error instanceof Error ? error.message : String(error)
    )
    return null
  }
}
