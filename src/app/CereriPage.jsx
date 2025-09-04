import { useMemo, useState } from 'react'
import { useAuthContext } from '../components/auth/AuthProvider'
import { saveCereriData, logAction, ensureUserRow } from '../services/dataService'
import { renderMultipleAndZip } from '../utils/docx'
import { getClientIp } from '../utils/ip'

import { AppLayout } from '../components/AppLayout'
import { useI18n } from '../hooks/useI18n'

export const CereriPage = () => {
  const { user } = useAuthContext()
  const { t } = useI18n()
  const [form, setForm] = useState({
    cerere_nr: 1,
    cereri_count: 3,
    Jud_loc: '',
    Jud_name: 'V. Carapirea',
    Name_p: '',
    DOB_p: '',
    Adress_p: '',
    Tel_p: '',
    Dosar_nr: '',
    Mai_nr: '',
    MAI_pref: '',
    MAI_o: '',
    Mai_date: '',
    UC: 0,
    PV_Count: 0,
    Sed_date: '',
    Sed_Time: '',
    raion: '',
  })
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  const judNames = useMemo(() => [
    'V. Carapirea',
    'A. Ciorba',
    'O. Gîscă',
    'S. Ghidirim',
    'A. Brînză',
    'D. Cherdivara',
    'I. Volcovschi',
  ], [])

  const pvCount = useMemo(() => Number(form.UC || 0) * 50, [form.UC])

  const isNonEmpty = (v) => v !== undefined && v !== null && String(v).trim() !== ''
  const validateStep = (s) => {
    if (s === 1) {
      if (!isNonEmpty(form.Name_p) || !isNonEmpty(form.DOB_p) || !isNonEmpty(form.Adress_p) || !isNonEmpty(form.Tel_p) || !isNonEmpty(form.raion)) {
        return 'Completați toate câmpurile din acest pas.'
      }
    }
    if (s === 2) {
      if (!isNonEmpty(form.Jud_loc) || !isNonEmpty(form.Jud_name) || !isNonEmpty(form.cereri_count)) {
        return 'Completați datele despre judecătorie și numărul de cereri.'
      }
    }
    if (s === 3) {
      if (!isNonEmpty(form.MAI_o) || !isNonEmpty(form.MAI_adressa) || !isNonEmpty(form.MAI_pref) || !isNonEmpty(form.Mai_nr) || !isNonEmpty(form.Mai_date)) {
        return 'Completați toate câmpurile MAI.'
      }
    }
    if (s === 4) {
      if (!isNonEmpty(form.Dosar_nr)) return 'Introduceți numărul dosarului.'
    }
    if (s === 5) {
      if (!isNonEmpty(form.UC) || Number.isNaN(Number(form.UC))) return 'Introduceți UC.'
    }
    if (s === 6) {
      if (!isNonEmpty(form.Sed_date) || !isNonEmpty(form.Sed_Time)) return 'Completați data și ora ședinței.'
    }
    return null
  }

  const handleNext = () => {
    const msg = validateStep(step)
    if (msg) { setError(msg); return }
    setError('')
    setStep((s) => Math.min(6, s + 1))
  }

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setOk('')
    try {
      const ip = await getClientIp()
      const usersId = await ensureUserRow({
        authId: user.id,
        email: user.email,
        fullName: user.user_metadata?.full_name,
        raion: form.raion,
        ipAddress: ip,
      })

      const payload = { ...form, PV_Count: pvCount }

      await saveCereriData({ userId: usersId, cerereNr: form.cerere_nr, data: payload, ipAddress: ip })
      await logAction({ userId: usersId, actionType: 'cereri', inputData: payload, ipAddress: ip })

      const baseData = { ...payload }

      const baseUrl = import.meta.env.BASE_URL || '/'
      const allFiles = [
        { url: `${baseUrl}templates/cerere1.docx`, data: baseData, name: `cerere1_${form.Name_p}.docx` },
        { url: `${baseUrl}templates/cerere2.docx`, data: baseData, name: `cerere2_${form.Name_p}.docx` },
        { url: `${baseUrl}templates/cerere3.docx`, data: baseData, name: `cerere3_${form.Name_p}.docx` },
      ]

      const count = Number(form.cereri_count) === 2 ? 2 : 3
      const filesSpec = allFiles.slice(0, count)

      await renderMultipleAndZip(filesSpec, `${count}_cereri_${form.Name_p}.zip`)
      setOk('Salvat')
    } catch (e) {
      console.error(e)
      setError(e?.message || "Unexpected error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex flex-col items-center gap-2 mb-6">
          <h1 className="text-2xl font-semibold text-center">{t('cereri_title')}</h1>
          <span className="badge">Pasul {step} / 6</span>
        </div>
        <form className="space-y-4 card mx-auto" onSubmit={submit}>
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Nume și Prenume</span>
                <input className="input" placeholder="ex: Ion Popescu" value={form.Name_p} onChange={(e) => setForm({ ...form, Name_p: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Data nașterii</span>
                <input type="date" className="input" value={form.DOB_p} onChange={(e) => setForm({ ...form, DOB_p: e.target.value })} />
              </label>
              <label className="md:col-span-2">
                <span className="text-sm">Adresă</span>
                <input className="input" placeholder="ex: Or. Cimișlia, str. ..." value={form.Adress_p} onChange={(e) => setForm({ ...form, Adress_p: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Telefon</span>
                <input className="input" placeholder="ex: 069123456" value={form.Tel_p} onChange={(e) => setForm({ ...form, Tel_p: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Raion</span>
                <input className="input" placeholder="ex: Cimișlia" value={form.raion} onChange={(e) => setForm({ ...form, raion: e.target.value })} />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Judecătoria</span>
                <input className="input" placeholder="ex: Chișinău" value={form.Jud_loc} onChange={(e) => setForm({ ...form, Jud_loc: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Judecător</span>
                <select className="input" value={form.Jud_name} onChange={(e) => setForm({ ...form, Jud_name: e.target.value })}>
                  {judNames.map((j) => <option key={j} value={j}>{j}</option>)}
                </select>
              </label>
              <label className="md:col-span-2">
                <span className="text-sm">Select 2 or 3 cereri</span>
                <select className="input" value={form.cereri_count} onChange={(e) => setForm({ ...form, cereri_count: Number(e.target.value) })}>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                </select>
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">MAI — Oficiu/Sector</span>
                <input className="input" placeholder="ex: IP Cimișlia" value={form.MAI_o} onChange={(e) => setForm({ ...form, MAI_o: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Adresă MAI</span>
                <input className="input" placeholder="ex: str. ..." value={form.MAI_adressa} onChange={(e) => setForm({ ...form, MAI_adressa: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Pref MAI</span>
                <input className="input" placeholder="ex: 6" value={form.MAI_pref} onChange={(e) => setForm({ ...form, MAI_pref: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Număr MAI</span>
                <input className="input" placeholder="ex: 542116" value={form.Mai_nr} onChange={(e) => setForm({ ...form, Mai_nr: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Data Proces-verbal</span>
                <input type="date" className="input" value={form.Mai_date} onChange={(e) => setForm({ ...form, Mai_date: e.target.value })} />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="md:col-span-2">
                <span className="text-sm">Număr dosar</span>
                <input className="input" placeholder="ex: 4-2546-897221-51" value={form.Dosar_nr} onChange={(e) => setForm({ ...form, Dosar_nr: e.target.value })} />
              </label>
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Unități convenționale (UC)</span>
                <input type="number" className="input" placeholder="ex: 25" value={form.UC} onChange={(e) => setForm({ ...form, UC: Number(e.target.value) })} />
              </label>
              <label>
                <span className="text-sm">Suma — PV_Count</span>
                <input className="input bg-gray-50" value={pvCount} readOnly />
              </label>
            </div>
          )}

          {step === 6 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Data ședinței</span>
                <input type="date" className="input" value={form.Sed_date} onChange={(e) => setForm({ ...form, Sed_date: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Ora ședinței</span>
                <input type="time" className="input" value={form.Sed_Time} onChange={(e) => setForm({ ...form, Sed_Time: e.target.value })} />
              </label>
            </div>
          )}

          {error && <p className="text-red-600 text-sm slide-up">{error}</p>}
          {ok && <p className="text-green-600 text-sm slide-up">{ok}</p>}

          <div className="flex items-center justify-between">
            <button type="button" className="btn-outline" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>Înapoi</button>
            {step < 6 ? (
              <button type="button" className="btn" onClick={handleNext}>Înainte</button>
            ) : (
              <button className="btn" disabled={loading} type="submit">{loading ? t('loading') : t('save')}</button>
            )}
          </div>
        </form>
      </div>
    </AppLayout>
  )
}
