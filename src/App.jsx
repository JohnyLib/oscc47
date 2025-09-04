import { useEffect, useState } from 'react'
import { AppRouter } from './routes/AppRouter'
import { useI18n } from './hooks/useI18n'

const SPLASH_KEY = 'cg_splash_seen'

const Splash = () => {
  const { t } = useI18n()
  return (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black text-white">
    <div className="flex flex-col items-center gap-4 pop-in">
      <img src="/LOGO.png" alt="Logo" className="w-28 h-28 object-contain" />
      <h1 className="text-2xl font-semibold tracking-tight text-center">{t('splash_title')}</h1>
      <p className="text-sm text-gray-300 text-center max-w-sm">{t('splash_sub')}</p>
    </div>
  </div>
  )
}

export default function App() {
  const [showSplash, setShowSplash] = useState(false)

  useEffect(() => {
    const seen = localStorage.getItem(SPLASH_KEY)
    if (!seen) {
      setShowSplash(true)
      const t = setTimeout(() => {
        localStorage.setItem(SPLASH_KEY, '1')
        setShowSplash(false)
      }, 1700)
      return () => clearTimeout(t)
    }
  }, [])

  return (
    <>
      {showSplash ? <Splash /> : null}
      <AppRouter />
    </>
  )
}
