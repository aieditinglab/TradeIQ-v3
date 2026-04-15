import { NextRequest, NextResponse } from 'next/server'

const cache = new Map<string, { data: any; ts: number }>()
const TTL = 180_000 // 3 min cache

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get('symbol') || ''
  const key = symbol || 'general'
  const cached = cache.get(key)
  if (cached && Date.now() - cached.ts < TTL) return NextResponse.json(cached.data)

  const key2 = process.env.FINNHUB_KEY
  try {
    const today = new Date()
    const from = new Date(today.getTime() - 7 * 86400_000).toISOString().split('T')[0]
    const to = today.toISOString().split('T')[0]
    const url = symbol
      ? `https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${from}&to=${to}&token=${key2}`
      : `https://finnhub.io/api/v1/news?category=general&minId=0&token=${key2}`
    const res = await fetch(url, { next: { revalidate: 180 } })
    if (!res.ok) throw new Error(`Finnhub ${res.status}`)
    const data = await res.json()
    const articles = (Array.isArray(data) ? data : []).slice(0, 30)
    cache.set(key, { data: articles, ts: Date.now() })
    return NextResponse.json(articles)
  } catch {
    const stale = cache.get(key)
    if (stale) return NextResponse.json(stale.data)
    return NextResponse.json([])
  }
}
