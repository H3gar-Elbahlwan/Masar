import { useState } from 'react'

/** Shown before EVERY attack lab, every time the lab is opened. Nothing is remembered between visits. */
export default function LabGate({ description }: { description: string }) {
  const [open, setOpen] = useState(false)
  const [agreed, setAgreed] = useState(false)
  if (open) return <div className="pn"><strong>اللاب</strong><p>{description}</p><button className="btn g" onClick={() => { setOpen(false); setAgreed(false) }}>اقفل اللاب</button></div>
  return (
    <div className="pn mz-safety" role="alertdialog" aria-labelledby="lab-safety-title">
      <h3 id="lab-safety-title">قبل ما تفتح اللاب ده: قواعد الأمان</h3>
      <ul>
        <li>اختبر بس الأنظمة اللي بتملكها أنت، أو اللي معاك عليها تصريح مكتوب.</li>
        <li>ممنوع تختبر أنظمة الجامعة أو أي شركة من غير تصريح مكتوب. ده ممكن يكون جريمة قانونية.</li>
        <li>استخدم بيانات وهمية بس، ومتستخدمش بيانات حقيقية لحد.</li>
        <li>اشتغل في بيئة معزولة على جهازك (زي الشبكة الداخلية Host-only في VirtualBox).</li>
      </ul>
      <label className="row"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> قريت القواعد دي وموافق عليها</label>
      <button className="btn" disabled={!agreed} onClick={() => setOpen(true)}>افتح اللاب</button>
    </div>
  )
}
