import { useState } from 'react'
import { useAuthContext } from '../components/auth/AuthProvider'
import { saveContestatieData, logAction, ensureUserRow } from '../services/dataService'
import { AppLayout } from '../components/AppLayout'
import { useI18n } from '../hooks/useI18n'
import { renderDocxFromTemplate } from '../utils/docx'
import { saveAs } from 'file-saver'

export const ContestatiePage = () => {
  const { user } = useAuthContext()
  const { t } = useI18n()
  const [form, setForm] = useState({
    Jud_loc: '',
    Jud_adress: '',
    MAI_o: '',
    MAI_adressa: '',
    MAI_pref: '',
    Mai_nr: '',
    MAI_Date: '',
    Name_p: '',
    DOB_p: '',
    Name_adress: '',
    Tel_p: '',
    UC: 0,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [step, setStep] = useState(1)
  const isNonEmpty = (v) => v !== undefined && v !== null && String(v).trim() !== ''
  const validateStep = (s) => {
    if (s === 1) {
      if (!isNonEmpty(form.Jud_loc) || !isNonEmpty(form.Jud_adress)) return 'Completați datele judecătoriei.'
    }
    if (s === 2) {
      if (!isNonEmpty(form.MAI_o) || !isNonEmpty(form.MAI_adressa) || !isNonEmpty(form.MAI_pref) || !isNonEmpty(form.Mai_nr) || !isNonEmpty(form.MAI_Date)) return 'Completați câmpurile MAI.'
    }
    if (s === 3) {
      if (!isNonEmpty(form.Name_p) || !isNonEmpty(form.DOB_p) || !isNonEmpty(form.Name_adress) || !isNonEmpty(form.Tel_p)) return 'Completați datele clientului.'
    }
    if (s === 4) {
      if (!isNonEmpty(form.UC) || Number.isNaN(Number(form.UC))) return 'Introduceți UC.'
    }
    return null
  }

  const handleNext = () => {
    const msg = validateStep(step)
    if (msg) { setError(msg); return }
    setError('')
    setStep((s) => Math.min(5, s + 1))
  }

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setOk('')
    try {
      const usersId = await ensureUserRow({ authId: user.id, email: user.email, fullName: user.user_metadata?.full_name })

      const PV_Count = Number(form.UC || 0) * 50
      const payload = { ...form, PV_Count }

      await saveContestatieData({ userId: usersId, data: payload })
      await logAction({ userId: usersId, actionType: 'contestatie', inputData: payload })

      const baseUrl = import.meta.env.BASE_URL || '/'
      const url = `${baseUrl}templates/contestatie471.docx`
      const blob = await renderDocxFromTemplate(url, payload)
      const safeName = (form.Name_p || 'client').replace(/\s+/g, '_')
      saveAs(blob, `Contestatie_${safeName}.docx`)
      setOk('Salvat')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex flex-col items-center gap-2 mb-6">
          <h1 className="text-2xl font-semibold text-center">{t('contestatie_title')}</h1>
          <span className="badge">Pasul {step} / 5</span>
        </div>
        <form className="space-y-4 card mx-auto" onSubmit={submit}>
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Суд — Judecătoria</span>
                <input className="input" placeholder="ex: Chișinău" value={form.Jud_loc} onChange={(e) => setForm({ ...form, Jud_loc: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Адрес суда</span>
                <input className="input" placeholder="ex: str. ..." value={form.Jud_adress} onChange={(e) => setForm({ ...form, Jud_adress: e.target.value })} />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">MAI — Сектор/Отдел</span>
                <input className="input" placeholder="ex: IP Cimișlia" value={form.MAI_o} onChange={(e) => setForm({ ...form, MAI_o: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Адрес MAI</span>
                <input className="input" placeholder="ex: str. ..." value={form.MAI_adressa} onChange={(e) => setForm({ ...form, MAI_adressa: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Префикс (цифра)</span>
                <input className="input" placeholder="ex: 6" value={form.MAI_pref} onChange={(e) => setForm({ ...form, MAI_pref: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Номер MAI</span>
                <input className="input" placeholder="ex: 542116" value={form.Mai_nr} onChange={(e) => setForm({ ...form, Mai_nr: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Дата протокола</span>
                <input type="date" className="input" value={form.MAI_Date} onChange={(e) => setForm({ ...form, MAI_Date: e.target.value })} />
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Имя и Фамилия клиента</span>
                <input className="input" placeholder="ex: Ion Popescu" value={form.Name_p} onChange={(e) => setForm({ ...form, Name_p: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Дата рождения</span>
                <input type="date" className="input" value={form.DOB_p} onChange={(e) => setForm({ ...form, DOB_p: e.target.value })} />
              </label>
              <label className="md:col-span-2">
                <span className="text-sm">Адрес клиента</span>
                <input className="input" placeholder="ex: Or. ..." value={form.Name_adress} onChange={(e) => setForm({ ...form, Name_adress: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Телефон</span>
                <input className="input" placeholder="ex: 069123456" value={form.Tel_p} onChange={(e) => setForm({ ...form, Tel_p: e.target.value })} />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Unități Convenționale (UC)</span>
                <input type="number" className="input" placeholder="ex: 25" value={form.UC} onChange={(e) => setForm({ ...form, UC: Number(e.target.value) })} />
              </label>
              <label>
                <span className="text-sm">Suma – PV_Count (UC × 50)</span>
                <input className="input bg-gray-50" value={Number(form.UC || 0) * 50} readOnly />
              </label>
            </div>
          )}

          {step === 5 && (
            <div className="flex items-center justify-between">
              <button type="submit" className="btn" disabled={loading}>{loading ? t('loading') : t('save')}</button>
              <button type="button" className="btn-outline" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>{t('scroll_top')}</button>
            </div>
          )}
          {error ? <p className="text-red-600 text-sm slide-up">{error}</p> : null}
          {ok ? <p className="text-green-600 text-sm slide-up">{ok}</p> : null}
          <div className="flex items-center justify-between">
            <button type="button" className="btn-outline" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>Înapoi</button>
            {step < 5 ? (
              <button type="button" className="btn" onClick={handleNext}>Înainte</button>
            ) : (
              <button type="submit" className="btn" disabled={loading}>{loading ? t('loading') : t('save')}</button>
            )}
          </div>
        </form>
      </div>
    </AppLayout>
  )
}
