export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

interface StoredUser extends User {
  password: string
}

export function getStoredUsers(): StoredUser[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem('tradeiq_users') || '[]') } catch { return [] }
}

export function getSession(): User | null {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem('tradeiq_session') || 'null') } catch { return null }
}

export function signUp(name: string, email: string, password: string): { user: User | null; error: string | null } {
  const users = getStoredUsers()
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { user: null, error: 'An account with this email already exists.' }
  }
  const user: User = { id: Date.now().toString(), name: name.trim(), email: email.toLowerCase().trim(), createdAt: new Date().toISOString() }
  users.push({ ...user, password })
  localStorage.setItem('tradeiq_users', JSON.stringify(users))
  localStorage.setItem('tradeiq_session', JSON.stringify(user))
  return { user, error: null }
}

export function logIn(email: string, password: string): { user: User | null; error: string | null } {
  const users = getStoredUsers()
  const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
  if (!found) return { user: null, error: 'Invalid email or password.' }
  const user: User = { id: found.id, name: found.name, email: found.email, createdAt: found.createdAt }
  localStorage.setItem('tradeiq_session', JSON.stringify(user))
  return { user, error: null }
}

export function logOut() {
  localStorage.removeItem('tradeiq_session')
}

export function getUserInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}
