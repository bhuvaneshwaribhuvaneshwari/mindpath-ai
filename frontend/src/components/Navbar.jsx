import { Flame, Zap } from 'lucide-react'

const TABS = [
  { id: 'auth', label: '0. Login & Domain' },
  { id: 'dashboard', label: '1. Dashboard & Check-In' },
  { id: 'puzzle', label: '2. Bounce-Back Puzzle' },
  { id: 'profile', label: '3. Reputed Skill Profile' },
]

export default function Navbar({ activeTab, onSwitchTab, domain, level, streak, xp, authUser }) {
  return (
    <header className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-bold text-base shrink-0">
          M
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-sm sm:text-base text-slate-100 truncate">
            MindPath AI
          </div>
          <div className="text-xs text-slate-400 truncate">
            0 → Expertise • {domain} ({level})
          </div>
        </div>
      </div>

      <nav className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onSwitchTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                isActive
                  ? 'bg-indigo-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </nav>

      <div className="flex items-center gap-2 text-xs">
        {authUser && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-medium">
            ✓ {authUser.email}
          </span>
        )}
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 text-amber-400 font-medium">
          <Flame className="w-3.5 h-3.5" />
          {streak}-Day Streak
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 text-indigo-300 font-medium">
          <Zap className="w-3.5 h-3.5" />
          {xp} XP
        </span>
      </div>
    </header>
  )
}
