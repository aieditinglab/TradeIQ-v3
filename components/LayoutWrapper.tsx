'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Sidebar from './Sidebar'
import TickerBar from './TickerBar'
import MobileNav from './MobileNav'
import { getSession } from '@/lib/auth'

const AUTH_ROUTES = ['/login', '/signup']

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [checked, setChecked] = useState(false)
  const [authed, setAuthed] = useState(false)

  const isAuthPage = AUTH_ROUTES.includes(pathname)

  useEffect(() => {
    const session = getSession()
    if (!session && !isAuthPage) {
      router.replace('/login')
    } else {
      setAuthed(!!session)
      setChecked(true)
    }
  }, [pathname, isAuthPage, router])

  // Auth pages: render immediately without sidebar
  if (isAuthPage) {
    return <>{children}</>
  }

  // Protected pages: wait for auth check
  if (!checked) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div className="spinner" />
      </div>
    )
  }

  if (!authed) return null

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <TickerBar />
        <div className="page">{children}</div>
      </div>
      <MobileNav />
    </div>
  )
}
