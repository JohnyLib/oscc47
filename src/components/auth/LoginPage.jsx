import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthContext } from './AuthProvider'
import { useI18n } from '../../hooks/useI18n'

export const LoginPage = () => {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuthContext()
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const handleEmailLogin = async () => {
    setLoading(true); setError('')
    try {
      await signInWithEmail(email, password)
      navigate(from, { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEmailSignUp = async () => {
    setLoading(true); setError('')
    try {
      await signUpWithEmail(email, password)
      navigate(from, { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setLoading(true); setError('')
    try {
      await signInWithGoogle()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md card space-y-5">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">{t('login_title')}</h1>
          <p className="muted">{t('login_hint')}</p>
        </div>
        {error ? <p className="text-red-600 text-sm">{error}</p> : null}
        <label className="block space-y-1">
          <span className="label">{t('email')}</span>
          <input className="input" placeholder="ex: ion@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block space-y-1">
          <span className="label">{t('password')}</span>
          <input className="input" placeholder="Minim 6 caractere" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <div className="flex items-center gap-3">
          <button className="btn" disabled={loading} onClick={handleEmailLogin}>{loading ? t('loading') : t('login')}</button>
        </div>
        <div className="pt-2">
        </div>
      </div>
    </div>
  )
}
