import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import AuthDomainView from './components/AuthDomainView'
import DashboardCheckinView from './components/DashboardCheckinView'
import BounceBackPuzzleView from './components/BounceBackPuzzleView'
import SkillProfileView from './components/SkillProfileView'
import { getProfile, recordPuzzleSolved, updateProfile } from './api'

export default function App() {
  const [activeTab, setActiveTab] = useState('auth')
  const [studentName, setStudentName] = useState('Aarav Sharma')
  const [domain, setDomain] = useState('AI / ML Engineer')
  const [level, setLevel] = useState('Complete Beginner (0)')
  const [streak, setStreak] = useState(12)
  const [xp, setXp] = useState(1450)
  const [puzzlesSolvedCount, setPuzzlesSolvedCount] = useState(0)
  const [uploadedFileName, setUploadedFileName] = useState('')
  const [authUser, setAuthUser] = useState(() => {
    try {
      const raw = localStorage.getItem('mindpath_auth_user')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  const applyProfile = (profile) => {
    if (!profile) return
    setStudentName(profile.studentName)
    setDomain(profile.domain)
    setLevel(profile.level)
    setStreak(profile.streak)
    setXp(profile.xp)
    setPuzzlesSolvedCount(profile.puzzlesSolvedCount)
    setUploadedFileName(profile.uploadedFileName || '')
  }

  useEffect(() => {
    getProfile()
      .then(applyProfile)
      .catch((err) => {
        console.error('Failed to load profile:', err)
      })
  }, [])

  const handleEnterWorkspace = async (loggedInUser) => {
    if (loggedInUser) {
      setAuthUser(loggedInUser)
      setStudentName(loggedInUser.name)
      setDomain(loggedInUser.domain)
      setLevel(loggedInUser.level)
      try {
        localStorage.setItem('mindpath_auth_user', JSON.stringify(loggedInUser))
      } catch {}
    }
    setActiveTab('dashboard')
    try {
      const updated = await updateProfile({
        studentName: loggedInUser?.name || studentName,
        domain: loggedInUser?.domain || domain,
        level: loggedInUser?.level || level,
      })
      applyProfile(updated)
    } catch (err) {
      console.error('Failed to save profile:', err)
    }
  }

  const handleLogout = () => {
    setAuthUser(null)
    try {
      localStorage.removeItem('mindpath_auth_user')
    } catch {}
    setActiveTab('auth')
  }

  const handleNoteUploaded = async (fileName) => {
    setUploadedFileName(fileName)
    try {
      const updated = await updateProfile({ uploadedFileName: fileName })
      applyProfile(updated)
    } catch (err) {
      console.error('Failed to save uploaded note:', err)
    }
  }

  const handlePuzzleCorrect = async () => {
    try {
      const updated = await recordPuzzleSolved()
      applyProfile(updated)
    } catch (err) {
      console.error('Failed to record puzzle progress:', err)
      setXp((prev) => prev + 25)
      setPuzzlesSolvedCount((prev) => {
        const next = prev + 1
        if (next === 3) {
          setStreak((s) => s + 1)
        }
        return next
      })
    }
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
          authUser={authUser}
        />

        {activeTab === 'auth' && (
          <AuthDomainView
            studentName={studentName}
            setStudentName={setStudentName}
            domain={domain}
            setDomain={setDomain}
            level={level}
            setLevel={setLevel}
            onEnterWorkspace={handleEnterWorkspace}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardCheckinView
            domain={domain}
            authUser={authUser}
            onLogout={handleLogout}
            onGoToLogin={() => setActiveTab('auth')}
            onLaunchPuzzle={() => setActiveTab('puzzle')}
            onLaunchProfile={() => setActiveTab('profile')}
            onNoteUploaded={handleNoteUploaded}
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
