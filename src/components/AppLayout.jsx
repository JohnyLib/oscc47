import { useAuthContext } from './auth/AuthProvider'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useI18n, languages } from '../hooks/useI18n'

export const AppLayout = ({ children }) => {
  const { user, signOut } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()
  const { t, locale, changeLocale } = useI18n()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={() => navigate('/')} className="text-lg font-semibold tracking-tight">{t('brand')}</button>
            <nav className="hidden sm:flex items-center gap-1 text-sm">
              <Link to="/cereri" className={`px-3 py-1.5 rounded-md hover:bg-white/10 ${location.pathname.startsWith('/cereri') ? 'bg-white/15' : ''}`}>{t('nav_cereri')}</Link>
              <Link to="/contestatie" className={`px-3 py-1.5 rounded-md hover:bg-white/10 ${location.pathname.startsWith('/contestatie') ? 'bg-white/15' : ''}`}>{t('nav_contestatie')}</Link>
              <Link to="/recurs" className={`px-3 py-1.5 rounded-md hover:bg-white/10 ${location.pathname.startsWith('/recurs') ? 'bg-white/15' : ''}`}>{t('nav_recurs')}</Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <select
              className="bg-white/20 text-white rounded-md px-2 py-1 text-xs border border-white/30"
              value={locale}
              onChange={(e) => changeLocale(e.target.value)}
            >
              {Object.entries(languages).map(([code, label]) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>
            {user?.email ? <span className="hidden sm:block opacity-90">{user.email}</span> : null}
            <button className="btn bg-white text-blue-700 hover:bg-gray-100" onClick={handleLogout}>{t('logout')}</button>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6 fade-in">
        <div className="slide-up">
          {children}
        </div>
      </main>
      <footer className="border-t bg-white/60 backdrop-blur supports-[backdrop-filter]:bg-white/40">
        <div className="max-w-5xl mx-auto px-4 py-4 text-xs text-gray-600 flex items-center justify-between">
          <span>© {new Date().getFullYear()} {t('brand')}</span>
          <a className="hover:underline" href="mailto:support@example.com">Suport</a>
        </div>
      </footer>
    </div>
  )
}


