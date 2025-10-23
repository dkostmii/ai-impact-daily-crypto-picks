export interface VoteOption {
  tokenId: string
  tokenName: string
  voteCount: number
}

export interface CategoryVotes {
  major: VoteOption[]
  altcoin: VoteOption[]
  stablecoin: VoteOption[]
  solana: VoteOption[]
}

export interface UserReputation {
  owner: string
  totalScore: number
  correctPredictions: number
  totalVotes: number
  rank?: number
}

export enum VoteCategory {
  Major = 'major',
  Altcoin = 'altcoin',
  Stablecoin = 'stablecoin',
  Solana = 'solana',
}
