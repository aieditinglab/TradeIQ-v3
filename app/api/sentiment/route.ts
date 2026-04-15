import { NextRequest, NextResponse } from 'next/server'

const cache = new Map<string, { data: any; ts: number }>()
const TTL = 240_000 // 4 min — Reddit rate limits

function scoreSentiment(text: string): 'bullish' | 'bearish' | 'neutral' {
  const t = text.toLowerCase()
  const bull = ['moon', 'pump', 'buy', 'long', 'bullish', 'calls', 'rocket', 'surge', 'rally', 'up', 'gain', 'beat', 'strong', 'growth', 'ath', 'squeeze', 'breakout', 'undervalued', 'accumulate', 'dip']
  const bear = ['dump', 'crash', 'sell', 'short', 'bearish', 'puts', 'drop', 'fall', 'loss', 'down', 'miss', 'weak', 'fear', 'recession', 'bubble', 'overvalued', 'exit', 'stop', 'tanking', 'collapse']
  const bs = bull.filter(w => t.includes(w)).length
  const be = bear.filter(w => t.includes(w)).length
  if (bs > be + 1) return 'bullish'
  if (be > bs + 1) return 'bearish'
  return 'neutral'
}

function extractTickers(text: string): string[] {
  const matches = text.match(/\b[A-Z]{2,5}\b/g) || []
  const skip = new Set(['I','A','IS','AT','BE','DO','IF','IN','MY','NO','OF','ON','OR','TO','UP','US','WE','DD','IMO','THE','AND','FOR','NOT','BUT','ETF','CEO','IPO','YOLO','FOMO','FUD','ATH','EOD','WSB','SPX','OTC','SEC','FED','GDP','CPI','PPI','EPS','QE','QT','HODL','DYOR','NFA','TBH','IMO'])
  return Array.from(new Set(matches.filter(m => !skip.has(m)))).slice(0, 4)
}

export async function GET(req: NextRequest) {
  const sub = req.nextUrl.searchParams.get('sub') || 'wallstreetbets'
  const cached = cache.get(sub)
  if (cached && Date.now() - cached.ts < TTL) return NextResponse.json(cached.data)

  try {
    const res = await fetch(
      `https://www.reddit.com/r/${sub}/hot.json?limit=75&raw_json=1`,
      {
        headers: {
          'User-Agent': 'TradeIQ/2.0 (market research tool)',
          'Accept': 'application/json',
        },
        next: { revalidate: 240 }
      }
    )
    if (!res.ok) throw new Error(`Reddit ${res.status}`)
    const json = await res.json()
    const posts = (json.data?.children || []).map((p: any) => {
      const d = p.data
      const fullText = `${d.title} ${d.selftext || ''}`
      return {
        id: d.id,
        title: d.title,
        score: d.score,
        upvoteRatio: d.upvote_ratio,
        comments: d.num_comments,
        sentiment: scoreSentiment(fullText),
        tickers: extractTickers(fullText),
        url: `https://reddit.com${d.permalink}`,
        created: d.created_utc,
        flair: d.link_flair_text || '',
        awards: d.total_awards_received || 0,
      }
    })

    // Aggregate tickers
    const tickerMap: Record<string, { count: number; bull: number; bear: number; score: number }> = {}
    posts.forEach((p: any) => {
      p.tickers.forEach((t: string) => {
        if (!tickerMap[t]) tickerMap[t] = { count: 0, bull: 0, bear: 0, score: 0 }
        tickerMap[t].count++
        tickerMap[t].score += p.score
        if (p.sentiment === 'bullish') tickerMap[t].bull++
        if (p.sentiment === 'bearish') tickerMap[t].bear++
      })
    })

    const trending = Object.entries(tickerMap)
      .sort(([, a], [, b]) => b.count - a.count || b.score - a.score)
      .slice(0, 20)
      .map(([ticker, data]) => ({
        ticker,
        ...data,
        sentiment: data.bull > data.bear ? 'bullish' : data.bear > data.bull ? 'bearish' : 'neutral',
        sentimentScore: Math.round(((data.bull - data.bear) / Math.max(1, data.count)) * 100),
      }))

    const bullCount = posts.filter((p: any) => p.sentiment === 'bullish').length
    const bearCount = posts.filter((p: any) => p.sentiment === 'bearish').length
    const overallSentiment = bullCount > bearCount * 1.3 ? 'bullish' : bearCount > bullCount * 1.3 ? 'bearish' : 'neutral'

    const result = {
      posts: posts.slice(0, 25),
      trending,
      meta: {
        subreddit: sub,
        totalPosts: posts.length,
        bullish: bullCount,
        bearish: bearCount,
        neutral: posts.length - bullCount - bearCount,
        overallSentiment,
        sentimentScore: Math.round((bullCount / Math.max(1, posts.length)) * 100),
        fetchedAt: Date.now(),
      }
    }
    cache.set(sub, { data: result, ts: Date.now() })
    return NextResponse.json(result)
  } catch {
    const stale = cache.get(sub)
    if (stale) return NextResponse.json(stale.data)
    return NextResponse.json({ posts: [], trending: [], meta: { overallSentiment: 'neutral', sentimentScore: 50 } })
  }
}
