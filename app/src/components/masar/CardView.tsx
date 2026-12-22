import { Link } from 'react-router'
import { displayTitle, resolveSources, cardGap, cardSourceIds } from '../../data/master/model'
import { useMaster } from '../../data/master/masterContext'
import { isAttackLab } from '../../data/master/labSafety'
import type { Card } from '../../data/master/types'
import { useProgress } from '../../state/progressContext'
import { Badge, CostBox, GapBox, Level, SourceList } from './parts'
import { COVERAGE_LABEL } from './labels'
import LabGate from './LabGate'

export default function CardView({ card }: { card: Card }) {
  const m = useMaster()
  const { rows, setCard } = useProgress()
  const track = m.tracks.get(card.track) ?? m.tracks.get('net')
  const row = rows.get(card.id)
  const gap = cardGap(card)
  const ap = card.arabic_primary
  const extra = (card.additional_resources as { source_ids?: string[]; text?: string | null } | undefined) ?? undefined
  const r = resolveSources(track, cardSourceIds(card))
  const itemSource = (id?: string) => (id ? track?.sources.find((s) => s.id === id) : undefined)
  const lab = card.practical_lab

  return (
    <article className="pn">
      <div className="row"><Level level={card.level_class} /><Badge status={card.verification_status} />{card.estimated_hours != null ? <span className="mu sm">{card.estimated_hours} ساعة</span> : <span className="mu sm">الساعات مش محددة في الملف</span>}</div>
      <h1 style={{ fontSize: 'clamp(1.6rem,4vw,2.4rem)' }} lang={card.title_ar ? 'ar' : 'en'} dir={card.title_ar ? 'rtl' : 'ltr'}>{displayTitle(card)}</h1>

      {card.prerequisites.length > 0 && (
        <p className="sm">بتحتاج قبله: {card.prerequisites.map((id) => { const p = m.cards.get(id); return <Link key={id} to={`/cards/${id}`} className="chip">{p ? displayTitle(p) : id}</Link> })}</p>
      )}

      {r.outsidePath.length > 0 && (
        <p className="mz-note">فيه مصدر للكارت ده برا المسار ومش معروض كمصدر أساسي: {r.outsidePath.map((s) => s.title).join('، ')}</p>
      )}
      {r.missing.length > 0 && <p className="mz-note">مصادر مذكورة في الكارت ومش موجودة في ملف المسار: {r.missing.join('، ')}</p>}

      <section>
        <h3>عربي</h3>
        <p className="mu sm">{COVERAGE_LABEL[ap.coverage]}</p>
        <SourceList track={track} ids={ap.source_ids} text={ap.text} />
        {ap.items.length > 0 && (
          <ul>{ap.items.map((it, i) => {
            const s = itemSource(it.source_id)
            return <li key={i}>{it.topic_ar ?? it.topic ?? it.topic_en ?? s?.title}{it.lessons ? ` (${it.lessons})` : ''}{it.episodes ? ` (${it.episodes})` : ''}{it.note_ar ? ` - ${it.note_ar}` : ''}{s?.in_path === false ? ' (مصدره برا المسار)' : ''}</li>
          })}</ul>
        )}
      </section>
      {(card.english_alternative.source_ids.length > 0 || card.english_alternative.text) && <section><h3>بديل إنجليزي</h3><SourceList track={track} ids={card.english_alternative.source_ids} text={card.english_alternative.text} /></section>}
      {(card.official_documentation.source_ids.length > 0 || card.official_documentation.text) && <section><h3>التوثيق الرسمي</h3><SourceList track={track} ids={card.official_documentation.source_ids} text={card.official_documentation.text} /></section>}
      {card.lab_resources && (card.lab_resources.source_ids.length > 0 || card.lab_resources.text) && <section><h3>مصادر اللاب</h3><SourceList track={track} ids={card.lab_resources.source_ids} text={card.lab_resources.text} /></section>}
      {extra && ((extra.source_ids?.length ?? 0) > 0 || extra.text) && <section><h3>مصادر إضافية</h3><SourceList track={track} ids={extra.source_ids ?? []} text={extra.text ?? null} /></section>}

      <section>
        <h3>اللاب العملي</h3>
        {lab?.description ? (isAttackLab(card) ? <LabGate description={lab.description} /> : <p>{lab.description}</p>) : <p className="mu">مفيش لاب محدد للكارت ده في الملف.</p>}
        <CostBox cost={card.cost} trackId={card.track} />
      </section>

      <section>
        <h3>تعرف إنك خلصت إمتى</h3>
        <p>{card.completion_criterion ?? <span className="mu">مش محدد في الملف</span>}</p>
        <h3>التقييم</h3>
        <p>{card.assessment ?? <span className="mu">مش محدد في الملف</span>}</p>
      </section>

      {gap && <GapBox gap={gap} />}
      {ap.coverage === 'none' && !gap && <p className="mz-note">مفيش مصدر عربي متحقق منه للكارت ده.</p>}

      <div className="row mz-actions">
        <label className="row"><input type="checkbox" checked={row?.done ?? false} onChange={(e) => setCard(card.id, { done: e.target.checked })} /> خلصت الكارت</label>
        <label className="row"><input type="checkbox" checked={row?.lab_done ?? false} onChange={(e) => setCard(card.id, { lab_done: e.target.checked })} /> عملت اللاب</label>
        <label className="row"><input type="checkbox" checked={row?.criterion_met ?? false} onChange={(e) => setCard(card.id, { criterion_met: e.target.checked })} /> حققت معيار الإنجاز</label>
      </div>
    </article>
  )
}
