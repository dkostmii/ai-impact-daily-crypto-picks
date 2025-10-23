export interface CryptoPick {
  id: string
  name: string
  symbol: string
  currentPrice: number
  priceChange24h: number
  category: string
  aiReason: string
}

export interface FavoriteToken {
  tokenId: string
  tokenName: string
  addedAt: number
}
