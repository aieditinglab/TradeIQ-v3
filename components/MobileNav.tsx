'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Bot, Flame, Target, BarChart2, LineChart, Star } from 'lucide-react'

const NAV = [
  { href: '/', icon: LayoutDashboard, label: 'Home', accent: '5,217,138' },
  { href: '/ai', icon: Bot, label: 'AI', accent: '74,158,255' },
  { href: '/memecoins', icon: Flame, label: 'Radar', accent: '245,166,35' },
  { href: '/polymarket', icon: Target, label: 'Markets', accent: '167,139,250' },
  { href: '/sentiment', icon: BarChart2, label: 'Signals', accent: '240,69,90' },
  { href: '/watchlist', icon: Star, label: 'Watch', accent: '245,166,35' },
]

export default function MobileNav() {
  const path = usePathname()
  return (
    <nav className="mobile-nav">
      {NAV.map(({ href, icon: Icon, label, accent }) => {
        const active = path === href
        const color = `rgb(${accent})`
        return (
          <Link key={href} href={href} className={`mobile-nav-item ${active ? 'mobile-nav-active' : ''}`} style={{ color: active ? color : 'var(--text-muted)' }}>
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
