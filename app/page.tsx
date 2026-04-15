'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { TrendingUp, TrendingDown, Bot, RefreshCw, Flame, Target, BarChart2, ArrowUpRight, Zap } from 'lucide-react'

const STOCK_SYMBOLS = ['SPY', 'QQQ', 'AAPL', 'NVDA', 'TSLA', 'MSFT', 'META', 'AMD', 'COIN', 'PLTR']
const CRYPTO_IDS = 'bitcoin,ethereum,solana,dogecoin,bonk'

function fmt(n: number, decimals = 2) {
  if (!n) return '—'
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n < 0.01) return `$${n.toFixed(6)}`
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`
}

function Pct({ v }: { v: number }) {
  const up = v >= 0
  return (
    <span className={`pill ${up ? 'pill-green' : 'pill-red'}`}>
      {up ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
      {up ? '+' : ''}{v?.toFixed(2)}%
    </span>
  )
}

function AssetRow({ symbol, price, pct, img }: { symbol: string; price: string; pct: number; img?: string }) {
  const up = pct >= 0
  return (
    <Link href={`/charts?symbol=${symbol}`} style={{ textDecoration: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 14px', borderRadius: 9, transition: 'background 0.15s', cursor: 'pointer' }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--card-hover)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: img ? 'transparent' : up ? 'var(--green-dim)' : 'var(--red-dim)', border: img ? 'none' : `1px solid ${up ? 'var(--green-border)' : 'var(--red-border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
            {img ? <img src={img} alt={symbol} style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} onError={e => (e.target as HTMLImageElement).style.display = 'none'} />
              : up ? <TrendingUp size={13} color="var(--green)" /> : <TrendingDown size={13} color="var(--red)" />}
          </div>
          <div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 13, color: '#fff' }}>{symbol}</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{price}</div>
          </div>
        </div>
        <Pct v={pct} />
      </div>
    </Link>
  )
}

function NewsCard({ article }: { article: any }) {
  const date = article.datetime ? new Date(article.datetime * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''
  return (
    <a href={article.url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textDecoration: 'none', padding: '10px 0', borderBottom: '1px solid var(--border)' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '0.7'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '1'}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        {article.image && <img src={article.image} alt="" style={{ width: 50, height: 36, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} onError={e => (e.target as HTMLImageElement).style.display = 'none'} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12.5, color: 'var(--text)', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{article.headline}</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--mono)', marginTop: 3 }}>{article.source} · {date}</div>
        </div>
        <ArrowUpRight size={12} color="var(--text-faint)" style={{ flexShrink: 0, marginTop: 2 }} />
      </div>
    </a>
  )
}

export default function Dashboard() {
  const [stocks, setStocks] = useState<Record<string, any>>({})
  const [crypto, setCrypto] = useState<any[]>([])
  const [news, setNews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [time, setTime] = useState(new Date())

  const load = useCallback(async () => {
    try {
      const [stockResults, cryptoData, newsData] = await Promise.all([
        Promise.all(STOCK_SYMBOLS.map(s => fetch(`/api/quote?symbol=${s}`).then(r => r.json()).then(d => [s, d]))),
        fetch(`/api/crypto?ids=${CRYPTO_IDS}`).then(r => r.json()),
        fetch('/api/news').then(r => r.json()),
      ])
      setStocks(Object.fromEntries(stockResults))
      if (Array.isArray(cryptoData)) setCrypto(cryptoData)
      if (Array.isArray(newsData)) setNews(newsData.slice(0, 8))
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
    const di = setInterval(load, 30000)
    const ti = setInterval(() => setTime(new Date()), 1000)
    return () => { clearInterval(di); clearInterval(ti) }
  }, [load])

  const gainers = STOCK_SYMBOLS.map(s => ({ symbol: s, ...stocks[s] })).filter(s => s.dp > 0).sort((a, b) => b.dp - a.dp).slice(0, 3)
  const losers = STOCK_SYMBOLS.map(s => ({ symbol: s, ...stocks[s] })).filter(s => s.dp < 0).sort((a, b) => a.dp - b.dp).slice(0, 3)

  const NAV_CARDS = [
    { href: '/ai', icon: Bot, label: 'AI Analyst', sub: 'Trade analysis in seconds', rgb: '74,158,255', color: 'var(--blue)' },
    { href: '/memecoins', icon: Flame, label: 'Memecoin Radar', sub: 'Early detection engine', rgb: '245,166,35', color: 'var(--amber)' },
    { href: '/polymarket', icon: Target, label: 'Polymarket Hub', sub: 'Prediction market odds', rgb: '167,139,250', color: 'var(--purple)' },
    { href: '/sentiment', icon: BarChart2, label: 'Sentiment Feed', sub: 'Reddit + news signals', rgb: '240,69,90', color: 'var(--red)' },
  ]

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', marginBottom: 4, letterSpacing: '0.06em' }}>
            {time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · {time.toLocaleTimeString()}
          </div>
          <h1 className="page-title">Command Center</h1>
          <p className="page-sub">Real-time data across stocks, crypto, memecoins & prediction markets</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button className="btn btn-ghost btn-sm" onClick={load} style={{ gap: 6 }}><RefreshCw size={12} /> Refresh</button>
          <Link href="/ai" className="btn btn-primary btn-sm" style={{ gap: 6, textDecoration: 'none' }}><Bot size={12} /> Ask AI</Link>
        </div>
      </div>

      {/* Quick nav */}
      <div className="g4" style={{ marginBottom: 18 }}>
        {NAV_CARDS.map(({ href, icon: Icon, label, sub, rgb, color }) => (
          <Link key={href} href={href} style={{ textDecoration: 'none' }}>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderTop: `2px solid rgba(${rgb},0.55)`, borderRadius: 'var(--radius-lg)', padding: '15px 16px', cursor: 'pointer', transition: 'all 0.15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--card-hover)'; (e.currentTarget as HTMLElement).style.borderTopColor = `rgba(${rgb},1)` }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--card)'; (e.currentTarget as HTMLElement).style.borderTopColor = `rgba(${rgb},0.55)` }}>
              <Icon size={17} color={color} style={{ marginBottom: 9 }} />
              <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 13, color: '#fff', marginBottom: 2 }}>{label}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Main data grid */}
      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 280px', gap: 14, marginBottom: 14 }}>
        {/* Stocks */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="section-label" style={{ margin: 0 }}>US Stocks</div>
            <Link href="/charts" style={{ fontSize: 10, color: 'var(--green)', fontFamily: 'var(--mono)', textDecoration: 'none' }}>Charts →</Link>
          </div>
          <div style={{ padding: '4px 2px' }}>
            {loading
              ? <div style={{ padding: 28, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
              : STOCK_SYMBOLS.slice(0, 7).map(s => (
                <AssetRow key={s} symbol={s} price={fmt(stocks[s]?.c)} pct={stocks[s]?.dp || 0} />
              ))}
          </div>
        </div>

        {/* Crypto */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="section-label" style={{ margin: 0 }}>Crypto</div>
            <Link href="/ai" style={{ fontSize: 10, color: 'var(--blue)', fontFamily: 'var(--mono)', textDecoration: 'none' }}>Analyze →</Link>
          </div>
          <div style={{ padding: '4px 2px' }}>
            {crypto.length === 0
              ? <div style={{ padding: 28, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
              : crypto.map((c: any) => (
                <AssetRow key={c.id} symbol={c.symbol?.toUpperCase()} price={fmt(c.current_price)} pct={c.price_change_percentage_24h || 0} img={c.image} />
              ))}
          </div>
        </div>

        {/* Movers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', flex: 1 }}>
            <div style={{ padding: '11px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <TrendingUp size={12} color="var(--green)" />
              <div className="section-label" style={{ margin: 0, color: 'var(--green)' }}>Top Gainers</div>
            </div>
            <div style={{ padding: '4px 2px' }}>
              {gainers.map(s => <AssetRow key={s.symbol} symbol={s.symbol} price={fmt(s.c)} pct={s.dp || 0} />)}
            </div>
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden', flex: 1 }}>
            <div style={{ padding: '11px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <TrendingDown size={12} color="var(--red)" />
              <div className="section-label" style={{ margin: 0, color: 'var(--red)' }}>Top Losers</div>
            </div>
            <div style={{ padding: '4px 2px' }}>
              {losers.map(s => <AssetRow key={s.symbol} symbol={s.symbol} price={fmt(s.c)} pct={s.dp || 0} />)}
            </div>
          </div>
        </div>
      </div>

      {/* News */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div className="section-label" style={{ margin: 0 }}>Market News</div>
          <Link href="/sentiment" style={{ fontSize: 10, color: 'var(--green)', fontFamily: 'var(--mono)', textDecoration: 'none' }}>Sentiment →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }} className="news-grid">
          {news.map((a, i) => <NewsCard key={i} article={a} />)}
        </div>
      </div>
    </div>
  )
}
