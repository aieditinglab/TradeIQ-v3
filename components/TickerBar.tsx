'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { TrendingUp, TrendingDown, Activity } from 'lucide-react'

interface Tick { symbol: string; price: string; pct: number; img?: string }

export default function TickerBar() {
  const [ticks, setTicks] = useState<Tick[]>([])

  useEffect(() => {
    async function load() {
      try {
        const [stocks, cryptos] = await Promise.all([
          Promise.all(['SPY','QQQ','AAPL','NVDA','TSLA','MSFT'].map(s =>
            fetch(`/api/quote?symbol=${s}`).then(r => r.json()).then(d => ({ symbol: s, price: d.c ? `$${d.c.toFixed(2)}` : '—', pct: d.dp || 0 }))
          )),
          fetch('/api/crypto?ids=bitcoin,ethereum,solana').then(r => r.json()).then((d: any[]) =>
            Array.isArray(d) ? d.map(c => ({ symbol: c.symbol?.toUpperCase(), price: c.current_price < 1 ? `$${c.current_price.toFixed(4)}` : `$${c.current_price.toLocaleString()}`, pct: c.price_change_percentage_24h || 0, img: c.image })) : []
          ),
        ])
        setTicks([...stocks, ...cryptos])
      } catch {}
    }
    load()
    const iv = setInterval(load, 30000)
    return () => clearInterval(iv)
  }, [])

  if (ticks.length === 0) return (
    <div className="ticker-wrap" style={{ padding: '0 16px', gap: 8 }}>
      <Activity size={12} color="var(--green)" className="pulse" />
      <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)' }}>Loading market data...</span>
    </div>
  )

  const doubled = [...ticks, ...ticks, ...ticks]

  return (
    <div className="ticker-wrap" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, animation: `scroll-ticker ${ticks.length * 4}s linear infinite`, whiteSpace: 'nowrap', willChange: 'transform' }}>
        {doubled.map((t, i) => {
          const up = t.pct >= 0
          return (
            <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0 18px', borderRight: '1px solid var(--border)', flexShrink: 0 }}>
              {t.img && <img src={t.img} alt="" style={{ width: 14, height: 14, borderRadius: '50%' }} onError={e => (e.target as HTMLImageElement).style.display = 'none'} />}
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#fff', fontWeight: 600 }}>{t.symbol}</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)' }}>{t.price}</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: up ? 'var(--green)' : 'var(--red)', display: 'flex', alignItems: 'center', gap: 2 }}>
                {up ? <TrendingUp size={8} /> : <TrendingDown size={8} />}
                {up ? '+' : ''}{t.pct.toFixed(2)}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
