import { useState, useCallback } from 'react'
import { CryptoPick } from '../types/crypto'

const API_ENDPOINT = '/api/crypto'

const AI_REASONS = {
  major: [
    "Strong institutional adoption and network effects make this the most stable choice for long-term holders.",
    "Leading market cap and liquidity provide the best risk-adjusted returns in the major crypto category.",
    "Dominant market position and proven track record of resilience during market downturns.",
  ],
  altcoin: [
    "Innovative technology and growing ecosystem adoption signal strong upside potential.",
    "Recent partnerships and development activity indicate accelerating momentum.",
    "Undervalued relative to competitors with superior technology and team execution.",
  ],
  stablecoin: [
    "Highest liquidity and regulatory compliance make this the safest stablecoin option.",
    "Transparent reserves and regular audits provide maximum security for your holdings.",
    "Best integration across DeFi protocols with minimal slippage and deep liquidity.",
  ],
  solana: [
    "Leading Solana ecosystem project with strong fundamentals and active development.",
    "High transaction volume and user engagement demonstrate real utility and adoption.",
    "Strategic positioning in the Solana DeFi landscape with competitive advantages.",
  ],
}

export function useCryptoData() {
  const [picks, setPicks] = useState<CryptoPick[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPicks = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(API_ENDPOINT)
      
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`)
      }

      const { major: majorData, altcoin: altcoinData, stablecoin: stablecoinData, solana: solanaData } = await response.json()

      const selectBest = (data: any[], category: keyof typeof AI_REASONS): CryptoPick => {
        const sorted = data.sort((a, b) => {
          if (category === 'stablecoin') return b.market_cap - a.market_cap
          return (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0)
        })
        
        const coin = sorted[0]
        const reasons = AI_REASONS[category]
        const randomReason = reasons[Math.floor(Math.random() * reasons.length)]

        return {
          id: coin.id,
          name: coin.name,
          symbol: coin.symbol,
          currentPrice: coin.current_price,
          priceChange24h: coin.price_change_percentage_24h || 0,
          category: getCategoryLabel(category),
          aiReason: randomReason,
        }
      }

      const newPicks = [
        selectBest(majorData, 'major'),
        selectBest(altcoinData, 'altcoin'),
        selectBest(stablecoinData, 'stablecoin'),
        selectBest(solanaData, 'solana'),
      ]

      setPicks(newPicks)
    } catch (err) {
      setError('Failed to fetch crypto data. Please try again.')
      console.error('Error fetching crypto data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  return { picks, loading, error, fetchPicks }
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    major: 'Best Major Crypto',
    altcoin: 'Best Altcoin',
    stablecoin: 'Best Stablecoin',
    solana: 'Best Solana Token',
  }
  return labels[category] || category
}
