'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Zap, Play, CheckCircle } from 'lucide-react'
import { signUp, getSession } from '@/lib/auth'
import DemoModal from '@/components/DemoModal'

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showDemo, setShowDemo] = useState(false)

  useEffect(() => {
    if (getSession()) router.replace('/')
  }, [router])

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3
  const strengthLabel = ['', 'Weak', 'Good', 'Strong']
  const strengthColor = ['', 'var(--red)', 'var(--amber)', 'var(--green)']

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) { setError('Please enter your name.'); return }
    if (!email.trim()) { setError('Please enter your email.'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 400))
    const { user, error: err } = signUp(name.trim(), email.trim(), password)
    if (err) { setError(err); setLoading(false); return }
    router.replace('/')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'stretch' }}>
      {/* Left panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 56px', background: 'linear-gradient(160deg, rgba(74,158,255,0.04) 0%, transparent 50%, rgba(5,217,138,0.03) 100%)', borderRight: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }} className="auth-left-panel">
        <div style={{ position: 'absolute', top: '5%', right: '5%', width: '55%', height: '45%', background: 'radial-gradient(circle, rgba(74,158,255,0.05) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 52 }}>
          <div style={{ width: 42, height: 42, borderRadius: 13, background: 'linear-gradient(135deg, #05d98a, #03a86c)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(5,217,138,0.35)' }}>
            <Zap size={20} color="#000" fill="#000" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 22, color: '#fff', letterSpacing: '-0.01em' }}>TradeIQ</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.12em', marginTop: 1 }}>AI DAY TRADING</div>
          </div>
        </div>

        <h1 style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 34, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.25, marginBottom: 14 }}>
          Everything you need<br />
          <span style={{ color: 'var(--blue)' }}>to trade smarter.</span>
        </h1>
        <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 40, maxWidth: 400 }}>
          Join thousands of active traders using AI to find better entries, catch memecoins early, and understand prediction markets.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            'AI analysis on any stock, crypto, or token',
            'Memecoin early detection on Solana, BSC & ETH',
            'Polymarket odds with AI fair-value assessment',
            'Reddit + news sentiment in real time',
            'Professional charts with technical overlays',
            'Persistent watchlist across all markets',
          ].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircle size={15} color="var(--green)" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{f}</span>
            </div>
          ))}
        </div>

        <button onClick={() => setShowDemo(true)} style={{ marginTop: 40, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 11, background: 'rgba(74,158,255,0.08)', border: '1px solid rgba(74,158,255,0.2)', color: 'var(--blue)', fontFamily: 'var(--sans)', fontWeight: 600, fontSize: 13, cursor: 'pointer', width: 'fit-content' }}>
          <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Play size={10} color="#000" fill="#000" />
          </div>
          See How It Works
        </button>
      </div>

      {/* Right panel - signup form */}
      <div style={{ width: 460, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '40px 44px' }} className="auth-right-panel">
        <div style={{ marginBottom: 30 }}>
          <h2 style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 26, color: '#fff', marginBottom: 6 }}>Create your account</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Free forever. No credit card needed.</p>
        </div>

        <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Full Name</label>
            <input
              className="input"
              type="text"
              placeholder="Alex Chen"
              value={name}
              onChange={e => setName(e.target.value)}
              autoComplete="name"
              style={{ fontSize: 14 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Email Address</label>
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
            <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={showPass ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
                style={{ fontSize: 14, paddingRight: 44 }}
              />
              <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {password && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <div style={{ flex: 1, height: 3, borderRadius: 2, background: 'var(--border-md)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(strength / 3) * 100}%`, background: strengthColor[strength], borderRadius: 2, transition: 'width 0.3s, background 0.3s' }} />
                </div>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: strengthColor[strength], minWidth: 40 }}>{strengthLabel[strength]}</span>
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Confirm Password</label>
            <input
              className="input"
              type={showPass ? 'text' : 'password'}
              placeholder="Re-enter password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              autoComplete="new-password"
              style={{ fontSize: 14, borderColor: confirm && confirm !== password ? 'rgba(240,69,90,0.4)' : undefined }}
            />
          </div>

          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 9, background: 'rgba(240,69,90,0.08)', border: '1px solid rgba(240,69,90,0.2)', color: 'var(--red)', fontSize: 13 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '12px', fontSize: 14, borderRadius: 11, marginTop: 4 }}
          >
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : 'Create Free Account →'}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--green)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </div>
        </div>

        <button onClick={() => setShowDemo(true)} style={{ marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px', borderRadius: 11, background: 'rgba(74,158,255,0.06)', border: '1px solid rgba(74,158,255,0.15)', color: 'var(--blue)', fontFamily: 'var(--sans)', fontWeight: 600, fontSize: 13, cursor: 'pointer', width: '100%' }} className="mobile-demo-btn">
          <Play size={13} fill="var(--blue)" /> See How It Works
        </button>

        <div style={{ marginTop: 20, fontSize: 11, color: 'var(--text-faint)', textAlign: 'center', lineHeight: 1.6, fontFamily: 'var(--mono)' }}>
          By creating an account you agree to our terms of service.<br />Not financial advice — educational use only.
        </div>
      </div>

      {showDemo && <DemoModal onClose={() => setShowDemo(false)} />}
    </div>
  )
}
