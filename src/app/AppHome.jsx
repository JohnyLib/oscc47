import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '../components/AppLayout'
import { useI18n } from '../hooks/useI18n'

export const AppHome = () => {
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { t } = useI18n()

  const handleAction = async (actionType) => {
    setSubmitting(true)
    try {
      if (actionType === 'cereri') navigate('/cereri')
      if (actionType === 'contestatie') navigate('/contestatie')
      if (actionType === 'recurs') navigate('/recurs')
    } finally { setSubmitting(false) }
  }

  return (
    <AppLayout>
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold">{t('home_title')}</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
          <div className="card flex flex-col gap-3 hover:-translate-y-0.5">
            <h2 className="font-medium">{t('home_cereri_card_title')}</h2>
            <p className="text-sm text-gray-600">{t('home_cereri_card_desc')}</p>
            <button className="btn" onClick={() => handleAction('cereri')} disabled={submitting}>{t('open')}</button>
          </div>
          <div className="card flex flex-col gap-3 hover:-translate-y-0.5">
            <h2 className="font-medium">{t('nav_contestatie')}</h2>
            <p className="text-sm text-gray-600">{t('nav_contestatie')}</p>
            <button className="btn" onClick={() => handleAction('contestatie')} disabled={submitting}>{t('open')}</button>
          </div>
          <div className="card flex flex-col gap-3 hover:-translate-y-0.5">
            <h2 className="font-medium">{t('nav_recurs')}</h2>
            <p className="text-sm text-gray-600">{t('nav_recurs')}</p>
            <button className="btn" onClick={() => handleAction('recurs')} disabled={submitting}>{t('open')}</button>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
