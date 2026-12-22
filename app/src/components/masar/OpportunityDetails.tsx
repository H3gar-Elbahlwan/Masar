import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { fmtDate } from '../../lib/dates'
import { daysLeft, deadlineState, isStale, type Opportunity } from '../../lib/radar'
import type { MzKey } from '../../lib/mzText'
import { useMz } from '../../state/useMz'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** The "Details" button of a card plus its dialog. Esc closes, focus moves in and returns to the button. */
export default function OpportunityDetails({ o, today }: { o: Opportunity; today: string }) {
  const { t, lang } = useMz()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const close = useCallback(() => {
    setOpen(false)
    trigger.current?.focus()
  }, [])
  useEffect(() => {
    if (!open) return
    box.current?.focus()
    // The page behind the dialog must not scroll while it is open.
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
      return
    }
    if (e.key !== 'Tab' || !box.current) return
    const items = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    if (items.length === 0) return
    const first = items[0], last = items[items.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  const st = deadlineState(o, today)
  const deadline = st === 'none' ? t('noDeadline') : st === 'closed' ? t('closedOn', { d: fmtDate(lang, o.deadline) }) : `${fmtDate(lang, o.deadline)} · ${t('daysLeft', { n: daysLeft(o, today) ?? 0 })}`
  const row = (label: MzKey, value: string | undefined) => value ? <div className="mz-det-row"><dt className="mu sm">{t(label)}</dt><dd dir="auto">{value}</dd></div> : null

  return (
    <>
      <button ref={trigger} type="button" className="btn g mz-btn" aria-haspopup="dialog" onClick={() => setOpen(true)}>{t('details')}</button>
      {open && (
        <div className="mz-overlay" onClick={(e) => { if (e.target === e.currentTarget) close() }}>
          <div ref={box} className="mz-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onKeyDown={onKeyDown}>
            {/* The close control sits at the top: on a phone the dialog is taller than the screen. */}
            <div className="mz-dialog-top">
              <h2 id={titleId} dir="auto">{o.title}</h2>
              <button type="button" className="ic mz-dialog-close" aria-label={t('closeTop')} onClick={close}>✕</button>
            </div>
            <p className="mu" dir="auto">{o.organization}</p>
            {o.summary && <><h3>{t('detSummary')}</h3><p dir="auto">{o.summary}</p></>}
            <h3>{t('detRequirements')}</h3>
            {o.requirements.length > 0 ? <ul>{o.requirements.map((r, i) => <li key={i} dir="auto">{r}</li>)}</ul> : <p className="mu">{t('noRequirements')}</p>}
            <dl>
              {row('detDuration', o.duration_text)}
              {row('detLevel', t(`lvl_${o.level}` as MzKey))}
              {row('detMode', t(`mode_${o.mode}` as MzKey))}
              {row('detCity', o.city)}
              {row('detDeadline', deadline)}
            </dl>
            <p className="mu sm">{t('lastChecked', { d: fmtDate(lang, o.last_checked) })}{isStale(o, today) ? ` · ${t('stale')}` : ''}</p>
            <div className="row">
              <a className="btn mz-btn" href={o.official_url} target="_blank" rel="noopener noreferrer">{t('officialLink')}</a>
              <button type="button" className="btn g mz-btn" onClick={close}>{t('closeDialog')}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
