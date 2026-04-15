// Centralised persistent storage helpers — all data keyed by userId

export function getKey(userId: string, key: string) {
  return `tradeiq_${userId}_${key}`
}

export function getItem<T>(userId: string, key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(getKey(userId, key))
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch { return fallback }
}

export function setItem<T>(userId: string, key: string, value: T): void {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(getKey(userId, key), JSON.stringify(value)) } catch {}
}

export function removeItem(userId: string, key: string): void {
  if (typeof window === 'undefined') return
  try { localStorage.removeItem(getKey(userId, key)) } catch {}
}

// Specific helpers
export const WatchlistStorage = {
  get: (userId: string) => getItem<string[]>(userId, 'watchlist', ['AAPL','NVDA','TSLA','MSFT','BTC','ETH','SOL','COIN']),
  set: (userId: string, list: string[]) => setItem(userId, 'watchlist', list),
}

export const AIHistoryStorage = {
  get: (userId: string) => getItem<any[]>(userId, 'ai_history', []),
  set: (userId: string, msgs: any[]) => setItem(userId, 'ai_history', msgs.slice(-40)),
  clear: (userId: string) => removeItem(userId, 'ai_history'),
}

export const AlertsStorage = {
  get: (userId: string) => getItem<any[]>(userId, 'alerts', []),
  set: (userId: string, alerts: any[]) => setItem(userId, 'alerts', alerts),
}

export const UserPrefsStorage = {
  get: (userId: string) => getItem(userId, 'prefs', { defaultChain: 'solana', aiModel: 'flash', notifications: true }),
  set: (userId: string, prefs: any) => setItem(userId, 'prefs', prefs),
}
