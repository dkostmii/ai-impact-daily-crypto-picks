import { useState, useCallback, useEffect } from 'react'
import { useWallet, useConnection } from '@solana/wallet-adapter-react'
import { VoteCategory, CategoryVotes } from '../types/voting'

export function useVoting() {
  const { publicKey, signTransaction } = useWallet()
  const { connection } = useConnection()
  const [voteCounts, setVoteCounts] = useState<CategoryVotes>({
    major: [],
    altcoin: [],
    stablecoin: [],
    solana: [],
  })
  const [votedCategories, setVotedCategories] = useState<Set<VoteCategory>>(new Set())
  const [loading, setLoading] = useState(false)

  const fetchVoteCounts = useCallback(async () => {
    // TODO: Fetch from on-chain voting state once contract is deployed
    // For now, use localStorage as fallback
    const stored = localStorage.getItem('voteCounts')
    if (stored) {
      setVoteCounts(JSON.parse(stored))
    }
  }, [])

  const submitVote = useCallback(async (
    category: VoteCategory,
    tokenId: string,
    tokenName: string
  ) => {
    if (!publicKey) {
      alert('Please connect your wallet first')
      return
    }

    setLoading(true)
    try {
      // TODO: Submit vote to smart contract once deployed
      // For now, update localStorage
      const newVoteCounts = { ...voteCounts }
      const categoryVotes = newVoteCounts[category]
      const existingVote = categoryVotes.find(v => v.tokenId === tokenId)
      
      if (existingVote) {
        existingVote.voteCount += 1
      } else {
        categoryVotes.push({ tokenId, tokenName, voteCount: 1 })
      }

      setVoteCounts(newVoteCounts)
      localStorage.setItem('voteCounts', JSON.stringify(newVoteCounts))

      // Mark category as voted
      const newVoted = new Set(votedCategories)
      newVoted.add(category)
      setVotedCategories(newVoted)
      localStorage.setItem(`voted_${publicKey.toString()}`, JSON.stringify([...newVoted]))

      alert(`Vote submitted for ${tokenName}!`)
    } catch (error) {
      console.error('Error submitting vote:', error)
      alert('Failed to submit vote. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [publicKey, voteCounts, votedCategories])

  const hasVoted = useCallback((category: VoteCategory): boolean => {
    return votedCategories.has(category)
  }, [votedCategories])

  useEffect(() => {
    fetchVoteCounts()
    
    if (publicKey) {
      const stored = localStorage.getItem(`voted_${publicKey.toString()}`)
      if (stored) {
        setVotedCategories(new Set(JSON.parse(stored)))
      }
    }
  }, [publicKey, fetchVoteCounts])

  return {
    voteCounts,
    submitVote,
    hasVoted,
    loading,
  }
}
