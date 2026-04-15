import { NextRequest, NextResponse } from 'next/server'

const cache = new Map<string, { data: any; ts: number }>()
const TTL = 20_000 // 20s refresh — memecoins move fast

// AI hot score — weighted formula from volume velocity, price action, and liquidity depth
function hotScore(p: any): number {
  const volScore   = Math.min(4, (p.volume?.h24 || 0) / 250_000)
  const priceScore = Math.min(3, Math.abs(p.priceChange?.h1 || 0) / 15)
  const liqScore   = Math.min(2, (p.liquidity?.usd || 0) / 200_000)
  const buyPressure = p.txns?.h24
    ? Math.min(1, (p.txns.h24.buys / Math.max(1, p.txns.h24.buys + p.txns.h24.sells)) * 2)
    : 0
  return Math.min(10, Math.round(volScore + priceScore + liqScore + buyPressure))
}

// Risk flags
function riskFlags(p: any): string[] {
  const flags: string[] = []
  if ((p.liquidity?.usd || 0) < 10_000) flags.push('Very Low Liquidity')
  if ((p.marketCap || 0) > 0 && (p.liquidity?.usd || 0) / p.marketCap < 0.02) flags.push('Low Liq/MCap Ratio')
  if ((p.txns?.h24?.sells || 0) > (p.txns?.h24?.buys || 0) * 2) flags.push('Heavy Selling')
  const ageDays = p.pairCreatedAt ? (Date.now() - p.pairCreatedAt) / 86400000 : 999
  if (ageDays < 0.5) flags.push('New (<12h)')
  return flags
}

export async function GET(req: NextRequest) {
  const chain = req.nextUrl.searchParams.get('chain') || 'solana'
  const cacheKey = chain
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.ts < TTL) return NextResponse.json(cached.data)

  try {
    // DexScreener: search trending pairs on chain + new token profiles
    const chainMap: Record<string, string> = { solana: 'solana', ethereum: 'ethereum', bsc: 'bsc' }
    const dexChain = chainMap[chain] || 'solana'

    const [trendingRes, boostedRes] = await Promise.all([
      fetch(`https://api.dexscreener.com/latest/dex/search/?q=${dexChain}`, {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 20 }
      }),
      fetch(`https://api.dexscreener.com/token-boosts/latest/v1`, {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 20 }
      }),
    ])

    const trendingData = await trendingRes.json()
    const boostedData = boostedRes.ok ? await boostedRes.json() : []

    const rawPairs = (trendingData.pairs || [])
      .filter((p: any) =>
        p.chainId === dexChain &&
        (p.liquidity?.usd || 0) > 3_000 &&
        p.baseToken?.symbol
      )

    // Score and sort
    const pairs = rawPairs
      .map((p: any) => ({
        name: p.baseToken?.name || p.baseToken?.symbol || 'Unknown',
        symbol: p.baseToken?.symbol || '',
        address: p.baseToken?.address || '',
        price: p.priceUsd ? parseFloat(p.priceUsd) : 0,
        priceChange5m: p.priceChange?.m5 || 0,
        priceChange1h: p.priceChange?.h1 || 0,
        priceChange24h: p.priceChange?.h24 || 0,
        volume24h: p.volume?.h24 || 0,
        volume6h: p.volume?.h6 || 0,
        volume1h: p.volume?.h1 || 0,
        liquidity: p.liquidity?.usd || 0,
        marketCap: p.marketCap || p.fdv || 0,
        txns24h: (p.txns?.h24?.buys || 0) + (p.txns?.h24?.sells || 0),
        buys24h: p.txns?.h24?.buys || 0,
        sells24h: p.txns?.h24?.sells || 0,
        buys1h: p.txns?.h1?.buys || 0,
        sells1h: p.txns?.h1?.sells || 0,
        chain: p.chainId,
        dexUrl: p.url || `https://dexscreener.com/${p.chainId}/${p.pairAddress}`,
        pairAddress: p.pairAddress || '',
        pairCreatedAt: p.pairCreatedAt || null,
        hotScore: hotScore(p),
        riskFlags: riskFlags(p),
        // Age in hours
        ageHours: p.pairCreatedAt ? Math.floor((Date.now() - p.pairCreatedAt) / 3600000) : null,
      }))
      .sort((a: any, b: any) => b.hotScore - a.hotScore || b.volume24h - a.volume24h)
      .slice(0, 50)

    // Boosted/new tokens
    const newTokens = Array.isArray(boostedData)
      ? boostedData
          .filter((t: any) => t.chainId === dexChain)
          .slice(0, 12)
          .map((t: any) => ({
            name: t.name || t.tokenAddress,
            address: t.tokenAddress,
            chain: t.chainId,
            description: t.description || '',
            links: t.links || [],
            icon: t.icon || '',
            url: t.url || `https://dexscreener.com/${t.chainId}/${t.tokenAddress}`,
          }))
      : []

    const result = { pairs, newTokens }
    cache.set(cacheKey, { data: result, ts: Date.now() })
    return NextResponse.json(result)
  } catch (e: any) {
    const stale = cache.get(cacheKey)
    if (stale) return NextResponse.json(stale.data)
    return NextResponse.json({ pairs: [], newTokens: [] })
  }
}
