import { useEffect } from 'react'
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react'
import { useLeaderboard } from '../hooks/useLeaderboard'

export function Leaderboard() {
  const { leaderboard, userRank, loading, fetchLeaderboard } = useLeaderboard()

  useEffect(() => {
    fetchLeaderboard()
  }, [])

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-400" />
      case 2:
        return <Medal className="w-6 h-6 text-gray-300" />
      case 3:
        return <Award className="w-6 h-6 text-orange-400" />
      default:
        return <span className="text-purple-300 font-bold">#{rank}</span>
    }
  }

  const getAccuracy = (correct: number, total: number): string => {
    if (total === 0) return '0%'
    return `${Math.round((correct / total) * 100)}%`
  }

  return (
    <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="w-6 h-6 text-blue-400" />
        <h3 className="text-xl font-semibold text-white">Top Crypto Predictors</h3>
      </div>

      {loading ? (
        <div className="text-center py-8 text-purple-300">Loading leaderboard...</div>
      ) : leaderboard.length === 0 ? (
        <div className="text-center py-8 text-purple-300">
          No predictions yet. Be the first to vote!
        </div>
      ) : (
        <div className="space-y-3">
          {leaderboard.map((user, index) => {
            const rank = index + 1
            const isCurrentUser = userRank?.owner === user.owner
            
            return (
              <div
                key={user.owner}
                className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                  isCurrentUser
                    ? 'bg-purple-500/20 border-2 border-purple-400'
                    : 'bg-black/20 border border-white/10'
                }`}
              >
                <div className="flex items-center justify-center w-12">
                  {getRankIcon(rank)}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-medium">
                      {user.owner.slice(0, 4)}...{user.owner.slice(-4)}
                    </span>
                    {isCurrentUser && (
                      <span className="text-xs bg-purple-500 text-white px-2 py-1 rounded">
                        You
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm">
                    <span className="text-purple-300">
                      {user.correctPredictions} correct
                    </span>
                    <span className="text-blue-300">
                      {getAccuracy(user.correctPredictions, user.totalVotes)} accuracy
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {user.totalScore}
                  </div>
                  <div className="text-xs text-purple-300">points</div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {userRank && !leaderboard.find(u => u.owner === userRank.owner) && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="text-sm text-purple-300 mb-2">Your Rank</div>
          <div className="flex items-center gap-4 p-4 bg-purple-500/20 border-2 border-purple-400 rounded-lg">
            <div className="flex items-center justify-center w-12">
              <span className="text-purple-300 font-bold">#{userRank.rank}</span>
            </div>
            <div className="flex-1">
              <div className="text-white font-medium">You</div>
              <div className="flex items-center gap-4 mt-1 text-sm">
                <span className="text-purple-300">
                  {userRank.correctPredictions} correct
                </span>
                <span className="text-blue-300">
                  {getAccuracy(userRank.correctPredictions, userRank.totalVotes)} accuracy
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                {userRank.totalScore}
              </div>
              <div className="text-xs text-purple-300">points</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
