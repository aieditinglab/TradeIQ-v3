'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Zap, Play, TrendingUp, Bot, Flame, Target } from 'lucide-react'
import { logIn, getSession } from '@/lib/auth'
import DemoModal from '@/components/DemoModal'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showDemo, setShowDemo] = useState(false)

  useEffect(() => {
    if (getSession()) router.replace('/')
  }, [router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password.trim()) { setError('Please fill in all fields.'); return }
    setLoading(true)
    // small delay for UX
    await new Promise(r => setTimeout(r, 400))
    const { user, error: err } = logIn(email.trim(), password)
    if (err) { setError(err); setLoading(false); return }
    router.replace('/')
  }

  const FEATURES = [
    { icon: Bot, label: 'AI Trade Analyst', desc: 'Entry, target, stop loss in seconds', color: '#4a9eff' },
    { icon: Flame, label: 'Memecoin Radar', desc: 'Early detection on Solana & BSC', color: '#f5a623' },
    { icon: Target, label: 'Polymarket Hub', desc: 'Mispriced odds with AI context', color: '#a78bfa' },
    { icon: TrendingUp, label: 'Sentiment Feed', desc: 'Reddit + news in real time', color: '#f0455a' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'stretch' }}>
      {/* Left panel - branding */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 56px', background: 'linear-gradient(160deg, rgba(5,217,138,0.04) 0%, transparent 50%, rgba(74,158,255,0.03) 100%)', borderRight: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }} className="auth-left-panel">
        {/* Glow */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '60%', height: '50%', background: 'radial-gradient(circle, rgba(5,217,138,0.06) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '-5%', width: '50%', height: '40%', background: 'radial-gradient(circle, rgba(74,158,255,0.04) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 52 }}>
          <div style={{ width: 42, height: 42, borderRadius: 13, background: 'linear-gradient(135deg, #05d98a, #03a86c)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(5,217,138,0.35)' }}>
            <Zap size={20} color="#000" fill="#000" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 22, color: '#fff', letterSpacing: '-0.01em' }}>TradeIQ</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.12em', marginTop: 1 }}>AI DAY TRADING</div>
          </div>
        </div>

        <h1 style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 36, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: 14 }}>
          The AI command center<br />
          <span style={{ color: 'var(--green)' }}>for day traders.</span>
        </h1>
        <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 40, maxWidth: 400 }}>
          Analyze any stock, crypto, or memecoin in seconds. Get entry, target, and stop loss powered by live market data.
        </p>

        {/* Feature list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {FEATURES.map(({ icon: Icon, label, desc, color }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `rgba(${color.replace('#','').match(/../g)?.map(h=>parseInt(h,16)).join(',')},0.1)`, border: `1px solid ${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={15} color={color} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--sans)', fontWeight: 600, fontSize: 13, color: '#fff' }}>{label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Demo button */}
        <button onClick={() => setShowDemo(true)} style={{ marginTop: 40, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 11, background: 'rgba(74,158,255,0.08)', border: '1px solid rgba(74,158,255,0.2)', color: 'var(--blue)', fontFamily: 'var(--sans)', fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s', width: 'fit-content' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(74,158,255,0.14)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(74,158,255,0.35)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(74,158,255,0.08)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(74,158,255,0.2)' }}>
          <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Play size={10} color="#000" fill="#000" />
          </div>
          See How It Works
        </button>
      </div>

      {/* Right panel - login form */}
      <div style={{ width: 440, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 44px' }} className="auth-right-panel">
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 26, color: '#fff', marginBottom: 6 }}>Welcome back</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Sign in to your TradeIQ account</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>Email Address</label>
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              style={{ fontSize: 14 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{ fontSize: 14, paddingRight: 44 }}
              />
              <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 9, background: 'rgba(240,69,90,0.08)', border: '1px solid rgba(240,69,90,0.2)', color: 'var(--red)', fontSize: 13, fontFamily: 'var(--sans)' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '12px', fontSize: 14, borderRadius: 11, marginTop: 4 }}
          >
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : 'Sign In →'}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Don&apos;t have an account?{' '}
            <Link href="/signup" style={{ color: 'var(--green)', fontWeight: 600, textDecoration: 'none' }}>
              Create one free
            </Link>
          </div>
        </div>

        {/* Mobile demo button */}
        <button onClick={() => setShowDemo(true)} style={{ marginTop: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px', borderRadius: 11, background: 'rgba(74,158,255,0.06)', border: '1px solid rgba(74,158,255,0.15)', color: 'var(--blue)', fontFamily: 'var(--sans)', fontWeight: 600, fontSize: 13, cursor: 'pointer', width: '100%' }} className="mobile-demo-btn">
          <Play size={13} fill="var(--blue)" /> See How It Works
        </button>

        <div style={{ marginTop: 32, padding: '16px', background: 'var(--card)', borderRadius: 12, border: '1px solid var(--border)' }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Included free</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {['Real-time stock & crypto data', 'AI trade analysis (10/day)', 'Memecoin Radar', 'Polymarket Hub', 'Sentiment Feed'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)', flexShrink: 0 }} />
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {showDemo && <DemoModal onClose={() => setShowDemo(false)} />}
    </div>
  )
}
