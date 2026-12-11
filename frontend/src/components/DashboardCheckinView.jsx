import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, LogOut, Plus, ShieldCheck, Trash2, Upload, UserCheck } from 'lucide-react'
import { MOODS } from '../data/mockData'
import { createCheckin, createItem, deleteItem, getCheckins, getItems } from '../api'

function buildDecisionFromCheckin(checkin, onLaunchPuzzle, onLaunchProfile) {
  if (!checkin) return null
  if (checkin.mode === 'BOUNCE-BACK MODE') {
    return {
      mode: checkin.mode,
      kpiLabel: 'Bounce-Back Puzzle',
      kpiSub: 'Low-energy game mode active',
      badgeClass: 'bg-amber-500/20 text-amber-300',
      risk: checkin.risk,
      reason: checkin.reason,
      ctaText: 'Launch 12-min Note-to-Puzzle Session →',
      ctaAction: onLaunchPuzzle,
    }
  }
  if (checkin.mode === 'GUIDED CLARITY MODE') {
    return {
      mode: checkin.mode,
      kpiLabel: 'Guided Clarity',
      kpiSub: 'Skill-gap roadmap focus',
      badgeClass: 'bg-indigo-500/20 text-indigo-300',
      risk: checkin.risk,
      reason: checkin.reason,
      ctaText: 'View Skill Profile & Next Project →',
      ctaAction: onLaunchProfile,
    }
  }
  return {
    mode: checkin.mode,
    kpiLabel: 'Normal Focus',
    kpiSub: 'Full 0-to-Expertise study plan',
    badgeClass: 'bg-emerald-500/20 text-emerald-300',
    risk: checkin.risk,
    reason: checkin.reason,
    ctaText: 'Or Warm Up with Quick Puzzles →',
    ctaAction: onLaunchPuzzle,
  }
}

export default function DashboardCheckinView({
  domain,
  authUser,
  onLogout,
  onGoToLogin,
  onLaunchPuzzle,
  onLaunchProfile,
  onNoteUploaded,
  uploadedFileName,
}) {
  const [mood, setMood] = useState('Exhausted')
  const [reflection, setReflection] = useState(
    'Back-to-back college lab submissions today, feeling really drained.'
  )
  const [minutes, setMinutes] = useState(20)
  const [decision, setDecision] = useState(null)
  const [items, setItems] = useState([])
  const [itemsLoading, setItemsLoading] = useState(true)
  const [itemsError, setItemsError] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    let active = true
    setItemsLoading(true)
    getItems()
      .then((data) => {
        if (!active) return
        setItems(data)
        setItemsError('')
      })
      .catch((err) => {
        if (!active) return
        setItemsError(err.message || 'Could not load roadmap items from backend')
      })
      .finally(() => {
        if (active) setItemsLoading(false)
      })

    getCheckins()
      .then((rows) => {
        if (!active || !rows?.length) return
        const latest = rows[0]
        setMood(latest.mood)
        setReflection(latest.reflection)
        setMinutes(latest.minutes)
        setDecision(buildDecisionFromCheckin(latest, onLaunchPuzzle, onLaunchProfile))
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [])

  const handleAddItem = async (e) => {
    e.preventDefault()
    const trimmed = newTitle.trim()
    if (!trimmed || submitting) return

    setSubmitting(true)
    setItemsError('')
    try {
      const created = await createItem({
        title: trimmed,
        domain: domain || 'AI / ML Engineer',
        meta: 'Custom Module • Added by Learner',
        status: 'active',
      })
      setItems((prev) => [created, ...prev])
      setNewTitle('')
    } catch (err) {
      setItemsError(err.message || 'Failed to add item')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteItem = async (id) => {
    setItemsError('')
    try {
      await deleteItem(id)
      setItems((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setItemsError(err.message || 'Failed to delete item')
    }
  }

  const handleAnalyze = async () => {
    try {
      const saved = await createCheckin({ mood, reflection, minutes })
      setDecision(buildDecisionFromCheckin(saved, onLaunchPuzzle, onLaunchProfile))
    } catch (err) {
      console.error('Failed to save check-in:', err)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      onNoteUploaded(file.name)
    }
  }

  return (
    <div className="space-y-5">
      {/* User Space Verification Card */}
      {authUser ? (
        <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-slate-100">
                  User Space: {authUser.name}
                </span>
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Signed In Correctly
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Email: <span className="text-slate-200 font-medium">{authUser.email}</span> • User
                ID: <span className="font-mono text-slate-300">#{authUser.id}</span> •{' '}
                {authUser.domain} ({authUser.level})
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </button>
        </div>
      ) : (
        <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-300">
            Not signed in yet. Sign up or log in with your email ID and password to verify your
            User Space.
          </div>
          <button
            type="button"
            onClick={onGoToLogin}
            className="px-3 py-1.5 rounded-lg bg-indigo-500 text-white text-xs font-semibold hover:bg-indigo-400 transition"
          >
            Go to Login / Sign Up
          </button>
        </div>
      )}

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">0 → Expertise Progress</div>
          <div className="text-xl font-bold mt-1 text-slate-100">
            64% <span className="text-xs font-normal text-slate-400">Intermediate</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full" style={{ width: '64%' }} />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Current Adaptive Mode</div>
          <div className="text-xl font-bold mt-1 text-indigo-400">
            {decision ? decision.kpiLabel : 'Normal Focus'}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {decision ? decision.kpiSub : "Complete check-in to adapt today's plan"}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Consistency Shield</div>
          <div className="text-xl font-bold mt-1 text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5" />
            Active
          </div>
          <div className="text-xs text-slate-400 mt-1">
            10-min puzzle session protects your streak
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Left: 30-Second Mindset Check-In */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-100">Daily 30-Second Check-In</h2>
              <p className="text-xs text-slate-400">
                100% private — helps AI adapt your workload today
              </p>
            </div>
            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400">Private</span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-200 block">
              How are you feeling right now?
            </label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => {
                const selected = mood === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                      selected
                        ? 'border-indigo-500 bg-indigo-500 text-white font-medium'
                        : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {m.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-200 block">
              What&apos;s on your mind? (NLP Check-In)
            </label>
            <textarea
              rows={2}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-medium text-slate-200">Available time today</label>
              <span className="font-mono font-semibold text-indigo-300">{minutes} mins</span>
            </div>
            <input
              type="range"
              min={10}
              max={120}
              step={5}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            className="w-full py-2.5 rounded-lg bg-indigo-500 text-white text-xs font-semibold hover:bg-indigo-400 transition"
          >
            Analyze Mindset & Adapt Today&apos;s Plan
          </button>

          {decision && (
            <div className="rounded-lg border border-slate-700 bg-slate-950 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${decision.badgeClass}`}>
                  {decision.mode}
                </span>
                <span className="text-xs text-slate-400">{decision.risk}</span>
              </div>
              <p className="text-xs text-slate-200">{decision.reason}</p>
              <button
                type="button"
                onClick={decision.ctaAction}
                className="text-xs font-semibold text-indigo-400 hover:underline"
              >
                {decision.ctaText}
              </button>
            </div>
          )}
        </div>

        {/* Right: 0 to Expertise Roadmap & Notes */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-100">0 → Expertise Roadmap</h2>
              <p className="text-xs text-slate-400">
                Verified domain notes + your uploaded notes
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.md,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Notes
            </button>
          </div>

          {uploadedFileName && (
            <div className="text-xs px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-medium">
              ✓ &quot;{uploadedFileName}&quot; indexed into study chunks for Puzzle Mode!
            </div>
          )}

          <form onSubmit={handleAddItem} className="flex gap-2">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add new roadmap module..."
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={submitting || !newTitle.trim()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-500 text-white text-xs font-medium hover:bg-indigo-400 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>

          {itemsError && (
            <div className="text-xs px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300">
              {itemsError}
            </div>
          )}

          <div className="space-y-2.5">
            {itemsLoading ? (
              <div className="text-xs text-slate-400 py-3">Loading roadmap from backend...</div>
            ) : items.length === 0 ? (
              <div className="text-xs text-slate-400 py-3">No roadmap items yet. Add one above!</div>
            ) : (
              items.map((mod) => (
                <div
                  key={mod.id}
                  className={`p-3 rounded-lg border bg-slate-950 flex items-center justify-between gap-2 ${
                    mod.status === 'active'
                      ? 'border-indigo-500'
                      : mod.status === 'locked'
                      ? 'border-slate-800 opacity-65'
                      : 'border-slate-800'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-100">{mod.title}</div>
                    <div className="text-xs text-slate-400">
                      {mod.meta || mod.domain}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {mod.status === 'completed' && (
                      <span className="text-xs font-semibold text-emerald-400">Completed ✓</span>
                    )}
                    {mod.status === 'active' && (
                      <button
                        type="button"
                        onClick={onLaunchPuzzle}
                        className="text-xs px-2.5 py-1 rounded bg-indigo-500 text-white font-medium hover:bg-indigo-400"
                      >
                        Play Puzzles
                      </button>
                    )}
                    {mod.status === 'locked' && (
                      <span className="text-xs text-slate-500">Locked</span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(mod.id)}
                      title="Delete module"
                      className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
