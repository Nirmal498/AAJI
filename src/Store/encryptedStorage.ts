import type { Storage } from 'redux-persist'

import { decryptData, encryptData } from '@project/Utils/encryption'

/**
 * Custom storage engine for redux-persist with encryption
 * Encrypts data before storing and decrypts when retrieving
 */
export const createEncryptedStorage = (baseStorage: Storage): Storage => {
  return {
    getItem: async (key: string) => {
      try {
        const encryptedData = (await baseStorage.getItem(key)) as string | null
        if (!encryptedData) {
          return null
        }
        const decrypted = decryptData(encryptedData)
        return decrypted ? JSON.stringify(decrypted) : null
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(`Failed to decrypt item with key "${key}":`, error)
        return null
      }
    },
    setItem: async (key: string, value: string) => {
      try {
        const parsed = JSON.parse(value) as unknown
        const encrypted = encryptData(parsed)
        await baseStorage.setItem(key, encrypted)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(`Failed to encrypt item with key "${key}":`, error)
      }
    },
    removeItem: async (key: string) => {
      try {
        await baseStorage.removeItem(key)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(`Failed to remove item with key "${key}":`, error)
      }
    },
  }
}
