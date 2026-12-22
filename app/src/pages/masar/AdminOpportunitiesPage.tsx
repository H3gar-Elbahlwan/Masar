import { useContext, useMemo, useState } from 'react'
import { displayTrackName } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { candidateFromForm, emptyForm, formFromRow, type OppForm } from '../../lib/opportunityForm'
import { LEVELS, MODES, OPP_TYPES, checkOpportunity, todayISO } from '../../lib/radar'
import type { MzKey } from '../../lib/mzText'
import { OpportunitiesContext, useOpportunityItems } from '../../state/opportunitiesContext'
import { useAdminStatus } from '../../state/useIsAdmin'
import { useMz } from '../../state/useMz'

const TYPE_KEY: Record<string, MzKey> = { internship: 'tInternship', scholarship: 'tScholarship', program: 'tProgram' }
const asText = (v: unknown) => (typeof v === 'string' ? v : '')

/** Admins only: list, add, edit and delete Radar items. The server (Row Level Security) is what really enforces who may write. */
export default function AdminOpportunitiesPage() {
  const m = useMaster()
  const { t, lang } = useMz()
  const adminStatus = useAdminStatus()
  const store = useContext(OpportunitiesContext)
  const { status, items, reload } = useOpportunityItems()
  const today = useMemo(() => todayISO(), [])
  const trackIds = useMemo(() => new Set(m.tracks.keys()), [m])
  const [form, setForm] = useState<OppForm | null>(null)
  const [mode, setMode] = useState<'add' | 'edit'>('add')
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState<MzKey | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  if (adminStatus === 'loading') return <div className="pn" role="status">{t('adminChecking')}</div>
  if (adminStatus === 'not-admin') return <div className="pn" role="alert">{t('adminNoAccess')}</div>
  if (!store || status === 'off') return <div className="pn">{t('rOff')}</div>

  const rows = items as Record<string, unknown>[]
  const set = <K extends keyof OppForm>(k: K, v: OppForm[K]) => setForm((f) => (f ? { ...f, [k]: v } : f))
  const open = (next: OppForm, how: 'add' | 'edit') => {
    setForm(next); setMode(how); setErrors([]); setNotice(null); setConfirmId(null)
  }

  const submit = async () => {
    if (!form) return
    const candidate = candidateFromForm(form)
    const { problems, value } = checkOpportunity(candidate, trackIds, today) // every failure at once, no row label in front
    const taken = mode === 'add' && rows.some((r) => r.id === candidate.id)
    const all = [...problems, ...(taken ? [t('adminIdTaken')] : [])]
    if (!value || all.length > 0) { setErrors(all); setNotice(null); return }
    const ok = await store.save(value)
    if (ok) { setForm(null); setErrors([]); setNotice('adminSaved'); reload() } else setNotice('adminFailed')
  }

  const remove = async (id: string) => {
    const ok = await store.remove(id)
    setConfirmId(null)
    if (ok) { setNotice('adminDeleted'); reload() } else setNotice('adminFailed')
  }

  return (
    <>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{t('adminTitle')}</h1>
      <p className="mu">{t('adminLead')}</p>
      {status === 'error' && <div className="mz-note" role="alert">{t('rError')}</div>}
      {notice && <div className="mz-note" role="status">{t(notice)}</div>}

      <p className="row"><span className="mu sm">{t('adminCount', { n: rows.length })}</span><button type="button" className="btn" onClick={() => open(emptyForm(today), 'add')}>{t('adminAdd')}</button></p>

      <div className="adm-wrap">
        <table className="adm-table" aria-label={t('adminTitle')}>
          <thead>
            <tr>
              <th scope="col">{t('fTitleF')}</th><th scope="col">{t('adminColId')}</th><th scope="col">{t('fOrg')}</th><th scope="col">{t('fType')}</th><th scope="col">{t('fCountry')}</th>
              <th scope="col" className="nw">{t('fDeadline')}</th><th scope="col" className="nw">{t('fChecked')}</th><th scope="col"><span className="sr">{t('adminActions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const id = asText(r.id)
              const type = asText(r.type)
              return (
                <tr key={id}>
                  <th scope="row" dir="auto">{asText(r.title)}</th>
                  <td data-label={t('adminColId')} dir="ltr">{id}</td>
                  <td data-label={t('fOrg')} dir="auto">{asText(r.organization)}</td>
                  <td data-label={t('fType')}>{TYPE_KEY[type] ? t(TYPE_KEY[type]) : type}</td>
                  <td data-label={t('fCountry')} dir="auto">{asText(r.country)}</td>
                  <td data-label={t('fDeadline')} className="nw"><bdi>{asText(r.deadline) || t('noDeadline')}</bdi></td>
                  <td data-label={t('fChecked')} className="nw"><bdi>{asText(r.last_checked)}</bdi></td>
                  <td className="adm-actions">
                    <button type="button" className="btn g mz-btn" onClick={() => open(formFromRow(r), 'edit')}>{t('adminEdit')}</button>{' '}
                    {confirmId === id ? (
                      <>
                        <button type="button" className="btn mz-btn" onClick={() => remove(id)}>{t('adminConfirmDelete')}</button>{' '}
                        <button type="button" className="btn g mz-btn" onClick={() => setConfirmId(null)}>{t('adminCancel')}</button>
                      </>
                    ) : (
                      <button type="button" className="btn g mz-btn" onClick={() => setConfirmId(id)}>{t('adminDelete')}</button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {form && (
        <form className="pn" onSubmit={(e) => { e.preventDefault(); void submit() }}>
          <h2>{mode === 'add' ? t('adminAdd') : t('adminEdit')}</h2>
          {errors.length > 0 && <div className="mz-note" role="alert"><b>{t('adminErrors')}</b><ul>{errors.map((e, i) => <li key={i} dir="auto">{e}</li>)}</ul></div>}
          <div className="mz-filters">
            <label>{t('fId')}<input value={form.id} disabled={mode === 'edit'} dir="ltr" onChange={(e) => set('id', e.target.value)} /></label>
            <label>{t('fTitleF')}<input value={form.title} dir="auto" onChange={(e) => set('title', e.target.value)} /></label>
            <label>{t('fOrg')}<input value={form.organization} dir="auto" onChange={(e) => set('organization', e.target.value)} /></label>
            <label>{t('fType')}<select value={form.type} onChange={(e) => set('type', e.target.value)}>{OPP_TYPES.map((x) => <option key={x} value={x}>{t(TYPE_KEY[x])}</option>)}</select></label>
            <label>{t('fCountry')}<input value={form.country} dir="auto" onChange={(e) => set('country', e.target.value)} /></label>
            <label>{t('fLevel')}<select value={form.level} onChange={(e) => set('level', e.target.value)}>{LEVELS.map((x) => <option key={x} value={x}>{t(`lvl_${x}` as MzKey)}</option>)}</select></label>
            <label>{t('fMode')}<select value={form.mode} onChange={(e) => set('mode', e.target.value)}>{MODES.map((x) => <option key={x} value={x}>{t(`mode_${x}` as MzKey)}</option>)}</select></label>
            <label>{t('fCity')}<input value={form.city} dir="auto" onChange={(e) => set('city', e.target.value)} /></label>
            <label>{t('fDuration')}<input value={form.duration_text} dir="auto" onChange={(e) => set('duration_text', e.target.value)} /></label>
            <label>{t('fUrl')}<input type="url" value={form.official_url} dir="ltr" onChange={(e) => set('official_url', e.target.value)} /></label>
            <label>{t('fChecked')}<input type="date" value={form.last_checked} onChange={(e) => set('last_checked', e.target.value)} /></label>
            <label className="row"><input type="checkbox" checked={form.noDeadline} onChange={(e) => set('noDeadline', e.target.checked)} /> {t('fNoDeadline')}</label>
            {!form.noDeadline && <label>{t('fDeadline')}<input type="date" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} /></label>}
          </div>
          <fieldset>
            <legend>{t('fTracks')}</legend>
            {[...m.tracks.values()].map((tr) => (
              <label key={tr.id} className="row">
                <input type="checkbox" checked={form.tracks.includes(tr.id)} onChange={(e) => set('tracks', e.target.checked ? [...form.tracks, tr.id] : form.tracks.filter((x) => x !== tr.id))} /> {displayTrackName(tr, lang)}
              </label>
            ))}
          </fieldset>
          <p><label>{t('fRequirements')}<br /><textarea rows={4} value={form.requirements} dir="auto" onChange={(e) => set('requirements', e.target.value)} /></label></p>
          <p><label>{t('fSummary')}<br /><textarea rows={3} value={form.summary} dir="auto" onChange={(e) => set('summary', e.target.value)} /></label></p>
          <p className="row"><button className="btn">{t('adminSave')}</button><button type="button" className="btn g" onClick={() => setForm(null)}>{t('adminCancel')}</button></p>
        </form>
      )}
    </>
  )
}
