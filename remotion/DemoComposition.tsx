import { AbsoluteFill, interpolate, useCurrentFrame, spring, useVideoConfig, Sequence } from 'remotion'

const FPS = 30

// Color tokens
const C = {
  bg: '#03060b',
  card: '#0c1422',
  surface: '#070d16',
  green: '#05d98a',
  blue: '#4a9eff',
  amber: '#f5a623',
  red: '#f0455a',
  purple: '#a78bfa',
  text: '#c8d8f0',
  muted: '#4a6580',
  border: 'rgba(148,185,255,0.08)',
}

function FadeIn({ children, from = 0, delay = 0 }: { children: React.ReactNode; from?: number; delay?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const op = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 120 }, from: 0, to: 1 })
  const y = interpolate(frame - delay, [0, 20], [from, 0], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' })
  return <div style={{ opacity: op, transform: `translateY(${y}px)` }}>{children}</div>
}

function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: 44, height: 44, borderRadius: 13,
        background: 'linear-gradient(135deg, #05d98a, #03a86c)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 0 24px rgba(5,217,138,0.4)',
        fontSize: 22,
      }}>⚡</div>
      <div>
        <div style={{ fontFamily: 'sans-serif', fontWeight: 800, fontSize: 28, color: '#fff', letterSpacing: '-0.02em' }}>TradeIQ</div>
        <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted, letterSpacing: '0.14em', marginTop: -2 }}>AI DAY TRADING</div>
      </div>
    </div>
  )
}

// ── SCENE 1: Welcome ──────────────────────────────────────────────────────────
function SceneWelcome() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const scale = spring({ frame, fps, config: { damping: 14, stiffness: 100 }, from: 0.85, to: 1 })
  const glow = interpolate(frame, [0, 60, 120], [0, 1, 0.6], { extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill style={{ background: C.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      {/* Ambient glows */}
      <div style={{ position: 'absolute', top: '10%', left: '20%', width: 400, height: 300, borderRadius: '50%', background: `radial-gradient(circle, rgba(5,217,138,${0.06 * glow}) 0%, transparent 70%)`, filter: 'blur(40px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '20%', right: '15%', width: 350, height: 250, borderRadius: '50%', background: `radial-gradient(circle, rgba(74,158,255,${0.05 * glow}) 0%, transparent 70%)`, filter: 'blur(40px)', pointerEvents: 'none' }} />
      
      <div style={{ transform: `scale(${scale})`, textAlign: 'center' }}>
        <FadeIn delay={0}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
            <Logo />
          </div>
        </FadeIn>
        <FadeIn from={20} delay={8}>
          <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 42, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.15, marginBottom: 16 }}>
            The AI Command Center<br />
            <span style={{ color: C.green }}>for Day Traders</span>
          </div>
        </FadeIn>
        <FadeIn from={20} delay={18}>
          <div style={{ fontFamily: 'monospace', fontSize: 14, color: C.muted, letterSpacing: '0.05em', marginBottom: 40 }}>
            Stocks · Crypto · Memecoins · Polymarket
          </div>
        </FadeIn>
        <FadeIn from={10} delay={26}>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            {['Real-Time Data', 'AI Analysis', 'Early Detection', 'Prediction Markets'].map((tag, i) => (
              <div key={i} style={{ padding: '6px 16px', borderRadius: 20, background: 'rgba(5,217,138,0.08)', border: '1px solid rgba(5,217,138,0.2)', color: C.green, fontFamily: 'monospace', fontSize: 11, fontWeight: 600 }}>{tag}</div>
            ))}
          </div>
        </FadeIn>
      </div>
    </AbsoluteFill>
  )
}

// ── SCENE 2: Create Account ───────────────────────────────────────────────────
function SceneSignup() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const typing = Math.min(frame * 2, 24)
  const emailText = 'trader@gmail.com'.slice(0, Math.floor(interpolate(frame, [20, 50], [0, 16], { extrapolateRight: 'clamp' })))

  return (
    <AbsoluteFill style={{ background: C.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <FadeIn delay={0}>
        <div style={{ marginBottom: 24, textAlign: 'center' }}>
          <div style={{ fontFamily: 'monospace', fontSize: 11, color: C.green, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>Step 1</div>
          <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 28, color: '#fff' }}>Create your free account</div>
          <div style={{ fontFamily: 'sans-serif', fontSize: 14, color: C.muted, marginTop: 6 }}>Takes less than 30 seconds</div>
        </div>
      </FadeIn>

      <FadeIn from={20} delay={6}>
        <div style={{ width: 380, background: C.card, borderRadius: 18, border: `1px solid ${C.border}`, padding: 32 }}>
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>Full Name</div>
            <div style={{ background: C.surface, border: `1px solid rgba(5,217,138,0.3)`, borderRadius: 10, padding: '10px 14px', fontFamily: 'sans-serif', fontSize: 14, color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
              Alex Chen
              <div style={{ width: 1.5, height: 16, background: C.green, opacity: frame % 30 < 15 ? 1 : 0 }} />
            </div>
          </div>
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>Email</div>
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: '10px 14px', fontFamily: 'monospace', fontSize: 13, color: C.text }}>
              {emailText}{emailText.length < 16 && <span style={{ opacity: frame % 20 < 10 ? 1 : 0 }}>|</span>}
            </div>
          </div>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 7 }}>Password</div>
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: '10px 14px', fontFamily: 'monospace', fontSize: 13, color: C.text }}>••••••••••</div>
          </div>
          <div style={{ background: C.green, borderRadius: 10, padding: '12px', textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 14, color: '#000' }}>
            Create Account →
          </div>
        </div>
      </FadeIn>
    </AbsoluteFill>
  )
}

// ── SCENE 3: Command Center ───────────────────────────────────────────────────
function SceneCommandCenter() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const stocks = [
    { s: 'SPY', p: '$537.82', c: '+0.62%', up: true },
    { s: 'NVDA', p: '$875.43', c: '+1.4%', up: true },
    { s: 'TSLA', p: '$248.91', c: '-0.8%', up: false },
    { s: 'AAPL', p: '$182.54', c: '+0.3%', up: true },
  ]
  const crypto = [
    { s: 'BTC', p: '$67,240', c: '+2.1%', up: true },
    { s: 'ETH', p: '$3,412', c: '+1.8%', up: true },
    { s: 'SOL', p: '$142.8', c: '+4.2%', up: true },
  ]

  return (
    <AbsoluteFill style={{ background: C.bg, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <FadeIn delay={0}>
        <div style={{ padding: '20px 28px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 22, color: '#fff' }}>Command Center</div>
            <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted, marginTop: 2 }}>Real-time data across all markets</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ padding: '7px 16px', borderRadius: 9, background: 'rgba(5,217,138,0.1)', border: `1px solid rgba(5,217,138,0.25)`, fontFamily: 'sans-serif', fontSize: 12, color: C.green, fontWeight: 600 }}>⚡ Ask AI</div>
          </div>
        </div>
      </FadeIn>

      {/* Quick nav */}
      <FadeIn from={15} delay={5}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, padding: '16px 28px' }}>
          {[
            { label: 'AI Analyst', sub: 'Trade analysis', color: C.blue, icon: '🤖' },
            { label: 'Memecoin Radar', sub: 'Early detection', color: C.amber, icon: '🔥' },
            { label: 'Polymarket Hub', sub: 'Prediction markets', color: C.purple, icon: '🎯' },
            { label: 'Sentiment Feed', sub: 'Reddit + news', color: C.red, icon: '📊' },
          ].map((item, i) => (
            <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderTop: `2px solid ${item.color}`, borderRadius: 12, padding: '14px 16px' }}>
              <div style={{ fontSize: 18, marginBottom: 8 }}>{item.icon}</div>
              <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 13, color: '#fff', marginBottom: 2 }}>{item.label}</div>
              <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted }}>{item.sub}</div>
            </div>
          ))}
        </div>
      </FadeIn>

      {/* Data grid */}
      <FadeIn from={15} delay={12}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: '0 28px' }}>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Stocks</div>
            {stocks.map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < stocks.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 13, color: '#fff' }}>{s.s}</div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ fontFamily: 'monospace', fontSize: 12, color: C.text }}>{s.p}</div>
                  <div style={{ padding: '2px 7px', borderRadius: 5, background: s.up ? 'rgba(5,217,138,0.1)' : 'rgba(240,69,90,0.1)', color: s.up ? C.green : C.red, fontFamily: 'monospace', fontSize: 11, border: `1px solid ${s.up ? 'rgba(5,217,138,0.2)' : 'rgba(240,69,90,0.2)'}` }}>{s.c}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Crypto</div>
            {crypto.map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < crypto.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 13, color: '#fff' }}>{s.s}</div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ fontFamily: 'monospace', fontSize: 12, color: C.text }}>{s.p}</div>
                  <div style={{ padding: '2px 7px', borderRadius: 5, background: 'rgba(5,217,138,0.1)', color: C.green, fontFamily: 'monospace', fontSize: 11, border: '1px solid rgba(5,217,138,0.2)' }}>{s.c}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>
    </AbsoluteFill>
  )
}

// ── SCENE 4: AI Analyst ───────────────────────────────────────────────────────
function SceneAI() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const userMsg = 'Give me a full trade analysis of NVDA right now'
  const visibleChars = Math.floor(interpolate(frame, [10, 35], [0, userMsg.length], { extrapolateRight: 'clamp' }))

  const aiResponse = `🎯 QUICK TAKE: Bullish — Strong momentum with AI spending cycle tailwind

📍 ENTRY ZONE: $862–$875
🎯 PRICE TARGET: $920 (2wk) / $980 (6wk)
🛑 STOP LOSS: $845
📊 CONFIDENCE: 8/10

🔑 KEY CATALYSTS:
• Data center GPU demand accelerating
• Blackwell architecture ramp on track
• Options flow shows heavy call buying`

  const aiChars = Math.floor(interpolate(frame, [50, 100], [0, aiResponse.length], { extrapolateRight: 'clamp' }))
  const showAI = frame > 45

  return (
    <AbsoluteFill style={{ background: C.bg, display: 'flex', flexDirection: 'column' }}>
      <FadeIn delay={0}>
        <div style={{ padding: '20px 28px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: 'rgba(74,158,255,0.12)', border: `1px solid rgba(74,158,255,0.2)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🤖</div>
          <div>
            <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 16, color: '#fff' }}>AI Trade Analyst</div>
            <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted }}>Gemini 1.5 Flash · Stocks · Crypto · Memecoins</div>
          </div>
        </div>
      </FadeIn>

      <div style={{ flex: 1, padding: '20px 28px', display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'hidden' }}>
        {/* Asset badge */}
        <FadeIn delay={2}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: '12px 18px' }}>
            <div style={{ fontFamily: 'sans-serif', fontWeight: 800, fontSize: 16, color: '#fff' }}>NVDA</div>
            <div style={{ fontFamily: 'monospace', fontSize: 18, color: '#fff' }}>$875.43</div>
            <div style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(5,217,138,0.1)', color: C.green, fontFamily: 'monospace', fontSize: 12, border: '1px solid rgba(5,217,138,0.2)' }}>+1.4%</div>
          </div>
        </FadeIn>

        {/* User message */}
        <FadeIn from={10} delay={5}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ maxWidth: '60%', padding: '11px 16px', borderRadius: '14px 14px 3px 14px', background: 'linear-gradient(135deg, #05d98a, #03a86c)', color: '#000', fontFamily: 'sans-serif', fontSize: 13, fontWeight: 500, lineHeight: 1.55 }}>
              {userMsg.slice(0, visibleChars)}
              {visibleChars < userMsg.length && <span style={{ opacity: frame % 10 < 5 ? 1 : 0 }}>|</span>}
            </div>
          </div>
        </FadeIn>

        {/* AI response */}
        {showAI && (
          <FadeIn from={10} delay={0}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(74,158,255,0.1)', border: `1px solid rgba(74,158,255,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>🤖</div>
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '3px 14px 14px 14px', padding: '14px 18px', fontFamily: 'monospace', fontSize: 12, color: C.text, lineHeight: 1.7, whiteSpace: 'pre-wrap', maxWidth: '75%' }}>
                {aiResponse.slice(0, aiChars)}
                {aiChars < aiResponse.length && <span style={{ background: C.blue, width: 2, display: 'inline-block', height: 14, marginLeft: 2, opacity: frame % 12 < 6 ? 1 : 0 }} />}
              </div>
            </div>
          </FadeIn>
        )}
      </div>

      {/* Input bar */}
      <FadeIn delay={0}>
        <div style={{ padding: '14px 28px', borderTop: `1px solid ${C.border}`, display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: '10px 14px', fontFamily: 'sans-serif', fontSize: 13, color: C.muted }}>Ask about any stock, crypto, or memecoin...</div>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>→</div>
        </div>
      </FadeIn>
    </AbsoluteFill>
  )
}

// ── SCENE 5: Memecoin Radar ───────────────────────────────────────────────────
function SceneMemecoins() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const tokens = [
    { name: 'PEPE2', liq: '$2.1M', vol: '+842%', score: 9, hot: true },
    { name: 'MOONCAT', liq: '$890K', vol: '+421%', score: 8, hot: true },
    { name: 'DEGEN', liq: '$1.4M', vol: '+218%', score: 7, hot: true },
    { name: 'WAGMI', liq: '$340K', vol: '+95%', score: 5, hot: false },
    { name: 'BASED', liq: '$180K', vol: '+62%', score: 4, hot: false },
  ]

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <FadeIn delay={0}>
        <div style={{ padding: '20px 28px 14px', borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ fontSize: 22 }}>🔥</div>
            <div>
              <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 20, color: '#fff' }}>Memecoin Radar</div>
              <div style={{ fontFamily: 'monospace', fontSize: 10, color: C.muted, marginTop: 2 }}>Early detection on Solana · BSC · ETH</div>
            </div>
          </div>
        </div>
      </FadeIn>

      <FadeIn from={15} delay={6}>
        <div style={{ padding: '14px 28px' }}>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, overflow: 'hidden' }}>
            {/* Table header */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 0.8fr 0.8fr', padding: '10px 16px', background: C.surface, borderBottom: `1px solid ${C.border}` }}>
              {['TOKEN', 'LIQUIDITY', 'VOL SPIKE', 'HOT SCORE', 'STATUS'].map(h => (
                <div key={h} style={{ fontFamily: 'monospace', fontSize: 9, color: C.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{h}</div>
              ))}
            </div>
            {tokens.map((t, i) => {
              const visible = frame > i * 8 + 8
              if (!visible) return null
              return (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 0.8fr 0.8fr', padding: '12px 16px', borderBottom: i < tokens.length - 1 ? `1px solid ${C.border}` : 'none', alignItems: 'center' }}>
                  <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 13, color: '#fff' }}>{t.name}</div>
                  <div style={{ fontFamily: 'monospace', fontSize: 12, color: C.text }}>{t.liq}</div>
                  <div style={{ fontFamily: 'monospace', fontSize: 12, color: C.green }}>{t.vol}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontSize: 12 }}>🔥</span>
                    <span style={{ fontFamily: 'monospace', fontSize: 12, color: t.score >= 7 ? C.red : C.amber, fontWeight: 600 }}>{t.score}/10</span>
                  </div>
                  {t.hot
                    ? <div style={{ padding: '3px 10px', borderRadius: 6, background: 'rgba(245,166,35,0.12)', border: '1px solid rgba(245,166,35,0.25)', color: C.amber, fontFamily: 'monospace', fontSize: 10, fontWeight: 700, display: 'inline-block' }}>🔥 HOT</div>
                    : <div style={{ padding: '3px 10px', borderRadius: 6, background: 'rgba(148,185,255,0.05)', border: `1px solid ${C.border}`, color: C.muted, fontFamily: 'monospace', fontSize: 10, display: 'inline-block' }}>WATCH</div>
                  }
                </div>
              )
            })}
          </div>
        </div>
      </FadeIn>

      <FadeIn from={10} delay={20}>
        <div style={{ padding: '0 28px' }}>
          <div style={{ background: 'rgba(5,217,138,0.06)', border: '1px solid rgba(5,217,138,0.18)', borderRadius: 12, padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ fontSize: 16 }}>🤖</div>
            <div>
              <div style={{ fontFamily: 'sans-serif', fontWeight: 600, fontSize: 13, color: C.green, marginBottom: 4 }}>AI Pattern Alert — PEPE2</div>
              <div style={{ fontFamily: 'monospace', fontSize: 11, color: C.text, lineHeight: 1.6 }}>Liquidity added 4.2x in 8 minutes. 2,400 new holders. Social mentions up 680% on CT. Pattern matches pre-pump profile.</div>
            </div>
          </div>
        </div>
      </FadeIn>
    </AbsoluteFill>
  )
}

// ── SCENE 6: CTA ─────────────────────────────────────────────────────────────
function SceneCTA() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const scale = spring({ frame, fps, config: { damping: 14, stiffness: 100 }, from: 0.9, to: 1 })

  return (
    <AbsoluteFill style={{ background: C.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', top: '15%', left: '50%', width: 500, height: 500, transform: 'translate(-50%, -50%)', borderRadius: '50%', background: 'radial-gradient(circle, rgba(5,217,138,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />
      
      <div style={{ transform: `scale(${scale})`, textAlign: 'center', maxWidth: 560 }}>
        <FadeIn delay={0}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
            <Logo />
          </div>
        </FadeIn>
        <FadeIn from={20} delay={8}>
          <div style={{ fontFamily: 'sans-serif', fontWeight: 700, fontSize: 36, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: 16 }}>
            Trade smarter.<br />
            <span style={{ color: C.green }}>Start for free today.</span>
          </div>
        </FadeIn>
        <FadeIn from={15} delay={18}>
          <div style={{ fontFamily: 'sans-serif', fontSize: 15, color: C.muted, marginBottom: 36, lineHeight: 1.6 }}>
            Your AI trading partner across stocks, crypto, memecoins, and prediction markets — all in one place.
          </div>
        </FadeIn>
        <FadeIn from={10} delay={26}>
          <div style={{ display: 'inline-flex', gap: 12 }}>
            <div style={{ padding: '14px 32px', borderRadius: 12, background: C.green, color: '#000', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 15 }}>Get Started Free →</div>
            <div style={{ padding: '14px 28px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, color: C.text, fontFamily: 'sans-serif', fontWeight: 500, fontSize: 15 }}>See Demo</div>
          </div>
        </FadeIn>
      </div>
    </AbsoluteFill>
  )
}

// ── ROOT COMPOSITION ─────────────────────────────────────────────────────────
export const DemoComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence from={0} durationInFrames={90}><SceneWelcome /></Sequence>
      <Sequence from={90} durationInFrames={90}><SceneSignup /></Sequence>
      <Sequence from={180} durationInFrames={105}><SceneCommandCenter /></Sequence>
      <Sequence from={285} durationInFrames={120}><SceneAI /></Sequence>
      <Sequence from={405} durationInFrames={105}><SceneMemecoins /></Sequence>
      <Sequence from={510} durationInFrames={90}><SceneCTA /></Sequence>
    </AbsoluteFill>
  )
}
