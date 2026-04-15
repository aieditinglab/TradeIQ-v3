'use client'
import { useState, useEffect } from 'react'
import { BarChart2, RefreshCw, TrendingUp, TrendingDown, ExternalLink, Activity } from 'lucide-react'

const SUBS = [
  { label: 'r/wallstreetbets', slug: 'wallstreetbets', color: 'var(--red)' },
  { label: 'r/stocks', slug: 'stocks', color: 'var(--green)' },
  { label: 'r/investing', slug: 'investing', color: 'var(--blue)' },
  { label: 'r/CryptoMoonShots', slug: 'CryptoMoonShots', color: 'var(--amber)' },
  { label: 'r/Superstonk', slug: 'Superstonk', color: 'var(--purple)' },
]

function SentimentBar({ score, size = 'md' }: { score: number; size?: 'sm' | 'md' }) {
  const pct = Math.max(0, Math.min(100, score))
  const color = pct >= 60 ? 'var(--green)' : pct <= 40 ? 'var(--red)' : 'var(--amber)'
  const h = size === 'sm' ? 4 : 6
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: h, background: 'var(--surface)', borderRadius: h, overflow: 'hidden', border: '1px solid var(--border)' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: h, transition: 'width 0.4s ease' }} />
      </div>
      <span style={{ fontFamily: 'var(--mono)', fontSize: size === 'sm' ? 10 : 11, color, fontWeight: 700, minWidth: 30 }}>{pct}%</span>
    </div>
  )
}

function TickerBadge({ t }: { t: any }) {
  const isBull = t.sentiment === 'bullish'
  const isBear = t.sentiment === 'bearish'
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--surface)', border: `1px solid ${isBull ? 'var(--green-border)' : isBear ? 'var(--red-border)' : 'var(--border)'}`, borderRadius: 9, transition: 'background 0.15s' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--card-hover)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface)'}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 13, color: '#fff' }}>${t.ticker}</span>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)' }}>{t.count} mention{t.count !== 1 ? 's' : ''}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {isBull && <span className="pill pill-green" style={{ fontSize: 9 }}><TrendingUp size={8} /> Bull</span>}
        {isBear && <span className="pill pill-red" style={{ fontSize: 9 }}><TrendingDown size={8} /> Bear</span>}
        {!isBull && !isBear && <span className="pill" style={{ fontSize: 9, background: 'rgba(74,158,255,0.08)', color: 'var(--blue)', border: '1px solid rgba(74,158,255,0.2)' }}>Neutral</span>}
      </div>
    </div>
  )
}

function PostRow({ p }: { p: any }) {
  const isBull = p.sentiment === 'bullish'
  const isBear = p.sentiment === 'bearish'
  const ago = p.created ? Math.floor((Date.now() / 1000 - p.created) / 3600) : 0
  return (
    <a href={p.url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', padding: '10px 14px', borderBottom: '1px solid var(--border)', textDecoration: 'none', transition: 'background 0.12s' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--card-hover)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <div style={{ flexShrink: 0, width: 3, height: '100%', minHeight: 20, borderRadius: 2, background: isBull ? 'var(--green)' : isBear ? 'var(--red)' : 'var(--border-md)', alignSelf: 'stretch' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12.5, color: 'var(--text)', lineHeight: 1.4, marginBottom: 5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {p.title}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--green)' }}>↑{p.score?.toLocaleString()}</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)' }}>{p.comments} comments</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-faint)' }}>{ago}h ago</span>
            {p.tickers?.slice(0, 3).map((t: string) => (
              <span key={t} style={{ padding: '1px 5px', borderRadius: 4, background: 'var(--surface)', border: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)' }}>${t}</span>
            ))}
          </div>
        </div>
        <ExternalLink size={11} color="var(--text-faint)" style={{ flexShrink: 0, marginTop: 2 }} />
      </div>
    </a>
  )
}

export default function SentimentPage() {
  const [sub, setSub] = useState('wallstreetbets')
  const [data, setData] = useState<any>(null)
  const [news, setNews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const load = async (s = sub) => {
    setLoading(true)
    try {
      const [sentRes, newsRes] = await Promise.all([
        fetch(`/api/sentiment?sub=${s}&t=${Date.now()}`),
        fetch('/api/news'),
      ])
      const [sentData, newsData] = await Promise.all([sentRes.json(), newsRes.json()])
      setData(sentData)
      if (Array.isArray(newsData)) setNews(newsData.slice(0, 12))
      setLastUpdated(new Date())
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load(sub) }, [sub])
  // Auto refresh every 4 minutes
  useEffect(() => {
    const iv = setInterval(() => load(sub), 240_000)
    return () => clearInterval(iv)
  }, [sub])

  const meta = data?.meta || {}
  const trending = data?.trending || []
  const posts = data?.posts || []
  const sentScore = meta.sentimentScore || 50
  const sentColor = sentScore >= 60 ? 'var(--green)' : sentScore <= 40 ? 'var(--red)' : 'var(--amber)'
  const sentLabel = sentScore >= 65 ? 'Extreme Greed' : sentScore >= 55 ? 'Greed' : sentScore <= 35 ? 'Extreme Fear' : sentScore <= 45 ? 'Fear' : 'Neutral'

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="page-title">Sentiment Feed</h1>
          <p className="page-sub">Reddit crowd intelligence · Real-time market mood · Auto-refreshes every 4 min</p>
        </div>
        <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
          {lastUpdated && <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-faint)' }}>{lastUpdated.toLocaleTimeString()}</span>}
          <button className="btn btn-ghost btn-sm" onClick={() => load(sub)} style={{ gap: 5 }}><RefreshCw size={12} /> Refresh</button>
        </div>
      </div>

      {/* Subreddit tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 18, flexWrap: 'wrap' }}>
        {SUBS.map(s => (
          <button key={s.slug} onClick={() => setSub(s.slug)} className="btn btn-xs"
            style={{ background: sub === s.slug ? `rgba(${s.color.includes('green') ? '5,217,138' : s.color.includes('red') ? '240,69,90' : s.color.includes('blue') ? '74,158,255' : s.color.includes('amber') ? '245,166,35' : '167,139,250'},0.12)` : undefined, color: sub === s.slug ? s.color : undefined, borderColor: sub === s.slug ? s.color : undefined }}>
            {s.label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><div className="spinner" /></div>
      ) : (
        <>
          {/* Sentiment overview */}
          <div className="g4" style={{ marginBottom: 16 }}>
            {[
              { label: 'Overall Sentiment', value: sentLabel, sub: `${sentScore}/100 score`, color: sentColor },
              { label: 'Bullish Posts', value: `${meta.bullish || 0}`, sub: `${Math.round(((meta.bullish || 0) / Math.max(1, meta.totalPosts)) * 100)}% of feed`, color: 'var(--green)' },
              { label: 'Bearish Posts', value: `${meta.bearish || 0}`, sub: `${Math.round(((meta.bearish || 0) / Math.max(1, meta.totalPosts)) * 100)}% of feed`, color: 'var(--red)' },
              { label: 'Posts Scanned', value: `${meta.totalPosts || 0}`, sub: `r/${sub}`, color: 'var(--blue)' },
            ].map(({ label, value, sub: subLabel, color }) => (
              <div key={label} className="stat-card">
                <div className="stat-label">{label}</div>
                <div className="stat-value" style={{ color, fontSize: 20 }}>{value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, fontFamily: 'var(--mono)' }}>{subLabel}</div>
              </div>
            ))}
          </div>

          {/* Sentiment bar */}
          {meta.totalPosts > 0 && (
            <div className="card" style={{ marginBottom: 16, padding: '14px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <div className="section-label" style={{ margin: 0 }}>Market Mood</div>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: sentColor, fontWeight: 700 }}>{sentLabel}</span>
              </div>
              <SentimentBar score={sentScore} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--red)' }}>EXTREME FEAR</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-faint)' }}>NEUTRAL</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--green)' }}>EXTREME GREED</span>
              </div>
            </div>
          )}

          <div className="g2" style={{ marginBottom: 16 }}>
            {/* Trending tickers */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 7 }}>
                <Activity size={13} color="var(--blue)" />
                <div className="section-label" style={{ margin: 0 }}>Trending Tickers on r/{sub}</div>
              </div>
              <div style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 320, overflowY: 'auto' }}>
                {trending.length > 0 ? trending.map((t: any) => <TickerBadge key={t.ticker} t={t} />)
                  : <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No trending tickers found</div>}
              </div>
            </div>

            {/* Hot posts */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 7 }}>
                <BarChart2 size={13} color="var(--amber)" />
                <div className="section-label" style={{ margin: 0 }}>Hot Posts</div>
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {posts.slice(0, 15).map((p: any) => <PostRow key={p.id} p={p} />)}
              </div>
            </div>
          </div>

          {/* Market news */}
          {news.length > 0 && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                <div className="section-label" style={{ margin: 0 }}>Market News</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }} className="news-grid">
                {news.map((a: any, i: number) => (
                  <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', padding: '10px 16px', borderBottom: '1px solid var(--border)', borderRight: i % 2 === 0 ? '1px solid var(--border)' : 'none', textDecoration: 'none', transition: 'background 0.12s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--card-hover)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                    <div style={{ display: 'flex', gap: 9 }}>
                      {a.image && <img src={a.image} alt="" style={{ width: 48, height: 34, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} onError={e => (e.target as HTMLImageElement).style.display = 'none'} />}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.headline}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--mono)', marginTop: 3 }}>{a.source}</div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
