import { useApp } from '../state/context'
import { useMz } from '../state/useMz'

type Section = { h: [string, string]; p: [string, string][] }

// The policy itself, in both languages. It describes what the app actually does; it does not promise
// anything the code does not do (no tracking, no advertising, no analytics service).
const POLICY: Section[] = [
  {
    h: ['What is saved', 'إيه اللي بيتحفظ'],
    p: [
      [
        'If you create an account: your email address, the display name you type, your progress on the cards (finished card, finished lab, completion criterion), the opportunities you save, your passion-test answers and result, and the XP and achievements those earn.',
        'لو عملت حساب: إيميلك، الاسم اللي بتكتبه، تقدمك في الكروت (الكارت اللي خلصته، اللاب، معيار الإنجاز)، الفرص اللي بتحفظها، إجابات اختبار الشغف ونتيجته، ونقاط الخبرة والإنجازات اللي بتطلع منهم.',
      ],
      [
        'Without an account, your progress, your saved opportunities and your test result are kept in this browser only. They are not sent anywhere.',
        'من غير حساب، تقدمك والفرص اللي بتحفظها ونتيجة الاختبار بيتحفظوا في المتصفح ده بس، ومش بيتبعتوا لأي مكان.',
      ],
    ],
  },
  {
    h: ['Where it lives', 'فين البيانات'],
    p: [
      [
        'In a Supabase database (hosted Postgres) linked to this site. The site itself is static files; it has no server of its own that keeps your data.',
        'في قاعدة بيانات Supabase (Postgres مستضاف) مربوطة بالموقع. الموقع نفسه ملفات ثابتة، ومفيش سيرفر خاص بيه بيحفظ بياناتك.',
      ],
    ],
  },
  {
    h: ['Who can see it', 'مين يقدر يشوفها'],
    p: [
      [
        'Only you. Every row in the database carries its owner, and Row Level Security restricts each row to that owner. Other students cannot read your progress, and you cannot read theirs.',
        'إنت بس. كل صف في قاعدة البيانات ليه صاحب، وسياسات الأمان (Row Level Security) بتمنع أي حد يشوف صف مش بتاعه. مفيش طالب يقدر يشوف تقدمك، وإنت كمان مش قادر تشوف تقدم حد.',
      ],
      [
        'The person who manages the Radar opportunities can add, edit and delete Radar items only. That role gives no access to your progress, your saved items or your test result.',
        'الشخص اللي بيدير فرص الرادار يقدر يضيف ويعدل ويمسح عناصر الرادار بس. الدور ده مش بيديه وصول لتقدمك ولا للعناصر اللي حفظتها ولا لنتيجة اختبارك.',
      ],
    ],
  },
  {
    h: ['Deleting your account', 'مسح حسابك'],
    p: [
      [
        'Sign in, open Account, and press "Delete my account". That deletes your account and every row saved with it: name, progress, saved opportunities, test result, XP. It cannot be undone.',
        'سجّل دخول، افتح صفحة الحساب، واضغط "امسح حسابي". ده بيمسح حسابك وكل صف متحفظ معاه: الاسم، التقدم، الفرص المحفوظة، نتيجة الاختبار، ونقاط الخبرة. ومش ممكن ترجع فيه.',
      ],
      [
        'Without an account there is nothing to delete on our side: clear this browser\'s site data and everything kept here is gone.',
        'من غير حساب مفيش حاجة تتمسح عندنا: امسح بيانات الموقع من المتصفح وكل اللي متحفظ هنا بيروح.',
      ],
    ],
  },
  {
    h: ['What is not done', 'إيه اللي مش بنعمله'],
    p: [
      [
        'No advertising, no analytics service, no tracking pixels, and your data is never sold or shared for marketing. Nothing is collected about you that this page does not list.',
        'مفيش إعلانات، ولا خدمة تحليلات، ولا أدوات تتبع، وبياناتك مش بتتباع ولا بتتشارك لأي تسويق. مفيش أي حاجة عنك بتتجمع غير اللي مكتوبة في الصفحة دي.',
      ],
      [
        'The page loads its fonts from Google Fonts, so Google receives your IP address when the page opens, as with any site that uses that service.',
        'الصفحة بتحمّل خطوطها من Google Fonts، فجوجل بتوصله الـIP بتاعك وقت فتح الصفحة، زي أي موقع بيستخدم الخدمة دي.',
      ],
    ],
  },
  {
    h: ['Questions', 'أسئلة'],
    p: [
      [
        'This is a university graduation project. For any question about your data, ask the project owner who gave you this link, and say which account email you used.',
        'ده مشروع تخرج جامعي. لأي سؤال عن بياناتك، كلّم صاحب المشروع اللي بعتلك اللينك ده، وقوله الإيميل اللي سجلت بيه.',
      ],
    ],
  },
]

const LAST_UPDATE = '2026-12-09'

export default function Privacy() {
  const { lang } = useApp()
  const mz = useMz()
  const i = lang === 'ar' ? 1 : 0
  const date = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn' }).format(new Date(`${LAST_UPDATE}T00:00:00Z`))
  return (
    <div className="wrap nar">
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>{mz.t('privacyTitle')}</h1>
      <p className="mu sm">
        {lang === 'ar' ? 'آخر تحديث' : 'Last updated'}: {date}
      </p>
      {POLICY.map((s) => (
        <section key={s.h[0]} className="pn">
          <h2>{s.h[i]}</h2>
          {s.p.map((text) => (
            <p key={text[0]}>{text[i]}</p>
          ))}
        </section>
      ))}
    </div>
  )
}
