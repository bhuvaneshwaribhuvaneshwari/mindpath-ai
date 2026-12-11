import { useState } from 'react'
import Navbar from './components/Navbar'
import AuthDomainView from './components/AuthDomainView'
import DashboardCheckinView from './components/DashboardCheckinView'
import BounceBackPuzzleView from './components/BounceBackPuzzleView'
import SkillProfileView from './components/SkillProfileView'

export default function App() {
  const [activeTab, setActiveTab] = useState('auth')
  const [studentName, setStudentName] = useState('Aarav Sharma')
  const [domain, setDomain] = useState('AI / ML Engineer')
  const [level, setLevel] = useState('Complete Beginner (0)')
  const [streak, setStreak] = useState(12)
  const [xp, setXp] = useState(1450)
  const [puzzlesSolvedCount, setPuzzlesSolvedCount] = useState(0)
  const [uploadedFileName, setUploadedFileName] = useState('')

  const handlePuzzleCorrect = () => {
    setXp((prev) => prev + 25)
    setPuzzlesSolvedCount((prev) => {
      const next = prev + 1
      if (next === 3) {
        setStreak((s) => s + 1)
      }
      return next
    })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-5 space-y-5">
        <Navbar
          activeTab={activeTab}
          onSwitchTab={setActiveTab}
          domain={domain}
          level={level}
          streak={streak}
          xp={xp}
        />

        {activeTab === 'auth' && (
          <AuthDomainView
            studentName={studentName}
            setStudentName={setStudentName}
            domain={domain}
            setDomain={setDomain}
            level={level}
            setLevel={setLevel}
            onEnterWorkspace={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardCheckinView
            onLaunchPuzzle={() => setActiveTab('puzzle')}
            onLaunchProfile={() => setActiveTab('profile')}
            onNoteUploaded={setUploadedFileName}
            uploadedFileName={uploadedFileName}
          />
        )}

        {activeTab === 'puzzle' && (
          <BounceBackPuzzleView
            puzzlesSolvedCount={puzzlesSolvedCount}
            onPuzzleCorrect={handlePuzzleCorrect}
            uploadedFileName={uploadedFileName}
          />
        )}

        {activeTab === 'profile' && (
          <SkillProfileView
            studentName={studentName}
            domain={domain}
            puzzlesSolvedCount={puzzlesSolvedCount}
          />
        )}
      </div>
    </div>
  )
}
