import { Star, TrendingUp, TrendingDown } from 'lucide-react'
import { CryptoPick } from '../types/crypto'
import { useFavorites } from '../hooks/useFavorites'
import { cn } from '../utils/utils'

interface CryptoCardProps {
  pick: CryptoPick
}

export function CryptoCard({ pick }: CryptoCardProps) {
  const { isFavorite, addFavorite, removeFavorite, loading } = useFavorites()
  const isPositive = pick.priceChange24h >= 0
  const favorite = isFavorite(pick.id)

  const handleFavoriteClick = async () => {
    if (favorite) {
      await removeFavorite(pick.id)
    } else {
      await addFavorite(pick.id, pick.name)
    }
  }

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:border-purple-400/50 transition-all hover:shadow-xl hover:shadow-purple-500/20">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-purple-300 text-sm font-medium mb-1">{pick.category}</div>
          <h3 className="text-2xl font-bold text-white">{pick.name}</h3>
          <p className="text-gray-400 text-sm">{pick.symbol.toUpperCase()}</p>
        </div>
        <button
          onClick={handleFavoriteClick}
          disabled={loading}
          className={cn(
            "p-2 rounded-lg transition-all",
            favorite 
              ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30" 
              : "bg-white/10 text-gray-400 hover:bg-white/20",
            loading && "opacity-50 cursor-not-allowed"
          )}
        >
          <Star className={cn("w-5 h-5", favorite && "fill-current")} />
        </button>
      </div>

      <div className="mb-4">
        <div className="text-3xl font-bold text-white mb-2">
          ${pick.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-sm font-medium",
          isPositive ? "text-green-400" : "text-red-400"
        )}>
          {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          {isPositive ? '+' : ''}{pick.priceChange24h.toFixed(2)}% (24h)
        </div>
      </div>

      <div className="bg-white/5 rounded-lg p-4 border border-white/10">
        <div className="text-purple-300 text-xs font-medium mb-2">AI INSIGHT</div>
        <p className="text-gray-300 text-sm leading-relaxed">{pick.aiReason}</p>
      </div>
    </div>
  )
}
