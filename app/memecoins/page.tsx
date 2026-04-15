'use client'
import { useState, useEffect } from 'react'
import { Flame, RefreshCw, ExternalLink, TrendingUp, TrendingDown, AlertTriangle, Clock } from 'lucide-react'

const CHAINS = [
  { label: '🟣 Solana', slug: 'solana' },
  { label: '🟡 BSC', slug: 'bsc' },
  { label: '🔵 Ethereum', slug: 'ethereum' },
]

function fmt(n: number) {
  if (!n) return '$0'
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`
  if (n < 0.000001) return `$${n.toFixed(9)}`
  if (n < 0.001) return `$${n.toFixed(6)}`
  return `$${n.toFixed(4)}`
}

function Pct({ v }: { v: number }) {
  if (v === null || v === undefined) return <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--mono)', fontSize: 11 }}>—</span>
  const up = v >= 0
  return (
    <span className={`pill ${up ? 'pill-green' : 'pill-red'}`} style={{ fontSize: 10 }}>
      {up ? <TrendingUp size={8} /> : <TrendingDown size={8} />}
      {up ? '+' : ''}{v?.toFixed(1)}%
    </span>
  )
}

function HotScore({ score }: { score: number }) {
  const color = score >= 8 ? '#ff4444' : score >= 6 ? 'var(--amber)' : score >= 4 ? 'var(--blue)' : 'var(--text-muted)'
  const flames = score >= 8 ? '🔥🔥' : score >= 6 ? '🔥' : '·'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ fontSize: 11 }}>{flames}</span>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color, fontWeight: 700 }}>{score}/10</span>
    </div>
  )
}

export default function MemecoinPage() {
  const [chain, setChain] = useState('solana')
  const [data, setData] = useState<{ pairs: any[]; newTokens: any[] }>({ pairs: [], newTokens: [] })
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState<'hotScore' | 'volume24h' | 'priceChange1h' | 'liquidity'>('hotScore')
  const [onlyHot, setOnlyHot] = useState(false)
  const [minLiq, setMinLiq] = useState('')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const load = async (c = chain) => {
    setLoading(true)
    try {
      const r = await fetch(`/api/memecoins?chain=${c}&t=${Date.now()}`)
      const d = await r.json()
      setData(d)
      setLastUpdated(new Date())
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load(chain) }, [chain])
  useEffect(() => {
    const iv = setInterval(() => load(chain), 20_000)
    return () => clearInterval(iv)
  }, [chain])

  const filtered = data.pairs
    .filter(p => {
      if (onlyHot && p.hotScore < 6) return false
      if (minLiq && p.liquidity < parseFloat(minLiq) * 1000) return false
      return true
    })
    .sort((a, b) => {
      if (sort === 'hotScore') return b.hotScore - a.hotScore
      if (sort === 'volume24h') return b.volume24h - a.volume24h
      if (sort === 'priceChange1h') return Math.abs(b.priceChange1h) - Math.abs(a.priceChange1h)
      if (sort === 'liquidity') return b.liquidity - a.liquidity
      return 0
    })

  const hotTokens = filtered.filter(p => p.hotScore >= 7)

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="page-title">Memecoin Radar</h1>
          <p className="page-sub">DexScreener live data · AI pattern scoring · Refreshes every 20s</p>
        </div>
        <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
          {lastUpdated && <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-faint)' }}>{lastUpdated.toLocaleTimeString()}</span>}
          <button className="btn btn-ghost btn-sm" onClick={() => load(chain)} style={{ gap: 5 }}><RefreshCw size={12} /> Refresh</button>
        </div>
      </div>

      {/* Chain tabs + filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        {CHAINS.map(c => (
          <button key={c.slug} onClick={() => setChain(c.slug)} className={`btn btn-sm ${chain === c.slug ? 'btn-primary' : 'btn-ghost'}`}>
            {c.label}
          </button>
        ))}
        <div className="divider" style={{ width: 1, height: 24, margin: '0 4px' }} />
        <button onClick={() => setOnlyHot(h => !h)} className="btn btn-sm" style={{ gap: 6, background: onlyHot ? 'rgba(245,166,35,0.15)' : undefined, color: onlyHot ? 'var(--amber)' : undefined, borderColor: onlyHot ? 'rgba(245,166,35,0.4)' : undefined }}>
          🔥 Hot Only {onlyHot && '✓'}
        </button>
        <select value={sort} onChange={e => setSort(e.target.value as any)} style={{ background: 'var(--card)', border: '1px solid var(--border-md)', borderRadius: 8, padding: '5px 10px', color: 'var(--text)', fontSize: 12, fontFamily: 'var(--sans)', cursor: 'pointer', outline: 'none' }}>
          <option value="hotScore">Sort: Hot Score</option>
          <option value="volume24h">Sort: 24h Volume</option>
          <option value="priceChange1h">Sort: 1h Move</option>
          <option value="liquidity">Sort: Liquidity</option>
        </select>
        <input
          className="input"
          placeholder="Min liq ($K)..."
          value={minLiq}
          onChange={e => setMinLiq(e.target.value)}
          style={{ width: 120, fontSize: 12 }}
        />
      </div>

      {/* Hot alert banner */}
      {hotTokens.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, padding: '10px 14px', background: 'rgba(245,166,35,0.07)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 14 }}>🔥</span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--amber)', fontWeight: 700 }}>{hotTokens.length} HOT TOKEN{hotTokens.length > 1 ? 'S' : ''} DETECTED</span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {hotTokens.slice(0, 5).map(t => (
              <a key={t.address} href={t.dexUrl} target="_blank" rel="noopener noreferrer" style={{ padding: '2px 8px', borderRadius: 5, background: 'rgba(245,166,35,0.15)', border: '1px solid rgba(245,166,35,0.3)', color: 'var(--amber)', fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 700, textDecoration: 'none' }}>
                {t.symbol}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Main table */}
      {loading && data.pairs.length === 0 ? (
        <div className="card" style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><div className="spinner" /></div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-scroll">
            <table className="tbl" style={{ minWidth: 900 }}>
              <thead>
                <tr>
                  <th>Token</th>
                  <th style={{ textAlign: 'right' }}>Price</th>
                  <th style={{ textAlign: 'right', cursor: 'pointer' }} onClick={() => setSort('priceChange1h')}>1h {sort === 'priceChange1h' ? '↓' : ''}</th>
                  <th style={{ textAlign: 'right' }}>24h</th>
                  <th style={{ textAlign: 'right', cursor: 'pointer' }} onClick={() => setSort('volume24h')}>24h Vol {sort === 'volume24h' ? '↓' : ''}</th>
                  <th style={{ textAlign: 'right', cursor: 'pointer' }} onClick={() => setSort('liquidity')}>Liquidity {sort === 'liquidity' ? '↓' : ''}</th>
                  <th style={{ textAlign: 'right' }}>Buys/Sells</th>
                  <th style={{ textAlign: 'right' }}>Age</th>
                  <th style={{ textAlign: 'right', cursor: 'pointer' }} onClick={() => setSort('hotScore')}>Score {sort === 'hotScore' ? '↓' : ''}</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map((p, i) => (
                  <tr key={p.address || i}>
                    <td>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 13, color: '#fff' }}>{p.symbol}</div>
                          {p.hotScore >= 7 && <span className="hot-badge">HOT</span>}
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                        {p.riskFlags?.length > 0 && (
                          <div style={{ display: 'flex', gap: 4, marginTop: 2, flexWrap: 'wrap' }}>
                            {p.riskFlags.map((f: string) => (
                              <span key={f} style={{ display: 'inline-flex', alignItems: 'center', gap: 2, padding: '1px 5px', borderRadius: 4, background: 'rgba(240,69,90,0.1)', border: '1px solid rgba(240,69,90,0.2)', color: 'var(--red)', fontSize: 9, fontFamily: 'var(--mono)' }}>
                                <AlertTriangle size={7} />{f}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: 12 }}>{fmt(p.price)}</td>
                    <td style={{ textAlign: 'right' }}><Pct v={p.priceChange1h} /></td>
                    <td style={{ textAlign: 'right' }}><Pct v={p.priceChange24h} /></td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--blue)' }}>{fmt(p.volume24h)}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)' }}>{fmt(p.liquidity)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 5, justifyContent: 'flex-end', fontFamily: 'var(--mono)', fontSize: 10 }}>
                        <span style={{ color: 'var(--green)' }}>{p.buys24h?.toLocaleString()}</span>
                        <span style={{ color: 'var(--text-faint)' }}>/</span>
                        <span style={{ color: 'var(--red)' }}>{p.sells24h?.toLocaleString()}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)' }}>
                      {p.ageHours !== null ? (p.ageHours < 24 ? `${p.ageHours}h` : `${Math.floor(p.ageHours / 24)}d`) : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}><HotScore score={p.hotScore} /></td>
                    <td style={{ textAlign: 'right' }}>
                      <a href={p.dexUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-xs" style={{ gap: 4 }}>
                        <ExternalLink size={10} /> DEX
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No tokens match your filters</div>
          )}
        </div>
      )}

      {/* New/Boosted tokens */}
      {data.newTokens.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div className="section-label" style={{ marginBottom: 10 }}>Recently Boosted Tokens</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {data.newTokens.map((t: any, i: number) => (
              <a key={i} href={t.url} target="_blank" rel="noopener noreferrer" style={{ padding: '7px 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 9, textDecoration: 'none', transition: 'border-color 0.15s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--amber)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'}>
                <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 12, color: '#fff', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', marginTop: 1 }}>{t.chain}</div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
