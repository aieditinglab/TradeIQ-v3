import { NextRequest, NextResponse } from 'next/server'

const cache = new Map<string, { data: any; ts: number }>()
// 5 min cache for intraday, 30 min for daily
const TTL_DAILY = 300_000   // 5 min
const TTL_INTRADAY = 60_000 // 1 min

function toUnix(daysAgo: number) {
  return Math.floor((Date.now() - daysAgo * 86400000) / 1000)
}

export async function GET(req: NextRequest) {
  const symbol = (req.nextUrl.searchParams.get('symbol') || 'AAPL').toUpperCase()
  const resolution = req.nextUrl.searchParams.get('resolution') || 'D'
  const days = parseInt(req.nextUrl.searchParams.get('days') || '90')

  const cacheKey = `${symbol}_${resolution}_${days}`
  const cached = cache.get(cacheKey)
  const ttl = resolution === 'D' ? TTL_DAILY : TTL_INTRADAY
  if (cached && Date.now() - cached.ts < ttl) return NextResponse.json(cached.data)

  const from = toUnix(days)
  const to = Math.floor(Date.now() / 1000)

  try {
    // Finnhub stock candles — 60 calls/min free, no daily limit
    const res = await fetch(
      `https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=${resolution}&from=${from}&to=${to}&token=${process.env.FINNHUB_KEY}`,
      { next: { revalidate: 60 } }
    )
    const raw = await res.json()

    if (raw.s === 'no_data' || !raw.c || raw.c.length === 0) {
      // Try crypto from CoinGecko as fallback
      const cryptoMap: Record<string, string> = {
        BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', DOGE: 'dogecoin', BNB: 'binancecoin'
      }
      const coinId = cryptoMap[symbol]
      if (coinId) {
        const cgRes = await fetch(
          `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${days}&interval=daily`,
          { next: { revalidate: 300 } }
        )
        const cgData = await cgRes.json()
        if (cgData.prices?.length > 0) {
          const formatted = cgData.prices.map(([ts, price]: [number, number], i: number) => {
            const vol = cgData.total_volumes?.[i]?.[1] || 0
            const high = price * 1.015
            const low = price * 0.985
            return {
              date: new Date(ts).toISOString().split('T')[0],
              open: price,
              high,
              low,
              close: price,
              volume: vol,
            }
          })
          cache.set(cacheKey, { data: formatted, ts: Date.now() })
          return NextResponse.json(formatted)
        }
      }
      return NextResponse.json({ error: 'No data available for this symbol' }, { status: 404 })
    }

    // Format Finnhub OHLCV candles
    const formatted = raw.t.map((ts: number, i: number) => ({
      date: new Date(ts * 1000).toISOString().split('T')[0],
      open: raw.o[i],
      high: raw.h[i],
      low: raw.l[i],
      close: raw.c[i],
      volume: raw.v[i],
    }))

    cache.set(cacheKey, { data: formatted, ts: Date.now() })
    return NextResponse.json(formatted)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
