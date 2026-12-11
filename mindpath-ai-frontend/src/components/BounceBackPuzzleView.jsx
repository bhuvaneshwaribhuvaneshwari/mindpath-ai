import { useState } from 'react'
import { BUILTIN_NOTES, INITIAL_UPLOADED_NOTES, PUZZLES } from '../data/mockData'

export default function BounceBackPuzzleView({
  puzzlesSolvedCount,
  onPuzzleCorrect,
  uploadedFileName,
}) {
  const [noteSource, setNoteSource] = useState('builtin')
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)

  const puzzle = PUZZLES[currentIdx]
  const answered = selectedOption !== null
  const isCorrect = selectedOption === puzzle.correct

  const handleSelectOption = (idx) => {
    if (answered) return
    setSelectedOption(idx)
    if (idx === puzzle.correct) {
      onPuzzleCorrect()
    }
  }

  const handleNext = () => {
    setSelectedOption(null)
    setCurrentIdx((prev) => (prev + 1) % PUZZLES.length)
  }

  const activeNotes = noteSource === 'builtin' ? BUILTIN_NOTES : INITIAL_UPLOADED_NOTES

  return (
    <div className="space-y-5">
      {/* Mode Banner */}
      <div className="bg-slate-900 border border-indigo-500 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wide">
            Bounce-Back Mode Active • Low Energy Friendly
          </div>
          <div className="text-sm font-semibold text-slate-100 mt-0.5">
            Decision Trees & Overfitting — Puzzles from Your Covered Notes
          </div>
        </div>
        <div className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200">
          Curiosity Goal: {puzzlesSolvedCount} / {PUZZLES.length} Solved
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left: Grounded Notes Panel */}
        <div className="md:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-100">Source Study Notes</h3>
            <select
              value={noteSource}
              onChange={(e) => setNoteSource(e.target.value)}
              className="text-xs rounded border border-slate-700 bg-slate-950 text-slate-200 px-2 py-1"
            >
              <option value="builtin">Built-in Domain Notes</option>
              <option value="uploaded">
                {uploadedFileName ? `Uploaded (${uploadedFileName})` : 'My Uploaded Notes (PDF)'}
              </option>
            </select>
          </div>

          <div className="space-y-2.5 text-xs leading-relaxed">
            {activeNotes.map((note) => (
              <div
                key={note.section}
                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300"
              >
                <div
                  className={`font-semibold mb-1 ${
                    noteSource === 'builtin' ? 'text-indigo-400' : 'text-emerald-400'
                  }`}
                >
                  {note.section}
                </div>
                {note.text}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Interactive Puzzle Card */}
        <div className="md:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-800 text-indigo-300">
              {puzzle.type}
            </span>
            <span className="text-xs font-semibold text-emerald-400">+25 XP</span>
          </div>

          <p className="text-sm font-medium text-slate-100 leading-relaxed">{puzzle.prompt}</p>

          <div className="space-y-2">
            {puzzle.options.map((opt, idx) => {
              let optionStyle =
                'border-slate-700 bg-slate-950 text-slate-200 hover:border-indigo-500'
              if (answered && idx === selectedOption) {
                optionStyle = isCorrect
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-200 font-semibold'
                  : 'border-rose-500 bg-rose-500/10 text-rose-200'
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-3 rounded-lg border text-xs transition ${optionStyle}`}
                >
                  {opt}
                </button>
              )
            })}
          </div>

          {answered && (
            <div
              className={`rounded-lg p-3 text-xs space-y-1.5 border bg-slate-950 ${
                isCorrect ? 'border-emerald-500' : 'border-rose-500'
              }`}
            >
              <div
                className={`font-semibold ${
                  isCorrect ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isCorrect
                  ? '✓ Correct! +25 XP earned'
                  : 'Not quite — check the verified note below:'}
              </div>
              <div className="text-slate-400">{puzzle.citation}</div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <span
              className={`text-xs ${
                puzzlesSolvedCount >= 3
                  ? 'font-semibold text-emerald-400'
                  : 'text-slate-400'
              }`}
            >
              {puzzlesSolvedCount >= 3
                ? '🎉 Consistency Streak Protected!'
                : 'Solve 3 puzzles to protect your streak!'}
            </span>
            {answered && (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-1.5 rounded-lg bg-indigo-500 text-white text-xs font-semibold hover:bg-indigo-400"
              >
                Next Puzzle →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
