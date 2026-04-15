'use client'
import { useState, useRef, useEffect, Suspense, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Send, Bot, User, Sparkles, Zap, Search, TrendingUp, TrendingDown, X, Target, AlertTriangle, BarChart2, Lightbulb, ImagePlus, FileText, Trash2 } from 'lucide-react'
import { getSession } from '@/lib/auth'
import { AIHistoryStorage } from '@/lib/storage'

const QUICK = [
  { label: '📈 NVDA Full Analysis', prompt: 'Give me a complete trade analysis of NVDA right now with entry, target, stop loss' },
  { label: '₿ BTC Trade Setup', prompt: 'What is the current BTC trade setup? Include market structure, entry, target, stop loss' },
  { label: '🔥 Top Memecoins Now', prompt: 'What are the highest potential memecoins to watch right now on Solana? Give me specific names and why' },
  { label: '🎯 Polymarket Edge', prompt: 'Walk me through how to find mispriced Polymarket odds. Give me a step-by-step EV framework' },
  { label: '📊 RSI + Divergence', prompt: 'Explain how to trade RSI divergence on a 15min chart for day trading with entry rules' },
  { label: '⚡ SOL Ecosystem', prompt: 'What is the Solana ecosystem trade thesis right now? Key catalysts and entry levels?' },
  { label: '🎲 TSLA Options Flow', prompt: 'Analyze TSLA options flow and give me the highest probability options strategy this week' },
  { label: '🌅 Market Open Plan', prompt: "Give me a complete day trading game plan for today's open — sectors, setups, what to watch" },
]

interface Message { role: 'user' | 'assistant'; content: string; ts?: number; hasImage?: boolean }

function TradeCard({ content }: { content: string }) {
  const lines = content.split('\n')
  const isStructured = content.includes('QUICK TAKE') || (content.includes('ENTRY') && content.includes('STOP'))
  if (!isStructured) return null

  const get = (keys: string[]) => {
    for (const key of keys) {
      const line = lines.find(l => l.toUpperCase().includes(key.toUpperCase()))
      if (line) return line.replace(/^[🎯📍🛑📊🔑⚠️─✦•\s*#→]+/, '').replace(new RegExp(key + '[:\\s]*', 'i'), '').trim()
    }
    return null
  }

  const quickTake = get(['QUICK TAKE'])
  const entry = get(['ENTRY ZONE', 'ENTRY'])
  const target = get(['PRICE TARGET', 'TARGET'])
  const stop = get(['STOP LOSS', 'STOP'])
  const confidence = get(['CONFIDENCE'])
  const isBullish = content.toLowerCase().includes('bullish')
  const isBearish = content.toLowerCase().includes('bearish')
  const color = isBullish ? 'var(--green)' : isBearish ? 'var(--red)' : 'var(--amber)'
  const bgAlpha = isBullish ? 'rgba(5,217,138,0.06)' : isBearish ? 'rgba(240,69,90,0.06)' : 'rgba(245,166,35,0.06)'
  const confNum = confidence ? parseInt(confidence) : null
  if (!entry && !target && !stop) return null

  return (
    <div style={{ background: bgAlpha, border: `1px solid ${color}22`, borderRadius: 12, overflow: 'hidden', marginBottom: 10 }}>
      <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 14 }}>{isBullish ? '🎯' : isBearish ? '⚠️' : '⚖️'}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {isBullish ? 'BULLISH' : isBearish ? 'BEARISH' : 'NEUTRAL'}
          </span>
          {quickTake && <div style={{ fontSize: 12, color: 'var(--text)', marginTop: 2, lineHeight: 1.4 }}>{quickTake.replace(/^(Bullish|Bearish|Neutral)\s*[—–-]\s*/i, '')}</div>}
        </div>
        {confNum !== null && (
          <div style={{ padding: '3px 9px', borderRadius: 20, background: confNum >= 7 ? 'var(--green-dim)' : confNum >= 4 ? 'var(--amber-dim)' : 'var(--red-dim)', border: `1px solid ${confNum >= 7 ? 'var(--green-border)' : confNum >= 4 ? 'rgba(245,166,35,0.2)' : 'var(--red-border)'}`, color: confNum >= 7 ? 'var(--green)' : confNum >= 4 ? 'var(--amber)' : 'var(--red)', fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
            {confNum}/10
          </div>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)' }}>
        {[
          { label: 'Entry', value: entry, icon: '📍', color: 'var(--blue)' },
          { label: 'Target', value: target, icon: '🎯', color: 'var(--green)' },
          { label: 'Stop', value: stop, icon: '🛑', color: 'var(--red)' },
        ].map(({ label, value, icon, color: c }, i) => value && (
          <div key={i} style={{ padding: '10px 12px', borderRight: i < 2 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 3 }}>{icon} {label}</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: c }}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AIBubble({ content, hasImage }: { content: string; hasImage?: boolean }) {
  const isStructured = content.includes('QUICK TAKE') || (content.includes('ENTRY') && content.includes('STOP'))
  return (
    <div>
      {isStructured && <TradeCard content={content} />}
      <div style={{ fontSize: 13, lineHeight: 1.72, color: 'var(--text)', fontFamily: 'var(--sans)' }}>
        {content.split('\n').map((line, i) => {
          if (!line.trim()) return <div key={i} style={{ height: 6 }} />
          if (line.match(/^[🔑⚠️📈📊].*[A-Z ]{3,}/)) {
            return <div key={i} style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, marginTop: 10, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{line}</div>
          }
          if (line.match(/^[•\-]\s/)) {
            return <div key={i} style={{ paddingLeft: 14, paddingBottom: 2, borderLeft: '2px solid var(--border-md)', marginBottom: 3, fontSize: 13 }}>{line.replace(/^[•\-]\s*/, '')}</div>
          }
          if (line.includes('Not financial advice') || line.includes('own research') || line.includes('─')) {
            return <div key={i} style={{ marginTop: 10, padding: '7px 11px', borderRadius: 7, background: 'rgba(245,166,35,0.05)', border: '1px solid rgba(245,166,35,0.12)', color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--mono)' }}>{line.replace(/─+/g, '').trim()}</div>
          }
          return <div key={i} style={{ paddingBottom: 1 }}>{line}</div>
        })}
      </div>
    </div>
  )
}

function AIContent() {
  const params = useSearchParams()
  const [userId, setUserId] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [symbol, setSymbol] = useState(params.get('symbol') || '')
  const [symInput, setSymInput] = useState(params.get('symbol') || '')
  const [quote, setQuote] = useState<any>(null)
  const [crypto, setCrypto] = useState<any>(null)
  const [loadingAsset, setLoadingAsset] = useState(false)
  const [pendingImage, setPendingImage] = useState<{ data: string; type: string; name: string } | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const session = getSession()
    if (session) {
      setUserId(session.id)
      const saved = AIHistoryStorage.get(session.id)
      if (saved.length > 0) setMessages(saved)
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (userId && messages.length > 0) AIHistoryStorage.set(userId, messages)
  }, [messages, userId])

  const loadAsset = async (sym: string) => {
    if (!sym) return
    const s = sym.toUpperCase().trim()
    setLoadingAsset(true)
    try {
      const r = await fetch(`/api/quote?symbol=${s}`)
      const d = await r.json()
      if (d.c > 0) { setQuote(d); setSymbol(s); setCrypto(null); setLoadingAsset(false); return }
      const cryptoMap: Record<string, string> = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', DOGE: 'dogecoin', BNB: 'binancecoin', AVAX: 'avalanche-2' }
      const id = cryptoMap[s] || s.toLowerCase()
      const cr = await fetch(`/api/crypto?ids=${id}`)
      const cd = await cr.json()
      if (Array.isArray(cd) && cd.length > 0) { setCrypto(cd[0]); setSymbol(s); setQuote(null) }
    } catch {}
    setLoadingAsset(false)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1]
      setPendingImage({ data: base64, type: file.type, name: file.name })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const send = async (text?: string) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput('')
    const hasImage = !!pendingImage
    const imgToSend = pendingImage
    setPendingImage(null)

    const newMsgs: Message[] = [...messages, { role: 'user', content: msg, ts: Date.now(), hasImage }]
    setMessages(newMsgs)
    setLoading(true)

    try {
      const ctx = quote
        ? `Live ${symbol}: Price $${quote.c?.toFixed(2)}, Change ${quote.dp?.toFixed(2)}%, High $${quote.h?.toFixed(2)}, Low $${quote.l?.toFixed(2)}, Open $${quote.o?.toFixed(2)}, Prev Close $${quote.pc?.toFixed(2)}`
        : crypto
        ? `Live ${symbol}: Price $${crypto.current_price?.toLocaleString()}, 24h Change ${crypto.price_change_percentage_24h?.toFixed(2)}%, Market Cap $${(crypto.market_cap / 1e9).toFixed(2)}B, 24h Volume $${(crypto.total_volume / 1e6).toFixed(0)}M, 24h High $${crypto.high_24h}, 24h Low $${crypto.low_24h}`
        : ''

      const r = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMsgs.map(m => ({ role: m.role, content: m.content })),
          context: ctx,
          imageData: imgToSend?.data || null,
          imageType: imgToSend?.type || null,
        }),
      })
      const d = await r.json()
      setMessages(prev => [...prev, { role: 'assistant', content: d.response || d.error || 'Error generating response.', ts: Date.now() }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Please try again.', ts: Date.now() }])
    }
    setLoading(false)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const asset = quote || crypto
  const assetPrice = quote ? quote.c : crypto?.current_price
  const assetPct = quote ? quote.dp : crypto?.price_change_percentage_24h
  const assetUp = (assetPct || 0) >= 0

  return (
    <div className="fade-up" style={{ height: 'calc(100vh - var(--header-h) - 56px)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Page title row */}
      <div style={{ flexShrink: 0, marginBottom: 14 }}>
        <h1 className="page-title">AI Trade Analyst</h1>
        <p className="page-sub">ICT · SMC · TJR methodology · Stocks · Crypto · Memecoins · Polymarket</p>
      </div>

      {/* Main 2-panel layout */}
      <div style={{ flex: 1, display: 'flex', gap: 14, minHeight: 0, overflow: 'hidden' }}>
        {/* Left sidebar */}
        <div style={{ width: 228, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
          {/* Asset context card */}
          <div className="card" style={{ padding: 13, flexShrink: 0 }}>
            <div className="section-label">Asset Context</div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
              <input className="input" placeholder="AAPL, BTC, SOL..." value={symInput}
                onChange={e => setSymInput(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && loadAsset(symInput)}
                style={{ flex: 1, fontSize: 12 }} />
              <button className="btn btn-primary btn-sm" onClick={() => loadAsset(symInput)} disabled={loadingAsset} style={{ flexShrink: 0, width: 34, padding: 0 }}>
                {loadingAsset ? <div className="spinner" style={{ width: 11, height: 11 }} /> : <Search size={12} />}
              </button>
            </div>
            {asset && (
              <div style={{ background: 'var(--surface)', borderRadius: 9, padding: 11, border: '1px solid var(--border-md)', position: 'relative' }}>
                <button onClick={() => { setQuote(null); setCrypto(null); setSymbol('') }} style={{ position: 'absolute', top: 7, right: 7, color: 'var(--text-faint)', cursor: 'pointer', background: 'none', border: 'none' }}><X size={10} /></button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 7 }}>
                  <div>
                    <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 13, color: '#fff' }}>{symbol}</div>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 16, fontWeight: 500, color: '#fff', marginTop: 1 }}>
                      {assetPrice < 0.01 ? `$${assetPrice?.toFixed(6)}` : `$${assetPrice?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    </div>
                  </div>
                  <span className={`pill ${assetUp ? 'pill-green' : 'pill-red'}`} style={{ fontSize: 10, marginTop: 2 }}>
                    {assetUp ? <TrendingUp size={8} /> : <TrendingDown size={8} />}
                    {assetUp ? '+' : ''}{assetPct?.toFixed(2)}%
                  </span>
                </div>
                {quote && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 6px', marginBottom: 9 }}>
                    {[['H', quote.h, 'var(--green)'], ['L', quote.l, 'var(--red)'], ['O', quote.o, 'var(--text)'], ['PC', quote.pc, 'var(--text-muted)']].map(([l, v, c]) => (
                      <div key={l as string}>
                        <div style={{ fontSize: 8, fontFamily: 'var(--mono)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{l}</div>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: c as string }}>${(v as number)?.toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                )}
                <button className="btn btn-primary btn-sm" style={{ width: '100%', fontSize: 11 }} onClick={() => send(`Complete trade analysis of ${symbol} — include market structure, ICT order blocks, entry zone, targets, stop loss, and key risks`)}>
                  <Zap size={10} /> Analyze {symbol}
                </button>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="card" style={{ padding: 13, flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="section-label">Quick Prompts</div>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {QUICK.map((q, i) => (
                <button key={i} onClick={() => send(q.prompt)} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 7, padding: '6px 10px', color: 'var(--text-muted)', fontSize: 11.5, textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'var(--sans)', lineHeight: 1.35 }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--green)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)' }}>
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat panel — fills remaining space */}
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', minWidth: 0 }}>
          {/* Header */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, rgba(74,158,255,0.15), rgba(74,158,255,0.05))', border: '1px solid var(--blue-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Sparkles size={14} color="var(--blue)" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 13, color: '#fff' }}>AI Trade Analyst</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>Gemini 2.0 Flash · ICT/SMC/TJR methodology · Image analysis supported</div>
            </div>
            {messages.length > 0 && (
              <button className="btn btn-ghost btn-xs" style={{ gap: 5, flexShrink: 0 }} onClick={() => { setMessages([]); if (userId) AIHistoryStorage.clear(userId) }}>
                <Trash2 size={10} /> Clear
              </button>
            )}
          </div>

          {/* Messages area — scrollable */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px 6px' }}>
            {messages.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', gap: 14 }}>
                <div style={{ width: 52, height: 52, borderRadius: 15, background: 'linear-gradient(135deg, rgba(74,158,255,0.12), rgba(74,158,255,0.04))', border: '1px solid var(--blue-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={22} color="var(--blue)" />
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--display)', fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 6 }}>Your AI Trading Partner</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 13, maxWidth: 300, lineHeight: 1.65 }}>
                    Ask me to analyze any stock, crypto, memecoin, or Polymarket event. Upload charts for pattern analysis.
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, width: '100%', maxWidth: 380 }}>
                  {[
                    { icon: '📈', text: 'ICT order blocks & FVGs' },
                    { icon: '₿', text: 'Crypto on-chain analysis' },
                    { icon: '🔥', text: 'Memecoin rug detection' },
                    { icon: '🖼️', text: 'Chart image analysis' },
                  ].map(({ icon, text }, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 11px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9, fontSize: 12, color: 'var(--text-muted)' }}>
                      <span>{icon}</span>{text}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => {
              const isUser = m.role === 'user'
              return (
                <div key={i} style={{ display: 'flex', gap: 8, justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
                  {!isUser && (
                    <div style={{ width: 26, height: 26, borderRadius: 7, background: 'rgba(74,158,255,0.1)', border: '1px solid var(--blue-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                      <Bot size={12} color="var(--blue)" />
                    </div>
                  )}
                  <div style={{ maxWidth: '78%', padding: isUser ? '9px 13px' : '12px 14px', borderRadius: isUser ? '12px 12px 3px 12px' : '3px 12px 12px 12px', background: isUser ? 'linear-gradient(135deg, #05d98a, #03a86c)' : 'var(--card-hover)', border: isUser ? 'none' : '1px solid var(--border-md)', color: isUser ? '#000' : 'var(--text)', fontSize: 13, fontWeight: isUser ? 500 : 400 }}>
                    {isUser ? (
                      <div>
                        <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>{m.content}</div>
                        {m.hasImage && <div style={{ marginTop: 5, fontSize: 11, opacity: 0.7, display: 'flex', alignItems: 'center', gap: 4 }}><span>🖼️</span> Chart image attached</div>}
                      </div>
                    ) : <AIBubble content={m.content} />}
                  </div>
                  {isUser && (
                    <div style={{ width: 26, height: 26, borderRadius: 7, background: 'rgba(5,217,138,0.1)', border: '1px solid var(--green-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                      <User size={12} color="var(--green)" />
                    </div>
                  )}
                </div>
              )
            })}

            {loading && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 26, height: 26, borderRadius: 7, background: 'rgba(74,158,255,0.1)', border: '1px solid var(--blue-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={12} color="var(--blue)" />
                </div>
                <div style={{ padding: '12px 14px', background: 'var(--card-hover)', border: '1px solid var(--border-md)', borderRadius: '3px 12px 12px 12px', display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--blue)', animation: `pulse 1.2s ease ${i * 0.2}s infinite` }} />)}
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', marginLeft: 6 }}>Analyzing...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input area */}
          <div style={{ padding: '11px 16px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
            {/* Pending image preview */}
            {pendingImage && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, padding: '7px 10px', background: 'rgba(74,158,255,0.07)', border: '1px solid rgba(74,158,255,0.2)', borderRadius: 8 }}>
                <span style={{ fontSize: 14 }}>🖼️</span>
                <span style={{ fontSize: 12, color: 'var(--blue)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pendingImage.name}</span>
                <button onClick={() => setPendingImage(null)} style={{ color: 'var(--text-muted)', cursor: 'pointer', background: 'none', border: 'none', display: 'flex', alignItems: 'center' }}><X size={12} /></button>
              </div>
            )}
            <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
              <input
                type="file"
                ref={fileRef}
                onChange={handleFileUpload}
                accept="image/*"
                style={{ display: 'none' }}
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="btn btn-ghost btn-sm"
                title="Upload chart image for analysis"
                style={{ flexShrink: 0, width: 36, padding: 0 }}
              >
                <ImagePlus size={14} />
              </button>
              <input
                ref={inputRef}
                className="input"
                placeholder={pendingImage ? 'Describe the chart or ask a question...' : 'Ask about any stock, crypto, memecoin, or Polymarket event...'}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                style={{ fontSize: 13, flex: 1 }}
              />
              <button className="btn btn-primary" onClick={() => send()} disabled={(!input.trim() && !pendingImage) || loading} style={{ width: 40, padding: 0, flexShrink: 0 }}>
                <Send size={13} />
              </button>
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 6, fontFamily: 'var(--mono)', display: 'flex', gap: 12 }}>
              <span>⚠️ Not financial advice</span>
              <span>📎 Upload charts for AI pattern analysis</span>
              <span>↵ Enter to send</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AIPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>}>
      <AIContent />
    </Suspense>
  )
}
