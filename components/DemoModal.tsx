'use client'
import { useEffect, useState, useRef } from 'react'
import { X, Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react'

interface Props { onClose: () => void }

// Animated demo scenes as pure React/CSS (no Remotion runtime needed at client)
const SCENES = [
  {
    id: 'welcome',
    title: 'Welcome to TradeIQ',
    duration: 3000,
    content: (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 52, height: 52, borderRadius: 15, background: 'linear-gradient(135deg, #05d98a, #03a86c)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(5,217,138,0.4)', fontSize: 24 }}>⚡</div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 32, color: '#fff', letterSpacing: '-0.02em' }}>TradeIQ</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#4a6580', letterSpacing: '0.12em' }}>AI DAY TRADING</div>
          </div>
        </div>
        <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 26, color: '#fff', lineHeight: 1.25 }}>
          The AI Command Center<br /><span style={{ color: '#05d98a' }}>for Day Traders</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {['Stocks', 'Crypto', 'Memecoins', 'Polymarket'].map(t => (
            <span key={t} style={{ padding: '4px 12px', borderRadius: 20, background: 'rgba(5,217,138,0.08)', border: '1px solid rgba(5,217,138,0.2)', color: '#05d98a', fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600 }}>{t}</span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'signup',
    title: 'Create Your Account',
    duration: 3500,
    content: (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 20 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#05d98a', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>Step 1 of 5</div>
          <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 22, color: '#fff' }}>Create your free account</div>
          <div style={{ fontSize: 13, color: '#4a6580', marginTop: 4 }}>Takes under 30 seconds</div>
        </div>
        <div style={{ width: 340, background: '#0c1422', borderRadius: 16, border: '1px solid rgba(148,185,255,0.08)', padding: 28 }}>
          {[
            { label: 'Full Name', val: 'Alex Chen', active: true },
            { label: 'Email', val: 'trader@gmail.com', active: false },
            { label: 'Password', val: '••••••••••', active: false },
          ].map(f => (
            <div key={f.label} style={{ marginBottom: 14 }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: '#4a6580', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>{f.label}</div>
              <div style={{ background: '#070d16', border: `1px solid ${f.active ? 'rgba(5,217,138,0.4)' : 'rgba(148,185,255,0.08)'}`, borderRadius: 9, padding: '9px 12px', fontFamily: f.label === 'Password' ? 'sans-serif' : 'var(--mono)', fontSize: 13, color: '#c8d8f0', boxShadow: f.active ? '0 0 0 3px rgba(5,217,138,0.07)' : 'none' }}>{f.val}</div>
            </div>
          ))}
          <div style={{ background: '#05d98a', borderRadius: 9, padding: '11px', textAlign: 'center', fontFamily: 'var(--sans)', fontWeight: 700, fontSize: 14, color: '#000', marginTop: 4 }}>Create Account →</div>
        </div>
      </div>
    ),
  },
  {
    id: 'dashboard',
    title: 'Command Center',
    duration: 4000,
    content: (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 12 }}>
        <div style={{ padding: '12px 0', borderBottom: '1px solid rgba(148,185,255,0.08)' }}>
          <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 18, color: '#fff' }}>Command Center</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#4a6580', marginTop: 2 }}>Live market data across all asset classes</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
          {[
            { label: 'AI Analyst', icon: '🤖', color: '#4a9eff' },
            { label: 'Memecoin Radar', icon: '🔥', color: '#f5a623' },
            { label: 'Polymarket', icon: '🎯', color: '#a78bfa' },
            { label: 'Sentiment', icon: '📊', color: '#f0455a' },
          ].map(item => (
            <div key={item.label} style={{ background: '#0c1422', border: `1px solid rgba(148,185,255,0.06)`, borderTop: `2px solid ${item.color}`, borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 16, marginBottom: 5 }}>{item.icon}</div>
              <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 11, color: '#fff' }}>{item.label}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, flex: 1 }}>
          <div style={{ background: '#0c1422', border: '1px solid rgba(148,185,255,0.06)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: '#4a6580', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Stocks</div>
            {[['SPY','$537.82','+0.62%',true],['NVDA','$875.43','+1.4%',true],['TSLA','$248.91','-0.8%',false]].map(([s,p,c,up]) => (
              <div key={s as string} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid rgba(148,185,255,0.04)' }}>
                <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 12, color: '#fff' }}>{s}</span>
                <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#c8d8f0' }}>{p}</span>
                  <span style={{ padding: '1px 6px', borderRadius: 4, background: up ? 'rgba(5,217,138,0.1)' : 'rgba(240,69,90,0.1)', color: up ? '#05d98a' : '#f0455a', fontFamily: 'var(--mono)', fontSize: 10, border: `1px solid ${up ? 'rgba(5,217,138,0.2)' : 'rgba(240,69,90,0.2)'}` }}>{c}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ background: '#0c1422', border: '1px solid rgba(148,185,255,0.06)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: '#4a6580', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Crypto</div>
            {[['BTC','$67,240','+2.1%'],['ETH','$3,412','+1.8%'],['SOL','$142.8','+4.2%']].map(([s,p,c]) => (
              <div key={s as string} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid rgba(148,185,255,0.04)' }}>
                <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 12, color: '#fff' }}>{s}</span>
                <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#c8d8f0' }}>{p}</span>
                  <span style={{ padding: '1px 6px', borderRadius: 4, background: 'rgba(5,217,138,0.1)', color: '#05d98a', fontFamily: 'var(--mono)', fontSize: 10, border: '1px solid rgba(5,217,138,0.2)' }}>{c}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'ai',
    title: 'AI Trade Analyst',
    duration: 5000,
    content: (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid rgba(148,185,255,0.08)' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(74,158,255,0.1)', border: '1px solid rgba(74,158,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🤖</div>
          <div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 14, color: '#fff' }}>AI Trade Analyst</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#4a6580' }}>Powered by Gemini AI · Real-time data</div>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ maxWidth: '70%', padding: '10px 14px', borderRadius: '12px 12px 3px 12px', background: 'linear-gradient(135deg, #05d98a, #03a86c)', color: '#000', fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 500 }}>Give me a full trade analysis of NVDA</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(74,158,255,0.1)', border: '1px solid rgba(74,158,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 12 }}>🤖</div>
            <div style={{ background: '#0f1828', border: '1px solid rgba(148,185,255,0.1)', borderRadius: '3px 12px 12px 12px', padding: '12px 14px', fontFamily: 'var(--mono)', fontSize: 11.5, color: '#c8d8f0', lineHeight: 1.7, borderLeft: '2px solid #4a9eff' }}>
              🎯 <span style={{ color: '#05d98a', fontWeight: 600 }}>BULLISH</span> — Strong AI spending cycle tailwind<br />
              📍 <span style={{ color: '#4a6580' }}>ENTRY:</span> <span style={{ color: '#fff' }}>$862–$875</span><br />
              🎯 <span style={{ color: '#4a6580' }}>TARGET:</span> <span style={{ color: '#fff' }}>$920 / $980</span><br />
              🛑 <span style={{ color: '#4a6580' }}>STOP:</span> <span style={{ color: '#f0455a' }}>$845</span><br />
              📊 <span style={{ color: '#4a6580' }}>CONFIDENCE:</span> <span style={{ color: '#f5a623' }}>8/10</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, background: '#070d16', border: '1px solid rgba(148,185,255,0.08)', borderRadius: 9, padding: '9px 12px', fontSize: 13, color: '#4a6580', fontFamily: 'var(--sans)' }}>Ask about any stock, crypto, or Polymarket event...</div>
          <div style={{ width: 40, height: 40, background: '#05d98a', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>→</div>
        </div>
      </div>
    ),
  },
  {
    id: 'memecoins',
    title: 'Memecoin Radar',
    duration: 4000,
    content: (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid rgba(148,185,255,0.08)' }}>
          <span style={{ fontSize: 22 }}>🔥</span>
          <div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 18, color: '#fff' }}>Memecoin Radar</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#4a6580' }}>AI-powered early detection on Solana · BSC · ETH</div>
          </div>
        </div>
        <div style={{ background: '#0c1422', borderRadius: 12, border: '1px solid rgba(148,185,255,0.06)', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.9fr 0.9fr 0.8fr', background: '#070d16', padding: '8px 14px', borderBottom: '1px solid rgba(148,185,255,0.06)' }}>
            {['TOKEN','LIQUIDITY','VOL 24H','HOT SCORE'].map(h => <div key={h} style={{ fontFamily: 'var(--mono)', fontSize: 9, color: '#4a6580', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{h}</div>)}
          </div>
          {[
            ['PEPE2','$2.1M','+842%',9,'#f0455a'],
            ['MOONCAT','$890K','+421%',8,'#f5a623'],
            ['DEGEN','$1.4M','+218%',7,'#f5a623'],
            ['WAGMI','$340K','+95%',5,'#4a6580'],
          ].map(([n,l,v,s,c],i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.9fr 0.9fr 0.8fr', padding: '9px 14px', borderBottom: i < 3 ? '1px solid rgba(148,185,255,0.04)' : 'none', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 13, color: '#fff' }}>{n}</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#c8d8f0' }}>{l}</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#05d98a' }}>{v}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <span style={{ fontSize: 11 }}>🔥</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: c as string, fontWeight: 700 }}>{s}/10</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ background: 'rgba(5,217,138,0.05)', border: '1px solid rgba(5,217,138,0.18)', borderRadius: 10, padding: '12px 14px' }}>
          <div style={{ fontFamily: 'var(--display)', fontWeight: 600, fontSize: 13, color: '#05d98a', marginBottom: 4 }}>🤖 AI Alert — PEPE2</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#c8d8f0', lineHeight: 1.6 }}>Liquidity 4.2x in 8min · 2,400 new holders · Social mentions +680% · Pre-pump pattern confirmed</div>
        </div>
      </div>
    ),
  },
  {
    id: 'cta',
    title: 'Get Started Free',
    duration: 3000,
    content: (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 13, background: 'linear-gradient(135deg, #05d98a, #03a86c)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 28px rgba(5,217,138,0.35)', fontSize: 22 }}>⚡</div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 30, color: '#fff', letterSpacing: '-0.02em' }}>TradeIQ</div>
          </div>
        </div>
        <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 28, color: '#fff', lineHeight: 1.2 }}>
          Trade smarter.<br /><span style={{ color: '#05d98a' }}>Start for free today.</span>
        </div>
        <div style={{ fontSize: 14, color: '#4a6580', lineHeight: 1.7, maxWidth: 380 }}>
          Your AI trading partner across stocks, crypto, memecoins, and prediction markets — all in one place.
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ padding: '12px 28px', borderRadius: 11, background: '#05d98a', color: '#000', fontFamily: 'var(--sans)', fontWeight: 700, fontSize: 15 }}>Create Free Account →</div>
        </div>
      </div>
    ),
  },
]

export default function DemoModal({ onClose }: Props) {
  const [scene, setScene] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<NodeJS.Timeout>()
  const startRef = useRef<number>(Date.now())

  const totalDuration = SCENES.reduce((a, s) => a + s.duration, 0)
  const currentDuration = SCENES[scene].duration

  useEffect(() => {
    if (!playing) return
    startRef.current = Date.now()
    const interval = setInterval(() => {
      const elapsed = Date.now() - startRef.current
      const pct = Math.min((elapsed / currentDuration) * 100, 100)
      setProgress(pct)
      if (elapsed >= currentDuration) {
        if (scene < SCENES.length - 1) {
          setScene(s => s + 1)
          setProgress(0)
          startRef.current = Date.now()
        } else {
          setPlaying(false)
          setProgress(100)
        }
        clearInterval(interval)
      }
    }, 30)
    return () => clearInterval(interval)
  }, [scene, playing, currentDuration])

  const goTo = (i: number) => {
    setScene(i)
    setProgress(0)
    startRef.current = Date.now()
    setPlaying(true)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(3,6,11,0.92)', backdropFilter: 'blur(12px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        width: '100%', maxWidth: 700, background: '#070d16',
        border: '1px solid rgba(148,185,255,0.1)', borderRadius: 20,
        overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
      }}>
        {/* Header */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(148,185,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 15, color: '#fff' }}>How TradeIQ Works</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#4a6580', marginTop: 1 }}>Interactive walkthrough · {SCENES.length} features</div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(148,185,255,0.08)', borderRadius: 9, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#4a6580' }}>
            <X size={14} />
          </button>
        </div>

        {/* Scene dots */}
        <div style={{ display: 'flex', gap: 6, padding: '10px 20px 0' }}>
          {SCENES.map((s, i) => (
            <button key={i} onClick={() => goTo(i)} style={{ flex: 1, height: 3, borderRadius: 2, background: i < scene ? '#05d98a' : i === scene ? 'transparent' : 'rgba(148,185,255,0.1)', border: 'none', cursor: 'pointer', padding: 0, overflow: 'hidden', position: 'relative' }}>
              {i === scene && <div style={{ position: 'absolute', inset: 0, background: '#4a9eff', transformOrigin: 'left', transform: `scaleX(${progress / 100})`, transition: 'none' }} />}
              {i < scene && <div style={{ position: 'absolute', inset: 0, background: '#05d98a' }} />}
            </button>
          ))}
        </div>

        {/* Scene content */}
        <div style={{ padding: '16px 20px', minHeight: 340, position: 'relative' }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: '#4a6580', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
            {scene + 1} / {SCENES.length} — {SCENES[scene].title}
          </div>
          <div key={scene} style={{ animation: 'fadeIn 0.35s ease both', height: 300, overflow: 'hidden' }}>
            {SCENES[scene].content}
          </div>
        </div>

        {/* Controls */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(148,185,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setPlaying(p => !p)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 9, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(148,185,255,0.08)', color: '#c8d8f0', fontFamily: 'var(--sans)', fontSize: 12, cursor: 'pointer' }}>
              {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? 'Pause' : 'Play'}
            </button>
            <button onClick={() => { setScene(0); setProgress(0); startRef.current = Date.now(); setPlaying(true) }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 9, background: 'transparent', border: '1px solid rgba(148,185,255,0.08)', color: '#4a6580', cursor: 'pointer' }}>
              <RotateCcw size={12} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {scene < SCENES.length - 1
              ? <button onClick={() => goTo(scene + 1)} style={{ padding: '7px 16px', borderRadius: 9, background: '#05d98a', color: '#000', fontFamily: 'var(--sans)', fontWeight: 600, fontSize: 12, cursor: 'pointer', border: 'none' }}>Next →</button>
              : <button onClick={onClose} style={{ padding: '7px 16px', borderRadius: 9, background: '#05d98a', color: '#000', fontFamily: 'var(--sans)', fontWeight: 600, fontSize: 12, cursor: 'pointer', border: 'none' }}>Get Started →</button>
            }
          </div>
        </div>
      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  )
}
