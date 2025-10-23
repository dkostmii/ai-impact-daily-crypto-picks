import { useState } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { Vote, TrendingUp, Loader2 } from 'lucide-react'
import { VoteCategory } from '../types/voting'
import { useVoting } from '../hooks/useVoting'

const VOTE_OPTIONS = {
  [VoteCategory.Major]: [
    { id: 'bitcoin', name: 'Bitcoin' },
    { id: 'ethereum', name: 'Ethereum' },
  ],
  [VoteCategory.Altcoin]: [
    { id: 'cardano', name: 'Cardano' },
    { id: 'polkadot', name: 'Polkadot' },
    { id: 'avalanche-2', name: 'Avalanche' },
    { id: 'chainlink', name: 'Chainlink' },
  ],
  [VoteCategory.Stablecoin]: [
    { id: 'tether', name: 'Tether' },
    { id: 'usd-coin', name: 'USD Coin' },
    { id: 'dai', name: 'Dai' },
  ],
  [VoteCategory.Solana]: [
    { id: 'solana', name: 'Solana' },
    { id: 'raydium', name: 'Raydium' },
    { id: 'jupiter-exchange-solana', name: 'Jupiter' },
    { id: 'jito-governance-token', name: 'Jito' },
  ],
}

export function VotingSection() {
  const { connected } = useWallet()
  const { submitVote, voteCounts, loading, hasVoted } = useVoting()
  const [selectedVotes, setSelectedVotes] = useState<Record<VoteCategory, string>>({
    [VoteCategory.Major]: '',
    [VoteCategory.Altcoin]: '',
    [VoteCategory.Stablecoin]: '',
    [VoteCategory.Solana]: '',
  })

  const handleVote = async (category: VoteCategory) => {
    const tokenId = selectedVotes[category]
    if (!tokenId) return

    const option = VOTE_OPTIONS[category].find(opt => opt.id === tokenId)
    if (!option) return

    await submitVote(category, tokenId, option.name)
  }

  const getVoteCount = (category: VoteCategory, tokenId: string): number => {
    const categoryVotes = voteCounts[category]
    return categoryVotes.find(v => v.tokenId === tokenId)?.voteCount || 0
  }

  if (!connected) {
    return (
      <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-8 text-center">
        <Vote className="w-12 h-12 text-purple-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">Vote for Tomorrow's Picks</h3>
        <p className="text-purple-200 mb-4">Connect your wallet to vote and earn reputation</p>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-purple-500/30 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <Vote className="w-6 h-6 text-purple-400" />
        <h3 className="text-xl font-semibold text-white">Vote for Tomorrow's Picks</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(VOTE_OPTIONS).map(([category, options]) => {
          const cat = category as VoteCategory
          const voted = hasVoted(cat)
          
          return (
            <div key={category} className="bg-black/20 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-white mb-3 capitalize">
                {category.replace('_', ' ')}
              </h4>
              
              <div className="space-y-2 mb-4">
                {options.map(option => {
                  const voteCount = getVoteCount(cat, option.id)
                  const isSelected = selectedVotes[cat] === option.id
                  
                  return (
                    <button
                      key={option.id}
                      onClick={() => setSelectedVotes(prev => ({ ...prev, [cat]: option.id }))}
                      disabled={voted || loading}
                      className={`w-full p-3 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-purple-500/20 border-purple-500'
                          : 'bg-black/30 border-purple-500/20 hover:border-purple-500/50'
                      } ${voted || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-white font-medium">{option.name}</span>
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-purple-400" />
                          <span className="text-purple-300 text-sm">{voteCount}</span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              <button
                onClick={() => handleVote(cat)}
                disabled={!selectedVotes[cat] || voted || loading}
                className="w-full py-2 px-4 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-white font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Voting...
                  </>
                ) : voted ? (
                  'Voted ✓'
                ) : (
                  'Submit Vote'
                )}
              </button>
            </div>
          )
        })}
      </div>

      <p className="text-purple-200 text-sm text-center mt-6">
        Vote for tomorrow's picks and earn reputation points if your predictions are correct!
      </p>
    </div>
  )
}
