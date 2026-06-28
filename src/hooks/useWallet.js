import { useState, useCallback } from 'react'
import {
  isConnected,
  getPublicKey,
  setAllowed,
  isAllowed,
} from '@stellar/freighter-api'

export function useWallet() {
  const [publicKey, setPublicKey] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const connect = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const installed = await isConnected()
      if (!installed) {
        throw new Error(
          'Freighter cüzdan bulunamadı. Lütfen Freighter eklentisini kurun ve Testnet moduna alın.',
        )
      }

      await setAllowed()
      const allowed = await isAllowed()
      if (!allowed) {
        throw new Error('Freighter bağlantısı reddedildi.')
      }

      const key = await getPublicKey()
      if (!key) {
        throw new Error('Public key alınamadı.')
      }

      setPublicKey(key)
      return key
    } catch (err) {
      const message = err.message || 'Cüzdan bağlanırken hata oluştu'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setPublicKey(null)
    setError(null)
  }, [])

  return { publicKey, loading, error, connect, disconnect, setError }
}
