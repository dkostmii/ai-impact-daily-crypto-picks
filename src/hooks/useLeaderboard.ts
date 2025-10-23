import { useState, useCallback } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { UserReputation } from '../types/voting'

export function useLeaderboard() {
  const { publicKey } = useWallet()
  const [leaderboard, setLeaderboard] = useState<UserReputation[]>([])
  const [userRank, setUserRank] = useState<UserReputation | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true)
    try {
      // TODO: Fetch from on-chain reputation accounts once contract is deployed
      // For now, use mock data
      const mockLeaderboard: UserReputation[] = [
        {
          owner: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
          totalScore: 150,
          correctPredictions: 15,
          totalVotes: 20,
          rank: 1,
        },
        {
          owner: '5FHwkrdxntdK24hgQU8qgBjn35Y1zwhz1GZwCkP2UJnM',
          totalScore: 120,
          correctPredictions: 12,
          totalVotes: 18,
          rank: 2,
        },
        {
          owner: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          totalScore: 100,
          correctPredictions: 10,
          totalVotes: 16,
          rank: 3,
        },
      ]

      // Add current user if connected
      if (publicKey) {
        const userExists = mockLeaderboard.find(u => u.owner === publicKey.toString())
        if (!userExists) {
          const mockUserRank: UserReputation = {
            owner: publicKey.toString(),
            totalScore: 30,
            correctPredictions: 3,
            totalVotes: 8,
            rank: 15,
          }
          setUserRank(mockUserRank)
        }
      }

      setLeaderboard(mockLeaderboard)
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }, [publicKey])

  return {
    leaderboard,
    userRank,
    loading,
    fetchLeaderboard,
  }
}
