'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Bot, Flame, Target, BarChart2, LineChart, Star, Zap, Activity, LogOut, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { getSession, logOut, getUserInitials } from '@/lib/auth'

const NAV = [
  { href: '/',           icon: LayoutDashboard, label: 'Command Center', accent: '5,217,138' },
  { href: '/ai',         icon: Bot,             label: 'AI Analyst',     accent: '74,158,255' },
  { href: '/memecoins',  icon: Flame,           label: 'Memecoin Radar', accent: '245,166,35' },
  { href: '/polymarket', icon: Target,          label: 'Polymarket Hub', accent: '167,139,250' },
  { href: '/sentiment',  icon: BarChart2,       label: 'Sentiment Feed', accent: '240,69,90' },
  { href: '/charts',     icon: LineChart,       label: 'Charts',         accent: '5,217,138' },
  { href: '/watchlist',  icon: Star,            label: 'Watchlist',      accent: '245,166,35' },
]

export default function Sidebar() {
  const path = usePathname()
  const router = useRouter()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const user = getSession()

  const handleLogout = () => {
    logOut()
    router.replace('/login')
  }

  return (
    <nav className="sidebar">
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, flexShrink: 0, background: 'linear-gradient(135deg, #05d98a, #03a86c)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 14px rgba(5,217,138,0.3)' }}>
            <Zap size={15} color="#000" fill="#000" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 16, color: '#fff', letterSpacing: '-0.01em' }}>TradeIQ</div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', fontFamily: 'var(--mono)', marginTop: 1 }}>AI DAY TRADING</div>
          </div>
        </div>
      </div>
      <div style={{ padding: '10px 8px', flex: 1, overflowY: 'auto' }}>
        <div style={{ fontSize: 9, fontFamily: 'var(--mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-faint)', padding: '4px 10px', marginBottom: 2 }}>Navigate</div>
        {NAV.map(({ href, icon: Icon, label, accent }) => {
          const active = path === href
          const color = `rgb(${accent})`
          return (
            <Link key={href} href={href} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 10px', borderRadius: 9, marginBottom: 1, background: active ? `rgba(${accent},0.09)` : 'transparent', color: active ? color : 'var(--text-muted)', fontWeight: active ? 600 : 400, fontSize: 13, transition: 'all 0.15s', textDecoration: 'none', position: 'relative' }}
              onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)' } }}
              onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)' } }}>
              {active && <div style={{ position: 'absolute', left: 0, top: '15%', height: '70%', width: 2.5, borderRadius: '0 2px 2px 0', background: color, boxShadow: `0 0 8px ${color}` }} />}
              <Icon size={14} />
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
      <div style={{ padding: '10px 14px 6px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
          <Activity size={10} color="var(--green)" />
          <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>All Systems Live</span>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 6px var(--green)', marginLeft: 'auto' }} className="pulse" />
        </div>
        <div style={{ fontSize: 9, color: 'var(--text-faint)', fontFamily: 'var(--mono)', lineHeight: 1.6 }}>
          Finnhub · CoinGecko · DexScreener<br />Polymarket · Gemini AI
        </div>
      </div>
      {user && (
        <div style={{ padding: '8px 12px 12px', borderTop: '1px solid var(--border)', position: 'relative' }}>
          <button onClick={() => setShowUserMenu(m => !m)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 9, padding: '8px 10px', borderRadius: 9, background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 0.15s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'}
            onMouseLeave={e => { if (!showUserMenu) (e.currentTarget as HTMLElement).style.background = 'transparent' }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, rgba(5,217,138,0.2), rgba(74,158,255,0.2))', border: '1px solid var(--border-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mono)', fontWeight: 700, fontSize: 11, color: '#fff', flexShrink: 0 }}>
              {getUserInitials(user.name)}
            </div>
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
              <div style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'var(--mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
            </div>
            <ChevronDown size={11} color="var(--text-muted)" style={{ flexShrink: 0, transform: showUserMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>
          {showUserMenu && (
            <div style={{ position: 'absolute', bottom: '100%', left: 12, right: 12, background: 'var(--card)', border: '1px solid var(--border-md)', borderRadius: 10, padding: 6, boxShadow: '0 8px 32px rgba(0,0,0,0.4)', zIndex: 50, marginBottom: 4 }}>
              <button onClick={handleLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 7, color: 'var(--red)', fontFamily: 'var(--sans)', fontSize: 13, cursor: 'pointer', background: 'none', border: 'none' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(240,69,90,0.08)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                <LogOut size={13} />Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
