import { useState } from 'react'
import { CheckCircle2, Copy } from 'lucide-react'
import { COMPLETED_PROJECTS, VERIFIED_SKILLS } from '../data/mockData'

export default function SkillProfileView({ studentName, domain, puzzlesSolvedCount }) {
  const [copied, setCopied] = useState(false)

  const initials = (studentName || 'Aarav Sharma')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('https://mindpath.ai/profile/SP-2026-8841').catch(() => {})
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 3500)
  }

  return (
    <div className="space-y-5">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-lg shrink-0">
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-slate-100">{studentName}</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
                ✓ Verified Profile
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Aspiring {domain} • Verification ID:{' '}
              <span className="font-mono font-semibold text-slate-200">SP-2026-8841</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-500 text-white text-xs font-semibold hover:bg-indigo-400 transition"
        >
          <Copy className="w-3.5 h-3.5" />
          Copy Resume Link
        </button>
      </div>

      {copied && (
        <div className="text-xs px-3 py-2 rounded-lg bg-slate-900 border border-emerald-500 text-emerald-400 font-medium">
          ✓ Copied public link: https://mindpath.ai/profile/SP-2026-8841 (Private mindset logs are
          excluded)
        </div>
      )}

      {/* Recruiter Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Verified Domain Mastery</div>
          <div className="text-xl font-bold mt-1 text-slate-100">78%</div>
          <div className="text-xs text-emerald-400 mt-0.5">Intermediate → Expert</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Consistency Score</div>
          <div className="text-xl font-bold mt-1 text-slate-100">94%</div>
          <div className="text-xs text-slate-400 mt-0.5">28-Day Verified Streak</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Puzzles & Assessments</div>
          <div className="text-xl font-bold mt-1 text-slate-100">
            {142 + puzzlesSolvedCount} Solved
          </div>
          <div className="text-xs text-slate-400 mt-0.5">89% Grounded Accuracy</div>
        </div>
      </div>

      {/* Skills & Projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3.5">
          <h3 className="text-sm font-semibold text-slate-100">Verified Domain Skills</h3>
          <div className="space-y-3 text-xs">
            {VERIFIED_SKILLS.map((skill) => (
              <div key={skill.name}>
                <div className="flex justify-between mb-1 text-slate-200">
                  <span>{skill.name}</span>
                  <span className="font-semibold">{skill.pct}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${skill.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-100">Completed Mini-Projects</h3>
          <div className="space-y-2.5 text-xs">
            {COMPLETED_PROJECTS.map((proj) => (
              <div
                key={proj.title}
                className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-start gap-2"
              >
                <div>
                  <div className="font-semibold text-slate-100">{proj.title}</div>
                  <div className="text-slate-400 mt-0.5">{proj.meta}</div>
                </div>
                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
