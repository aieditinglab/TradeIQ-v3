import { NextRequest, NextResponse } from 'next/server'

const cache = new Map<string, { data: any; ts: number }>()
const TTL = 30_000 // 30s — CoinGecko free allows ~30 req/min

export async function GET(req: NextRequest) {
  const ids = req.nextUrl.searchParams.get('ids') || 'bitcoin,ethereum,solana,dogecoin,bonk,pepe'
  const cached = cache.get(ids)
  if (cached && Date.now() - cached.ts < TTL) return NextResponse.json(cached.data)

  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=25&sparkline=false&price_change_percentage=1h,24h,7d`,
      { headers: { 'Accept': 'application/json' }, next: { revalidate: 30 } }
    )
    if (!res.ok) throw new Error(`CoinGecko ${res.status}`)
    const data = await res.json()
    if (!Array.isArray(data)) throw new Error('Bad response')
    cache.set(ids, { data, ts: Date.now() })
    return NextResponse.json(data)
  } catch {
    // Return stale data rather than error
    const stale = cache.get(ids)
    if (stale) return NextResponse.json(stale.data)
    return NextResponse.json([], { status: 500 })
  }
}
