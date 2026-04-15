import { NextRequest, NextResponse } from 'next/server'

const cache = new Map<string, { data: any; ts: number }>()
const TTL = 15_000 // 15s — keep quotes fresh

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get('symbol')
  if (!symbol) return NextResponse.json({ error: 'symbol required' }, { status: 400 })

  const cached = cache.get(symbol)
  if (cached && Date.now() - cached.ts < TTL) return NextResponse.json(cached.data)

  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${process.env.FINNHUB_KEY}`,
      { next: { revalidate: 15 } }
    )
    if (!res.ok) throw new Error(`Finnhub ${res.status}`)
    const data = await res.json()
    // Finnhub returns {c: price, d: change, dp: change%, h: high, l: low, o: open, pc: prevClose, t: timestamp}
    if (data.c && data.c > 0) {
      cache.set(symbol, { data, ts: Date.now() })
    }
    return NextResponse.json(data)
  } catch {
    const stale = cache.get(symbol)
    if (stale) return NextResponse.json(stale.data)
    return NextResponse.json({ error: 'fetch failed' }, { status: 500 })
  }
}
