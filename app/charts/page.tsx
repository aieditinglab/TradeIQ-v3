'use client'
import { useState, useEffect, Suspense, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, TrendingUp, TrendingDown, Bot, RefreshCw, BarChart2 } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ComposedChart, Line } from 'recharts'
import Link from 'next/link'

const PERIODS = [
  { label: '1W', days: 7, resolution: 'D' },
  { label: '1M', days: 30, resolution: 'D' },
  { label: '3M', days: 90, resolution: 'D' },
]
const POPULAR = ['AAPL', 'NVDA', 'TSLA', 'MSFT', 'META', 'AMD', 'COIN', 'SPY', 'QQQ', 'PLTR']
const CRYPTO = ['BTC', 'ETH', 'SOL']

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const up = d.close >= d.open
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border-strong)', borderRadius: 10, padding: '11px 14px', fontFamily: 'var(--mono)', fontSize: 11, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 7, fontSize: 10 }}>{d.date}</div>
      <div style={{ color: '#fff', fontWeight: 600, fontSize: 13, marginBottom: 5 }}>
        ${d.close?.toFixed(d.close < 1 ? 4 : 2)}
        <span style={{ marginLeft: 6, fontSize: 11, color: up ? 'var(--green)' : 'var(--red)' }}>
          {up ? '▲' : '▼'} {Math.abs(((d.close - d.open) / d.open) * 100).toFixed(2)}%
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 14px', fontSize: 10 }}>
        <span style={{ color: 'var(--text-muted)' }}>Open</span><span style={{ color: 'var(--text)' }}>${d.open?.toFixed(2)}</span>
        <span style={{ color: 'var(--green)' }}>High</span><span style={{ color: 'var(--green)' }}>${d.high?.toFixed(2)}</span>
        <span style={{ color: 'var(--red)' }}>Low</span><span style={{ color: 'var(--red)' }}>${d.low?.toFixed(2)}</span>
        {d.volume > 0 && <><span style={{ color: 'var(--text-muted)' }}>Vol</span><span style={{ color: 'var(--text)' }}>{d.volume >= 1e6 ? `${(d.volume / 1e6).toFixed(1)}M` : `${(d.volume / 1e3).toFixed(0)}K`}</span></>}
      </div>
    </div>
  )
}

function ChartsContent() {
  const params = useSearchParams()
  const [symbol, setSymbol] = useState(params.get('symbol') || 'AAPL')
  const [input, setInput] = useState(params.get('symbol') || 'AAPL')
  const [periodIdx, setPeriodIdx] = useState(1)
  const [chartData, setChartData] = useState<any[]>([])
  const [quote, setQuote] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const load = useCallback(async (sym: string) => {
    setLoading(true); setError('')
    try {
      const period = PERIODS[periodIdx]
      const [cr, qr] = await Promise.all([
        fetch(`/api/chart?symbol=${sym}&resolution=${period.resolution}&days=${period.days}`),
        fetch(`/api/quote?symbol=${sym}`)
      ])
      const [cd, qd] = await Promise.all([cr.json(), qr.json()])
      if (cd.error) setError(cd.error)
      else if (Array.isArray(cd) && cd.length > 0) {
        setChartData(cd)
        setLastUpdated(new Date())
      }
      if (qd.c > 0) setQuote(qd)
      else {
        // Try crypto
        const cryptoMap: Record<string, string> = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana' }
        const id = cryptoMap[sym.toUpperCase()]
        if (id) {
          const cr2 = await fetch(`/api/crypto?ids=${id}`)
          const cd2 = await cr2.json()
          if (Array.isArray(cd2) && cd2[0]) setQuote({ c: cd2[0].current_price, dp: cd2[0].price_change_percentage_24h, h: cd2[0].high_24h, l: cd2[0].low_24h, o: cd2[0].current_price * 0.99, pc: cd2[0].current_price })
        }
      }
    } catch { setError('Failed to load data') }
    setLoading(false)
  }, [periodIdx])

  useEffect(() => { load(symbol) }, [symbol, periodIdx])

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const iv = setInterval(() => load(symbol), 300_000)
    return () => clearInterval(iv)
  }, [symbol, load])

  const select = (s: string) => { setSymbol(s); setInput(s) }

  const slice = chartData.slice(-PERIODS[periodIdx].days)
  const first = slice[0]?.close || 0
  const last = slice[slice.length - 1]?.close || 0
  const pct = first ? ((last - first) / first) * 100 : 0
  const isUp = pct >= 0
  const strokeColor = isUp ? 'var(--green)' : 'var(--red)'
  const fillId = isUp ? 'greenGrad' : 'redGrad'

  const minY = Math.min(...slice.map(d => d.low || d.close)) * 0.998
  const maxY = Math.max(...slice.map(d => d.high || d.close)) * 1.002

  return (
    <div className="fade-up" style={{ height: 'calc(100vh - var(--header-h) - 56px)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Header */}
      <div style={{ flexShrink: 0, marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="page-title">Charts</h1>
          <p className="page-sub">Powered by Finnhub · Refreshes every 5 min · 60 calls/min free</p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {POPULAR.map(s => (
            <button key={s} onClick={() => select(s)} className="btn btn-xs" style={{ background: symbol === s ? 'rgba(5,217,138,0.12)' : undefined, color: symbol === s ? 'var(--green)' : undefined, borderColor: symbol === s ? 'var(--green)' : undefined }}>
              {s}
            </button>
          ))}
          {CRYPTO.map(s => (
            <button key={s} onClick={() => select(s)} className="btn btn-xs" style={{ background: symbol === s ? 'rgba(74,158,255,0.12)' : undefined, color: symbol === s ? 'var(--blue)' : undefined, borderColor: symbol === s ? 'var(--blue)' : undefined }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Search + price bar */}
      <div style={{ flexShrink: 0, display: 'flex', gap: 12, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 7, flex: '0 0 auto' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={13} style={{ position: 'absolute', left: 10, color: 'var(--text-muted)' }} />
            <input className="input" value={input} onChange={e => setInput(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && select(input)}
              placeholder="Symbol..." style={{ paddingLeft: 30, width: 130, fontSize: 13 }} />
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => select(input)}>Load</button>
          <button className="btn btn-ghost btn-sm" onClick={() => load(symbol)} title="Refresh"><RefreshCw size={12} /></button>
        </div>

        {quote && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 22, color: '#fff', letterSpacing: '-0.01em' }}>
                ${quote.c?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 }}>
                <span className={`pill ${pct >= 0 ? 'pill-green' : 'pill-red'}`}>
                  {pct >= 0 ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                  {pct >= 0 ? '+' : ''}{pct.toFixed(2)}% ({PERIODS[periodIdx].label})
                </span>
                <span className={`pill ${quote.dp >= 0 ? 'pill-green' : 'pill-red'}`}>
                  {quote.dp >= 0 ? '+' : ''}{quote.dp?.toFixed(2)}% today
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)' }}>
              <span>O: <span style={{ color: 'var(--text)' }}>${quote.o?.toFixed(2)}</span></span>
              <span>H: <span style={{ color: 'var(--green)' }}>${quote.h?.toFixed(2)}</span></span>
              <span>L: <span style={{ color: 'var(--red)' }}>${quote.l?.toFixed(2)}</span></span>
              <span>PC: <span style={{ color: 'var(--text-muted)' }}>${quote.pc?.toFixed(2)}</span></span>
            </div>
          </div>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 5 }}>
          {PERIODS.map((p, i) => (
            <button key={p.label} onClick={() => setPeriodIdx(i)} className="btn btn-xs"
              style={{ background: periodIdx === i ? 'var(--green)' : undefined, color: periodIdx === i ? '#000' : undefined, fontWeight: periodIdx === i ? 700 : undefined }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="card" style={{ flex: 1, padding: '16px 8px 8px', minHeight: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="spinner" />
          </div>
        ) : error ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <BarChart2 size={28} color="var(--text-faint)" />
            <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center' }}>{error}</div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={slice} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--green)" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="var(--green)" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="redGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--red)" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="var(--red)" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,185,255,0.05)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontFamily: 'var(--mono)', fontSize: 10, fill: 'var(--text-faint)' }}
                tickLine={false} axisLine={false}
                tickFormatter={v => { const d = new Date(v); return `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}` }} />
              <YAxis domain={[minY, maxY]} tick={{ fontFamily: 'var(--mono)', fontSize: 10, fill: 'var(--text-faint)' }}
                tickLine={false} axisLine={false} width={60}
                tickFormatter={v => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v.toFixed(v < 10 ? 3 : 2)}`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="close" stroke={strokeColor} strokeWidth={1.5}
                fill={`url(#${fillId})`} dot={false} activeDot={{ r: 4, fill: strokeColor }} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom actions */}
      {!loading && !error && quote && (
        <div style={{ flexShrink: 0, display: 'flex', gap: 8, marginTop: 10 }}>
          <Link href={`/ai?symbol=${symbol}`} className="btn btn-outline btn-sm" style={{ gap: 6, textDecoration: 'none' }}>
            <Bot size={12} /> AI Analysis of {symbol}
          </Link>
          {lastUpdated && (
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-faint)', display: 'flex', alignItems: 'center', marginLeft: 'auto' }}>
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default function ChartsPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>}>
      <ChartsContent />
    </Suspense>
  )
}
