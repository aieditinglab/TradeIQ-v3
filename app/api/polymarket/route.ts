import { NextRequest, NextResponse } from 'next/server'

const cache = new Map<string, { data: any; ts: number }>()
const TTL = 45_000 // 45 second refresh for live odds

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get('category') || ''
  const key = category || 'all'
  const cached = cache.get(key)
  if (cached && Date.now() - cached.ts < TTL) return NextResponse.json(cached.data)

  try {
    // Gamma API — most reliable Polymarket data source
    const params = new URLSearchParams({
      limit: '50',
      active: 'true',
      closed: 'false',
      order: 'volume24hr',
      ascending: 'false',
    })
    if (category) params.set('tag_slug', category)

    const headers = { 'Accept': 'application/json', 'User-Agent': 'TradeIQ/1.0' }

    // Try multiple endpoints for resilience
    let data: any[] = []
    
    try {
      const res = await fetch(`https://gamma-api.polymarket.com/markets?${params}`, { headers, next: { revalidate: 45 } })
      if (res.ok) {
        const raw = await res.json()
        data = Array.isArray(raw) ? raw : (raw.markets || [])
      }
    } catch {
      // Fallback to CLOB markets endpoint
      const clob = await fetch('https://clob.polymarket.com/markets?next_cursor=MA==&limit=50', { headers, next: { revalidate: 45 } })
      if (clob.ok) {
        const clobData = await clob.json()
        data = clobData.data || []
      }
    }

    const markets = data
      .filter((m: any) => m.question || m.title)
      .map((m: any) => {
        // Parse outcome prices safely
        let outcomePrices = [0.5, 0.5]
        let outcomes = ['Yes', 'No']
        try {
          if (m.outcomePrices) outcomePrices = JSON.parse(m.outcomePrices).map(Number)
          if (m.outcomes) outcomes = JSON.parse(m.outcomes)
        } catch {
          // keep defaults
        }

        // Build valid Polymarket URL
        // Prefer slug, then conditionId, then id
        const slug = m.slug || m.market_slug || ''
        const conditionId = m.conditionId || m.condition_id || ''
        const marketUrl = slug
          ? `https://polymarket.com/event/${slug}`
          : conditionId
          ? `https://polymarket.com/event/${conditionId}`
          : 'https://polymarket.com'

        return {
          id: m.id || m.conditionId || String(Math.random()),
          question: m.question || m.title || 'Unknown market',
          category: (m.tags?.[0] || m.category || 'General').replace(/[-_]/g, ' '),
          volume24h: parseFloat(m.volume24hr || m.volume24h || 0),
          volume: parseFloat(m.volume || 0),
          liquidity: parseFloat(m.liquidity || 0),
          endDate: m.endDate || m.end_date_iso || null,
          outcomes,
          outcomePrices,
          description: m.description || '',
          image: m.image || '',
          slug,
          conditionId,
          marketUrl,
          // Odds movement tracking
          previousYes: parseFloat(m.lastTradePrice || outcomePrices[0]),
        }
      })
      .filter((m: any) => m.outcomePrices[0] > 0 && m.outcomePrices[0] < 1)
      .slice(0, 48)

    cache.set(key, { data: markets, ts: Date.now() })
    return NextResponse.json(markets)
  } catch (e: any) {
    // Return stale cache if available rather than empty
    const stale = cache.get(key)
    if (stale) return NextResponse.json(stale.data)
    return NextResponse.json([])
  }
}
