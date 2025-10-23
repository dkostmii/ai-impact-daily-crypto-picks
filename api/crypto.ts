import type { VercelRequest, VercelResponse } from '@vercel/node';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

let cache: {
  data: any;
  timestamp: number;
} | null = null;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Check cache
    const now = Date.now();
    if (cache && (now - cache.timestamp) < CACHE_DURATION) {
      return res.status(200).json(cache.data);
    }

    // Fetch fresh data
    const majorIds = 'bitcoin,ethereum';
    const altcoinIds = 'cardano,polkadot,avalanche-2,chainlink';
    const stablecoinIds = 'tether,usd-coin,dai';
    const solanaIds = 'solana,raydium,jupiter-exchange-solana,jito-governance-token';

    const [majorRes, altcoinRes, stablecoinRes, solanaRes] = await Promise.all([
      fetch(`${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${majorIds}&order=market_cap_desc`),
      fetch(`${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${altcoinIds}&order=market_cap_desc`),
      fetch(`${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${stablecoinIds}&order=market_cap_desc`),
      fetch(`${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${solanaIds}&order=market_cap_desc`),
    ]);

    if (!majorRes.ok || !altcoinRes.ok || !stablecoinRes.ok || !solanaRes.ok) {
      throw new Error('Failed to fetch from CoinGecko');
    }

    const [majorData, altcoinData, stablecoinData, solanaData] = await Promise.all([
      majorRes.json(),
      altcoinRes.json(),
      stablecoinRes.json(),
      solanaRes.json(),
    ]);

    const data = {
      major: majorData,
      altcoin: altcoinData,
      stablecoin: stablecoinData,
      solana: solanaData,
    };

    // Update cache
    cache = {
      data,
      timestamp: now,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching crypto data:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch crypto data',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
