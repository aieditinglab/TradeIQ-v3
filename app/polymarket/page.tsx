'use client'
import { useState, useEffect } from 'react'
import { Target, RefreshCw, Bot, TrendingUp, TrendingDown, ExternalLink, Search, Clock, Zap } from 'lucide-react'

const CATEGORIES = [
  { label: 'All', slug: '' },
  { label: 'Politics', slug: 'politics' },
  { label: 'Crypto', slug: 'crypto' },
  { label: 'Sports', slug: 'sports' },
  { label: 'Economics', slug: 'economics' },
  { label: 'Science', slug: 'science' },
]

function OddsBar({ prices }: { prices: number[] }) {
  const yes = Math.max(0.01, Math.min(0.99, prices[0] || 0.5))
  const color = yes >= 0.65 ? 'var(--green)' : yes <= 0.35 ? 'var(--red)' : 'var(--amber)'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700, color }}>{(yes * 100).toFixed(0)}¢</span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase' }}>YES</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase' }}>NO</span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700, color: 'var(--text-muted)' }}>{((1 - yes) * 100).toFixed(0)}¢</span>
        </div>
      </div>
      <div style={{ height: 6, background: 'var(--surface)', borderRadius: 3, overflow: 'hidden', border: '1px solid var(--border)' }}>
        <div style={{ height: '100%', width: `${yes * 100}%`, background: `linear-gradient(to right, ${color}, ${color}99)`, borderRadius: 3, transition: 'width 0.4s ease' }} />
      </div>
    </div>
  )
}

function MarketCard({ market, onAnalyze }: { market: any; onAnalyze: (m: any) => void }) {
  const yes = market.outcomePrices?.[0] || 0.5
  const vol24h = market.volume24h || 0
  const endDate = market.endDate ? new Date(market.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
  const isHot = vol24h > 10000

  return (
    <div className="card" style={{ cursor: 'default', transition: 'border-color 0.15s, transform 0.15s', display: 'flex', flexDirection: 'column' }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-md)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = 'none' }}>
      <div style={{ marginBottom: 12, flex: 1 }}>
        <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
          {market.category && (
            <span className="pill pill-purple" style={{ fontSize: 9 }}>{market.category}</span>
          )}
          {isHot && (
            <span className="hot-badge">🔥 HOT</span>
          )}
        </div>
        <div style={{ fontSize: 13, color: '#fff', fontWeight: 500, lineHeight: 1.45 }}>{market.question}</div>
      </div>
      
      <OddsBar prices={market.outcomePrices} />
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
        <div>
          <div style={{ fontSize: 9, fontFamily: 'var(--mono)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>24h Vol</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--blue)' }}>
            ${vol24h >= 1e6 ? `${(vol24h / 1e6).toFixed(1)}M` : vol24h >= 1000 ? `${(vol24h / 1000).toFixed(1)}K` : vol24h.toFixed(0)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 9, fontFamily: 'var(--mono)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Resolves</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)' }}>{endDate}</div>
        </div>
        <div>
          <div style={{ fontSize: 9, fontFamily: 'var(--mono)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Liquidity</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            ${market.liquidity >= 1e6 ? `${(market.liquidity / 1e6).toFixed(1)}M` : market.liquidity >= 1000 ? `${(market.liquidity / 1000).toFixed(1)}K` : (market.liquidity || 0).toFixed(0)}
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
        <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => onAnalyze(market)}>
          <Bot size={11} /> AI Analysis
        </button>
        <a
          href={market.marketUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost btn-sm"
          style={{ gap: 5 }}
        >
          <ExternalLink size={11} /> Trade
        </a>
      </div>
    </div>
  )
}

function AIModal({ market, onClose }: { market: any; onClose: () => void }) {
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const yes = (market.outcomePrices?.[0] || 0.5) * 100
    const prompt = `Analyze this Polymarket prediction market using professional EV-based framework:

Market: ${market.question}
Current YES odds: ${yes.toFixed(1)}¢ (${yes.toFixed(1)}% implied probability)
Current NO odds: ${(100 - yes).toFixed(1)}¢
24h Volume: $${market.volume24h?.toLocaleString() || '0'}
Liquidity: $${market.liquidity?.toLocaleString() || '0'}
Resolves: ${market.endDate || 'TBD'}

Provide:
1. TRUE PROBABILITY ESTIMATE: What do you think the actual probability is? Why does it differ from the market?
2. FAIR VALUE: What should YES be priced at based on fundamentals/base rates?
3. EDGE IDENTIFIED: Is this market overpriced or underpriced? By how much?
4. EV CALCULATION: Expected Value if taking YES vs NO position
5. RECOMMENDED POSITION: YES or NO, position size (small/medium/large), and entry price
6. KEY CATALYSTS that could rapidly move odds
7. RESOLUTION CRITERIA to watch for
8. RISK FACTORS that could invalidate your edge

Be specific with numbers. Use base rates where applicable.`

    fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: prompt }] }),
    }).then(r => r.json()).then(d => { setResponse(d.response || d.error || 'Error'); setLoading(false) })
      .catch(() => { setResponse('Failed to get AI analysis.'); setLoading(false) })
  }, [market])

  const yes = (market.outcomePrices?.[0] || 0.5) * 100

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(3,6,11,0.88)', backdropFilter: 'blur(10px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={onClose}>
      <div className="card" style={{ maxWidth: 620, width: '100%', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
          <div style={{ flex: 1, paddingRight: 12 }}>
            <div style={{ display: 'flex', gap: 7, alignItems: 'center', marginBottom: 6 }}>
              <span className="pill pill-purple" style={{ fontSize: 9 }}>Polymarket Analysis</span>
              <span className="pill" style={{ background: 'var(--blue-dim)', color: 'var(--blue)', border: '1px solid var(--blue-border)', fontSize: 10, fontFamily: 'var(--mono)' }}>
                YES {yes.toFixed(0)}¢
              </span>
            </div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 15, color: '#fff', lineHeight: 1.35 }}>{market.question}</div>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-muted)', cursor: 'pointer', background: 'none', border: 'none', flexShrink: 0, fontSize: 18, lineHeight: 1 }}>×</button>
        </div>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 24, justifyContent: 'center' }}>
            <div className="spinner" />
            <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-muted)' }}>Calculating expected value...</span>
          </div>
        ) : (
          <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap', fontFamily: 'var(--sans)' }}>
            {response.split('\n').map((line, i) => {
              if (line.match(/^\d+\./)) return <div key={i} style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--blue)', fontWeight: 700, marginTop: 12, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{line}</div>
              if (line.match(/^[•\-]\s/)) return <div key={i} style={{ paddingLeft: 12, marginBottom: 3 }}>{line.replace(/^[•\-]\s*/, '')}</div>
              return <div key={i}>{line}</div>
            })}
          </div>
        )}
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
          <a href={market.marketUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ gap: 6 }}>
            <ExternalLink size={11} /> Trade on Polymarket
          </a>
          <button onClick={onClose} className="btn btn-ghost btn-sm">Close</button>
        </div>
      </div>
    </div>
  )
}

export default function PolymarketPage() {
  const [markets, setMarkets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [activeMarket, setActiveMarket] = useState<any>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const load = async (cat = category) => {
    setLoading(true)
    try {
      const r = await fetch(`/api/polymarket?category=${cat}&t=${Date.now()}`)
      const d = await r.json()
      if (Array.isArray(d)) { setMarkets(d); setLastUpdated(new Date()) }
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [category])
  // Auto-refresh every 45 seconds
  useEffect(() => {
    const iv = setInterval(() => load(), 45_000)
    return () => clearInterval(iv)
  }, [category])

  const filtered = markets.filter(m =>
    !search || m.question?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="page-title">Polymarket Hub</h1>
          <p className="page-sub">Live prediction market odds · AI EV analysis · Updates every 45s</p>
        </div>
        <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
          {lastUpdated && <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-faint)' }}>{lastUpdated.toLocaleTimeString()}</span>}
          <button className="btn btn-ghost btn-sm" onClick={() => load()} style={{ gap: 5 }}><RefreshCw size={12} /> Refresh</button>
        </div>
      </div>

      {/* Search + categories */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '0 0 220px' }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input" placeholder="Search markets..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 30, fontSize: 13 }} />
        </div>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {CATEGORIES.map(c => (
            <button key={c.slug} onClick={() => { setCategory(c.slug) }} className="btn btn-xs"
              style={{ background: category === c.slug ? 'rgba(167,139,250,0.15)' : undefined, color: category === c.slug ? 'var(--purple)' : undefined, borderColor: category === c.slug ? 'rgba(167,139,250,0.4)' : undefined }}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Markets grid */}
      {loading ? (
        <div className="polymarket-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
          {[...Array(9)].map((_, i) => <div key={i} className="card" style={{ height: 200, opacity: 0.4 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <Target size={32} color="var(--text-faint)" style={{ margin: '0 auto 12px' }} />
          <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No markets found</div>
        </div>
      ) : (
        <div className="polymarket-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
          {filtered.map((m, i) => <MarketCard key={m.id || i} market={m} onAnalyze={setActiveMarket} />)}
        </div>
      )}

      {activeMarket && <AIModal market={activeMarket} onClose={() => setActiveMarket(null)} />}
    </div>
  )
}
