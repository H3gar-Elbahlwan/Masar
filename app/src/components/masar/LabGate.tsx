import { useState } from 'react'
import { useMz } from '../../state/useMz'

/** Shown before EVERY attack lab, every time the lab is opened. Nothing is remembered between visits. */
export default function LabGate({ description }: { description: string }) {
  const { t } = useMz()
  const [open, setOpen] = useState(false)
  const [agreed, setAgreed] = useState(false)
  if (open) return <div className="pn"><p dir="auto">{description}</p><button className="btn g" onClick={() => { setOpen(false); setAgreed(false) }}>{t('safetyClose')}</button></div>
  return (
    <div className="pn mz-safety" role="alertdialog" aria-labelledby="lab-safety-title">
      <h3 id="lab-safety-title">{t('safetyTitle')}</h3>
      <ul><li>{t('safety1')}</li><li>{t('safety2')}</li><li>{t('safety3')}</li><li>{t('safety4')}</li></ul>
      <label className="row"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> {t('safetyAgree')}</label>
      <button className="btn" disabled={!agreed} onClick={() => setOpen(true)}>{t('safetyOpen')}</button>
    </div>
  )
}
