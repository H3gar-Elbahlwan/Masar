import { Link, useParams } from 'react-router'
import { displayPhaseName, displayTitle, displayTrackName, levelGaps, nextCard, orderedPhases, phase0ModuleId, trackProgress } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { CardRow, GapBox } from '../../components/masar/parts'
import { FREE_LABEL } from '../../components/masar/labels'
import { useProgress } from '../../state/progressContext'
import SaveBanner from './SaveBanner'

function Records({ items }: { items: Record<string, unknown>[] }) {
  return (
    <>
      {items.map((it, i) => (
        <dl key={i} className="mz-rec">
          {Object.entries(it).filter(([, v]) => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || (Array.isArray(v) && v.every((x) => typeof x === 'string'))).map(([k, v]) => (
            <div key={k}><dt className="mu sm">{k}</dt><dd>{Array.isArray(v) ? v.join('، ') : String(v)}</dd></div>
          ))}
        </dl>
      ))}
    </>
  )
}

export default function PathPage() {
  const { trackId = '' } = useParams()
  const m = useMaster()
  const { completed } = useProgress()
  const t = m.tracks.get(trackId)
  if (!t) return <div className="pn">المسار ده مش موجود. <Link to="/paths">ارجع للمسارات</Link></div>
  const p = trackProgress(m, t.id, completed)
  const gaps = levelGaps(t)
  const trackGaps = gaps.filter((g) => g.scope === 'track')
  const mod0 = m.modules.get(phase0ModuleId(t) ?? '')
  const next = nextCard(m, t.id, completed)

  return (
    <>
      <p className="sm"><Link to="/paths">المسارات</Link></p>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{displayTrackName(t)}</h1>
      <div className="pn">
        <div className="bar" aria-hidden="true"><i style={{ width: `${p.percent}%` }} /></div>
        <p>{p.done} من {p.total} كارت ({p.percent}%) · {p.hoursDone} من {p.hoursTotal} ساعة{p.hoursUnknown > 0 ? ` · ${p.hoursUnknown} كارت من غير ساعات في الملف` : ''}</p>
        {next && <Link className="btn" to={`/cards/${next}`}>كمّل من حيث وقفت</Link>}
      </div>
      <SaveBanner />
      {trackGaps.map((g, i) => <GapBox key={i} gap={g} title="فجوة في المسار" />)}

      {mod0 && (
        <div className="pn">
          <h2>مرحلة 0 (مشتركة)</h2>
          <p><Link to={`/modules/${mod0.id}`}>{mod0.title}</Link> <span className="mu sm">بتتحفظ مرة واحدة وتظهر متحققة في كل مسار بيستخدمها.</span></p>
        </div>
      )}

      {orderedPhases(t).map((ph) => (
        <section key={ph.id} className="pn">
          <h2>{displayPhaseName(ph)}</h2>
          {ph.goal_ar && <p className="mu">{ph.goal_ar}</p>}
          {gaps.filter((g) => g.scope === 'phase' && g.phase_id === ph.id).map((g, i) => <GapBox key={i} gap={g} title="فجوة في المرحلة" />)}
          <ul className="mz-list">
            {ph.card_ids.map((id) => { const c = m.cards.get(id); return c ? <CardRow key={id} m={m} card={c} done={completed.has(id)} /> : null })}
          </ul>
        </section>
      ))}

      {t.projects.length > 0 && (
        <section className="pn">
          <h2>مشاريع</h2>
          {t.projects.map((pr) => (
            <div key={pr.id}>
              <h3>{pr.name}</h3>
              {pr.description && <p>{pr.description}</p>}
              {pr.after_card_ids.length > 0 && <p className="sm">بعد: {pr.after_card_ids.map((id) => { const c = m.cards.get(id); return <Link key={id} to={`/cards/${id}`} className="chip">{c ? displayTitle(c) : id}</Link> })}</p>}
              {pr.cost_note && <p className="mu sm">{pr.cost_note}</p>}
            </div>
          ))}
        </section>
      )}

      <section className="pn" id="optional">
        <h2>اختياري وبرا المسار</h2>
        <p className="mz-note">العناصر دي مش جزء من المسار وممكن تكلف فلوس. المسار نفسه بصفر تكلفة.</p>
        {t.optional_outside_path.length === 0 ? <p className="mu">مفيش عناصر اختيارية مسجلة للمسار ده.</p> : t.optional_outside_path.map((o) => (
          <div key={o.id} className="mz-rec">
            <h3>{o.name}</h3>
            <p className="mu sm">{o.kind}{o.is_free !== undefined ? ` · ${FREE_LABEL(o.is_free)}` : ''}</p>
            {o.reason && <p>{o.reason}</p>}
            {o.cost_note && <p>{o.cost_note}</p>}
            {o.free_route_gives_up && <p>الطريق المجاني بيتنازل عن: {o.free_route_gives_up}</p>}
          </div>
        ))}
      </section>

      <details className="pn"><summary>مصادر مرفوضة ({t.rejected_sources.length})</summary><Records items={t.rejected_sources} /></details>
      <details className="pn"><summary>مراجعة الادعاءات ({t.claims_audit.length})</summary><Records items={t.claims_audit} /></details>
    </>
  )
}
