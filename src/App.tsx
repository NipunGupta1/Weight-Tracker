import { useEffect, useState } from 'react'
import BottomNav, { type Tab } from './components/BottomNav'
import Dashboard from './pages/Dashboard'
import LogPage from './pages/LogPage'
import History from './pages/History'
import Settings from './pages/Settings'
import { ensureProfile } from './db/db'
import type { UserProfile } from './types'

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [logMode, setLogMode] = useState<'weight' | 'food'>('weight')
  const [profile, setProfile] = useState<UserProfile | null>(null)

  useEffect(() => {
    ensureProfile().then(setProfile)
  }, [])

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--color-paper)' }}>
        <p className="font-display text-lg" style={{ color: 'var(--color-moss)' }}>
          Journey
        </p>
      </div>
    )
  }

  function quickAdd(mode: 'weight' | 'food') {
    setLogMode(mode)
    setTab('log')
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-paper)' }}>
      {tab === 'dashboard' && <Dashboard profile={profile} onQuickAdd={quickAdd} />}
      {tab === 'log' && <LogPage profile={profile} mode={logMode} setMode={setLogMode} />}
      {tab === 'history' && <History profile={profile} />}
      {tab === 'settings' && <Settings profile={profile} onUpdate={setProfile} />}
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}
