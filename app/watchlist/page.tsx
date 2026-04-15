'use client'
import { useState, useEffect } from 'react'
import { Star, Plus, Trash2, TrendingUp, TrendingDown, RefreshCw, Bot, LineChart } from 'lucide-react'
import Link from 'next/link'
import { getSession } from '@/lib/auth'
import { WatchlistStorage } from '@/lib/storage'

const CRYPTO_MAP: Record<string, string> = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', DOGE: 'dogecoin', BNB: 'binancecoin', AVAX: 'avalanche-2', MATIC: 'matic-network', LINK: 'chainlink', UNI: 'uniswap', ADA: 'cardano' }

interface WatchItem { symbol: string; price: number; pct: number; change: number; high: number; low: number; type: 'stock' | 'crypto'; volume?: number }

function fmt(n: number) {
  if (!n && n !== 0) return '—'
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`
  if (n < 0.01) return `$${n.toFixed(6)}`
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function WatchlistPage() {
  const [userId, setUserId] = useState('')
  const [list, setList] = useState<string[]>([])
  const [quotes, setQuotes] = useState<Record<string, WatchItem>>({})
  const [loading, setLoading] = useState(true)
  const [addInput, setAddInput] = useState('')
  const [addError, setAddError] = useState('')
  const [addLoading, setAddLoading] = useState(false)

  useEffect(() => {
    const session = getSession()
    if (session) {
      setUserId(session.id)
      setList(WatchlistStorage.get(session.id))
    }
  }, [])

  useEffect(() => {
    if (userId && list.length >= 0) {
      WatchlistStorage.set(userId, list)
      if (list.length > 0) fetchAll()
      else setLoading(false)
    }
  }, [list, userId])

  const fetchAll = async () => {
    setLoading(true)
    const stockSymbols = list.filter(s => !CRYPTO_MAP[s])
    const cryptoSymbols = list.filter(s => CRYPTO_MAP[s])
    const results: Record<string, WatchItem> = {}

    await Promise.all([
      ...stockSymbols.map(async s => {
        try {
          const r = await fetch(`/api/quote?symbol=${s}`)
          const d = await r.json()
          if (d.c > 0) results[s] = { symbol: s, price: d.c, pct: d.dp, change: d.d, high: d.h, low: d.l, type: 'stock' }
        } catch {}
      }),
      (async () => {
        if (cryptoSymbols.length === 0) return
        try {
          const ids = cryptoSymbols.map(s => CRYPTO_MAP[s]).join(',')
          const r = await fetch(`/api/crypto?ids=${ids}`)
          const d = await r.json()
          if (Array.isArray(d)) {
            d.forEach((c: any) => {
              const sym = Object.entries(CRYPTO_MAP).find(([, id]) => id === c.id)?.[0]
              if (sym) results[sym] = { symbol: sym, price: c.current_price, pct: c.price_change_percentage_24h, change: c.price_change_24h, high: c.high_24h, low: c.low_24h, type: 'crypto', volume: c.total_volume }
            })
          }
        } catch {}
      })(),
    ])
    setQuotes(results)
    setLoading(false)
  }

  const addSymbol = async () => {
    const s = addInput.toUpperCase().trim()
    if (!s) return
    if (list.includes(s)) { setAddError(`${s} is already in your watchlist`); return }
    setAddError('')
    setAddLoading(true)
    // Validate by fetching
    try {
      const r = await fetch(`/api/quote?symbol=${s}`)
      const d = await r.json()
      if (d.c > 0 || CRYPTO_MAP[s]) {
        setList(l => [...l, s])
        setAddInput('')
      } else {
        const cryptoR = await fetch(`/api/crypto?ids=${CRYPTO_MAP[s] || s.toLowerCase()}`)
        const cryptoD = await cryptoR.json()
        if (Array.isArray(cryptoD) && cryptoD.length > 0) {
          setList(l => [...l, s])
          setAddInput('')
        } else {
          setAddError(`Could not find "${s}". Check the symbol.`)
        }
      }
    } catch { setAddError('Network error. Try again.') }
    setAddLoading(false)
  }

  const remove = (s: string) => setList(l => l.filter(x => x !== s))

  const sortedItems = list.map(s => quotes[s]).filter(Boolean).sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))

  return (
    <div className="fade-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="page-title">Watchlist</h1>
          <p className="page-sub">Your personal tracker across stocks and crypto</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={fetchAll} style={{ gap: 6 }}><RefreshCw size={12} /> Refresh</button>
      </div>

      {/* Add symbol */}
      <div className="card" style={{ marginBottom: 16, padding: 16 }}>
        <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
          <input className="input" placeholder="Add symbol — AAPL, BTC, ETH, SOL..." value={addInput}
            onChange={e => { setAddInput(e.target.value.toUpperCase()); setAddError('') }}
            onKeyDown={e => e.key === 'Enter' && addSymbol()}
            style={{ flex: 1, minWidth: 200, fontSize: 13 }} />
          <button className="btn btn-primary btn-sm" onClick={addSymbol} disabled={addLoading || !addInput.trim()} style={{ gap: 6 }}>
            {addLoading ? <div className="spinner" style={{ width: 12, height: 12 }} /> : <Plus size={14} />} Add
          </button>
        </div>
        {addError && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--red)', fontFamily: 'var(--mono)' }}>{addError}</div>}
      </div>

      {/* Table */}
      {list.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <Star size={32} color="var(--text-faint)" style={{ margin: '0 auto 14px' }} />
          <div style={{ fontFamily: 'var(--display)', fontWeight: 600, fontSize: 16, color: 'var(--text-muted)', marginBottom: 6 }}>Your watchlist is empty</div>
          <div style={{ fontSize: 13, color: 'var(--text-faint)' }}>Add stocks or crypto above to start tracking</div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-scroll">
            <table className="tbl" style={{ minWidth: 580 }}>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th style={{ textAlign: 'right' }}>Price</th>
                  <th style={{ textAlign: 'right' }}>24h Change</th>
                  <th style={{ textAlign: 'right' }}>High</th>
                  <th style={{ textAlign: 'right' }}>Low</th>
                  <th style={{ textAlign: 'right' }}>Type</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map(sym => {
                  const q = quotes[sym]
                  const up = q ? (q.pct || 0) >= 0 : true
                  return (
                    <tr key={sym}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                          <div style={{ width: 30, height: 30, borderRadius: 8, background: q ? (up ? 'var(--green-dim)' : 'var(--red-dim)') : 'var(--surface)', border: `1px solid ${q ? (up ? 'var(--green-border)' : 'var(--red-border)') : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            {q ? (up ? <TrendingUp size={12} color="var(--green)" /> : <TrendingDown size={12} color="var(--red)" />) : <div className="spinner" style={{ width: 12, height: 12 }} />}
                          </div>
                          <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 13, color: '#fff' }}>{sym}</div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: 13 }}>{q ? fmt(q.price) : '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        {q ? <span className={`pill ${up ? 'pill-green' : 'pill-red'}`} style={{ marginLeft: 'auto' }}>
                          {up ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                          {up ? '+' : ''}{q.pct?.toFixed(2)}%
                        </span> : '—'}
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--green)' }}>{q ? fmt(q.high) : '—'}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--red)' }}>{q ? fmt(q.low) : '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={`pill ${q?.type === 'crypto' ? 'pill-blue' : 'pill-amber'}`}>{q?.type || '...'}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 5, justifyContent: 'flex-end' }}>
                          <Link href={`/ai?symbol=${sym}`} className="btn btn-ghost btn-xs" style={{ gap: 4, textDecoration: 'none' }}><Bot size={10} />AI</Link>
                          <Link href={`/charts?symbol=${sym}`} className="btn btn-ghost btn-xs" style={{ gap: 4, textDecoration: 'none' }}><LineChart size={10} /></Link>
                          <button className="btn btn-ghost btn-xs" onClick={() => remove(sym)} style={{ color: 'var(--red)' }}><Trash2 size={10} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
