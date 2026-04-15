import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || ''
  if (!q) return NextResponse.json([])
  try {
    const res = await fetch(`https://finnhub.io/api/v1/search?q=${encodeURIComponent(q)}&token=${process.env.FINNHUB_KEY}`)
    const data = await res.json()
    const results = (data.result || [])
      .filter((r: any) => r.type === 'Common Stock' && r.symbol && !r.symbol.includes('.'))
      .slice(0, 8)
      .map((r: any) => ({ symbol: r.symbol, description: r.description }))
    return NextResponse.json(results)
  } catch {
    return NextResponse.json([])
  }
}
