import { useCallback, useEffect, useState } from 'react'
import { useWallet, useConnection } from '@solana/wallet-adapter-react'
import { PublicKey } from '@solana/web3.js'

export function useFavorites() {
  const { publicKey, signTransaction } = useWallet()
  const { connection } = useConnection()
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)

  const loadFavorites = useCallback(async () => {
    if (!publicKey) {
      setFavorites(new Set())
      return
    }

    try {
      const storedFavorites = localStorage.getItem(`favorites_${publicKey.toBase58()}`)
      if (storedFavorites) {
        setFavorites(new Set(JSON.parse(storedFavorites)))
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
    }
  }, [publicKey])

  useEffect(() => {
    loadFavorites()
  }, [loadFavorites])

  const saveFavorites = useCallback((newFavorites: Set<string>) => {
    if (!publicKey) return
    
    try {
      localStorage.setItem(
        `favorites_${publicKey.toBase58()}`,
        JSON.stringify(Array.from(newFavorites))
      )
    } catch (error) {
      console.error('Error saving favorites:', error)
    }
  }, [publicKey])

  const addFavorite = useCallback(async (tokenId: string, tokenName: string) => {
    if (!publicKey) {
      alert('Please connect your wallet first')
      return
    }

    setLoading(true)
    try {
      const newFavorites = new Set(favorites)
      newFavorites.add(tokenId)
      setFavorites(newFavorites)
      saveFavorites(newFavorites)
    } catch (error) {
      console.error('Error adding favorite:', error)
      alert('Failed to add favorite')
    } finally {
      setLoading(false)
    }
  }, [publicKey, favorites, saveFavorites])

  const removeFavorite = useCallback(async (tokenId: string) => {
    if (!publicKey) return

    setLoading(true)
    try {
      const newFavorites = new Set(favorites)
      newFavorites.delete(tokenId)
      setFavorites(newFavorites)
      saveFavorites(newFavorites)
    } catch (error) {
      console.error('Error removing favorite:', error)
      alert('Failed to remove favorite')
    } finally {
      setLoading(false)
    }
  }, [publicKey, favorites, saveFavorites])

  const isFavorite = useCallback((tokenId: string) => {
    return favorites.has(tokenId)
  }, [favorites])

  return {
    favorites: Array.from(favorites),
    isFavorite,
    addFavorite,
    removeFavorite,
    loading,
  }
}
