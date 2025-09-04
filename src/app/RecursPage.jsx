import { useState } from 'react'
import { useAuthContext } from '../components/auth/AuthProvider'
import { saveRecursData, logAction, ensureUserRow } from '../services/dataService'
import { renderDocxFromTemplate } from '../utils/docx'
import { AppLayout } from '../components/AppLayout'
import { useI18n } from '../hooks/useI18n'
import { saveAs } from 'file-saver'

export const RecursPage = () => {
  const { user } = useAuthContext()
  const { t } = useI18n()
  const [form, setForm] = useState({
    recurs_type: 'SIMPLU',
    Curtea_Apel: '',
    Curtea_Apel_Adres: '',
    Jud_loc: '',
    Jud_name: '',
    Name_p: '',
    DOB_p: '',
    Tel_p: '',
    MAI_o: '',
    MAI_adressa: '',
    MAI_pref: '',
    Mai_nr: '',
    DOS_Enr: '',
    PIGD: '',
    Data_hot: '',
    Data_Contes: '',
    // TARDIV only
    Data_transm: '',
    Nota_de_plata: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [step, setStep] = useState(1)
  const isNonEmpty = (v) => v !== undefined && v !== null && String(v).trim() !== ''
  const validateStep = (s) => {
    if (s === 1) {
      if (!isNonEmpty(form.Name_p) || !isNonEmpty(form.DOB_p) || !isNonEmpty(form.Tel_p)) return 'Completați câmpurile personale.'
    }
    if (s === 2) {
      if (!isNonEmpty(form.recurs_type) || !isNonEmpty(form.Curtea_Apel) || !isNonEmpty(form.Curtea_Apel_Adres) || !isNonEmpty(form.Jud_loc) || !isNonEmpty(form.Jud_name)) {
        return 'Completați datele instanței.'
      }
    }
    if (s === 3) {
      if (!isNonEmpty(form.MAI_o) || !isNonEmpty(form.MAI_adressa) || !isNonEmpty(form.MAI_pref) || !isNonEmpty(form.Mai_nr)) return 'Completați câmpurile MAI.'
    }
    if (s === 4) {
      if (!isNonEmpty(form.DOS_Enr) || !isNonEmpty(form.PIGD) || !isNonEmpty(form.Data_hot) || !isNonEmpty(form.Data_Contes)) return 'Completați datele dosarului.'
    }
    if (s === 5 && isTardiv) {
      if (!isNonEmpty(form.Data_transm) || !isNonEmpty(form.Nota_de_plata)) return 'Completați câmpurile pentru TARDIV.'
    }
    return null
  }

  const handleNext = () => {
    const msg = validateStep(step)
    if (msg) { setError(msg); return }
    setError('')
    setStep((s) => Math.min(5, s + 1))
  }

  const isTardiv = form.recurs_type === 'TARDIV'

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setOk('')
    try {
      if (isTardiv) {
        if (!form.Data_transm || !form.Nota_de_plata) {
          throw new Error('Pentru TARDIV completați Data transmiterii și Nota de plată.')
        }
      }

      const usersId = await ensureUserRow({ authId: user.id, email: user.email, fullName: user.user_metadata?.full_name })

      const payload = { ...form }
      await saveRecursData({ userId: usersId, data: payload })
      await logAction({ userId: usersId, actionType: 'recurs', inputData: payload })

      const baseUrl = import.meta.env.BASE_URL || '/'
      const templateName = isTardiv ? 'Recurs2.docx' : 'Recurs1.docx'
      const url = `${baseUrl}templates/${templateName}`
      const blob = await renderDocxFromTemplate(url, payload)
      const fileBase = isTardiv ? 'Recurs_Tardiv' : 'Recurs_Simplu'
      const safeName = (form.Name_p || 'client').replace(/\s+/g, '_')
      saveAs(blob, `${fileBase}_${safeName}.docx`)
      setOk('Salvat')
    } catch (e) {
      setError(e?.message || 'Unexpected error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex flex-col items-center gap-2 mb-6">
          <h1 className="text-2xl font-semibold text-center">{t('recurs_title')}</h1>
          <div className="flex items-center gap-2">
            <span className="badge">{isTardiv ? 'Tardiv' : 'Simplu'}</span>
            <span className="badge">Pasul {step} / 5</span>
          </div>
        </div>
        <form className="space-y-4 card mx-auto" onSubmit={submit}>
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Nume (Name_p)</span>
                <input className="input" placeholder="ex: Ion Popescu" value={form.Name_p} onChange={(e) => setForm({ ...form, Name_p: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Data Nașterii (DOB_p)</span>
                <input type="date" className="input" value={form.DOB_p} onChange={(e) => setForm({ ...form, DOB_p: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Telefon</span>
                <input className="input" value={form.Tel_p} onChange={(e) => setForm({ ...form, Tel_p: e.target.value })} />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Tip Recurs</span>
                <select className="input" value={form.recurs_type} onChange={(e) => setForm({ ...form, recurs_type: e.target.value })}>
                  <option value="SIMPLU">Simplu</option>
                  <option value="TARDIV">Tardiv</option>
                </select>
              </label>
              <label>
                <span className="text-sm">Curtea de Apel</span>
                <input className="input" value={form.Curtea_Apel} onChange={(e) => setForm({ ...form, Curtea_Apel: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Adresă Curtea de Apel</span>
                <input className="input" value={form.Curtea_Apel_Adres} onChange={(e) => setForm({ ...form, Curtea_Apel_Adres: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Judecătorie</span>
                <input className="input" value={form.Jud_loc} onChange={(e) => setForm({ ...form, Jud_loc: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Judecător</span>
                <input className="input" value={form.Jud_name} onChange={(e) => setForm({ ...form, Jud_name: e.target.value })} />
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 md-grid-cols-2 gap-4">
              <label>
                <span className="text-sm">MAI - Oficiu/Sector</span>
                <input className="input" value={form.MAI_o} onChange={(e) => setForm({ ...form, MAI_o: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Adresă MAI</span>
                <input className="input" value={form.MAI_adressa} onChange={(e) => setForm({ ...form, MAI_adressa: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Pref MAI</span>
                <input className="input" value={form.MAI_pref} onChange={(e) => setForm({ ...form, MAI_pref: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Număr MAI</span>
                <input className="input" value={form.Mai_nr} onChange={(e) => setForm({ ...form, Mai_nr: e.target.value })} />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm">Nr. dosar electronic (DOS_Enr)</span>
                <input className="input" value={form.DOS_Enr} onChange={(e) => setForm({ ...form, DOS_Enr: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Nr. PIGD</span>
                <input className="input" value={form.PIGD} onChange={(e) => setForm({ ...form, PIGD: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Data hotărîrii</span>
                <input type="date" className="input" value={form.Data_hot} onChange={(e) => setForm({ ...form, Data_hot: e.target.value })} />
              </label>
              <label>
                <span className="text-sm">Data contestației</span>
                <input type="date" className="input" value={form.Data_Contes} onChange={(e) => setForm({ ...form, Data_Contes: e.target.value })} />
              </label>
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {isTardiv && (
                <>
                  <label>
                    <span className="text-sm">Data transmiterii</span>
                    <input type="date" className="input" value={form.Data_transm} onChange={(e) => setForm({ ...form, Data_transm: e.target.value })} />
                  </label>
                  <label>
                    <span className="text-sm">Nota de plată</span>
                    <input className="input" value={form.Nota_de_plata} onChange={(e) => setForm({ ...form, Nota_de_plata: e.target.value })} />
                  </label>
                </>
              )}
            </div>
          )}

          {error ? <p className="text-red-600 text-sm slide-up">{error}</p> : null}
          {ok ? <p className="text-green-600 text-sm slide-up">{ok}</p> : null}

          <div className="flex items-center justify-between">
            <button type="button" className="btn-outline" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>Înapoi</button>
            {step < 5 ? (
              <button type="button" className="btn" onClick={handleNext}>Înainte</button>
            ) : (
              <button className="btn" disabled={loading} type="submit">{loading ? t('loading') : t('save_and_download')}</button>
            )}
          </div>
        </form>
      </div>
    </AppLayout>
  )
}
