import { useState } from 'react'
import { Lock } from 'lucide-react'
import { DOMAINS, LEVELS } from '../data/mockData'
import { loginUser, signupUser } from '../api'

export default function AuthDomainView({
  studentName,
  setStudentName,
  domain,
  setDomain,
  level,
  setLevel,
  onEnterWorkspace,
}) {
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('aarav.sharma@college.edu')
  const [password, setPassword] = useState('password123')
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setErrorMessage('')
    setStatusMessage('')
    setSubmitting(true)

    try {
      if (authMode === 'signup') {
        const res = await signupUser({
          name: studentName,
          email,
          password,
          domain,
          level,
        })
        setStatusMessage(
          `✓ Successfully signed in! Account created for ${res.user.email}. Now login with your email ID and password to open your User Space.`
        )
        setAuthMode('login')
        setEmail(res.user.email)
        setPassword('')
      } else {
        const res = await loginUser({ email, password })
        onEnterWorkspace(res.user)
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Left: Login / Sign Up Credentials */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-100">Student Login / Sign Up</h2>
            <p className="text-xs text-slate-400">
              Private individual workspace — your mindset logs stay 100% private
            </p>
          </div>
          <div className="flex rounded-lg border border-slate-700 overflow-hidden text-xs shrink-0">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`px-2.5 py-1 font-medium ${
                authMode === 'login' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className={`px-2.5 py-1 font-medium ${
                authMode === 'signup' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        {authMode === 'signup' && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-200 block">
              Full Name (for your Reputed Skill Profile)
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-200 block">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-200 block">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {statusMessage && (
          <div className="text-xs px-3 py-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-medium">
            {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div className="text-xs px-3 py-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 font-medium">
            {errorMessage}
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-950 border border-slate-800 rounded-lg p-2.5">
          <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          Secured with scrypt password hashing &amp; SQLite user verification.
        </div>
      </div>

      {/* Right: Domain & Starting Level Selection */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Choose Your Domain & Starting Level
          </h2>
          <p className="text-xs text-slate-400">
            We build your 0 → Expertise roadmap & verified notes around this goal
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-200 block">
            Target Domain / Job Role
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DOMAINS.map((d) => {
              const selected = domain === d.id
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDomain(d.id)}
                  className={`text-left p-3 rounded-lg border text-xs transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-500/10 text-slate-100'
                      : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="font-semibold">{d.title}</div>
                  <div className="text-slate-400 mt-0.5">{d.subtitle}</div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-200 block">
            Current Knowledge Level
          </label>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((lvl) => {
              const selected = level === lvl
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-500 text-white font-medium'
                      : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-indigo-500 text-white text-xs font-semibold hover:bg-indigo-400 disabled:opacity-50 transition"
        >
          {submitting
            ? 'Please wait...'
            : authMode === 'signup'
            ? 'Sign Up & Create Account →'
            : 'Login & Enter My User Space →'}
        </button>
      </div>
    </form>
  )
}
