/**
 * The assessment bank. Data only: no UI, no scoring, no strings in components.
 *
 * Part A (interest): twelve situational items. Each is a scenario with a decision in it, not a
 * preference statement, and each option loads at most three of the six interest dimensions.
 * Every item also carries a fourth option, "none of these", which scores nothing and lowers the
 * confidence of the result instead of forcing a choice the student does not have.
 *
 * Part B (task): eight items that only make sense inside a cluster. They do not score dimensions;
 * they name the tracks they point at, and they are what separates occupations whose six-dimension
 * profiles are nearly identical.
 *
 * Balance, asserted in src/test/bank.test.ts: every dimension carries the same total weight across
 * part A, and item totals stay within nine points of each other, so no dimension is favoured and no
 * item is much louder than another.
 *
 * Arabic is the source text; the English is a rendering of it.
 */
import type { BankItem, TaskItem } from '../types'

export const DIMENSIONS = ['practical', 'analytical', 'creative', 'social', 'driven', 'organized'] as const

/** The clusters part B is written against. A track belongs to exactly one. */
export const CLUSTERS = {
  security: ['net', 'cloud', 'devops', 'nsec', 'pen', 'soc'],
  data: ['data', 'ds', 'ml', 'ai'],
  build: ['sw', 'web', 'mobile', 'ux', 'gd'],
  people: ['mkt', 'mg', 'cc', 've'],
} as const

export const UNSURE_OPTION = {
  ar: 'مفيش واحد فيهم قريب مني',
  en: 'None of these is close to me',
} as const

export const INTEREST_ITEMS: readonly BankItem[] = [
  {
    id: 'A1',
    prompt: {
      ar: 'لاب توب صاحبتك باظ ليلة التسليم، وقدامك ساعتين.',
      en: "A friend's laptop dies the night before her submission. You have two hours.",
    },
    options: [
      { id: 'A1a', ar: 'تفتح الجهاز وتطلّع منها الملفات اللي على الهارد.', en: "You open it and pull the files off the disk.", w: [4, 0, 0, 1, 0, 0] },
      { id: 'A1b', ar: 'تعرف الأول إيه اللي باظ وليه قبل ما تفتحه.', en: "You work out what failed and why before opening it.", w: [2, 2, 0, 0, 0, 0] },
      { id: 'A1c', ar: 'تعيد تعملها العرض من الصور والرسايل اللي على تليفونها.', en: "You rebuild her presentation from the photos and messages on her phone.", w: [4, 0, 4, 0, 0, 0] },
      { id: 'A1u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A2',
    prompt: {
      ar: 'مركز في الحي طلب منك بعد ضهر تطوع.',
      en: "A community centre asks for one free afternoon.",
    },
    options: [
      { id: 'A2a', ar: 'تصلّح التلات حاجات البايظة اللي محدش لمسها من سنة.', en: "You fix the three broken things nobody has touched in a year.", w: [4, 0, 0, 0, 4, 0] },
      { id: 'A2b', ar: 'تقعد على شيت الحسابات وتشوف الفلوس بتروح فين.', en: "You sit with their accounts sheet and see where the money goes.", w: [0, 3, 0, 0, 0, 3] },
      { id: 'A2c', ar: 'تعيد تصميم البوستر بتاعهم عشان الناس تبطّل تعدي.', en: "You redesign their poster so people stop walking past.", w: [0, 0, 4, 1, 0, 0] },
      { id: 'A2u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A3',
    prompt: {
      ar: 'مشروع جماعي وفاضل يومين ومحدش عمل حصته.',
      en: "A group project is two days out and nobody has done their part.",
    },
    options: [
      { id: 'A3a', ar: 'تقسّم الشغل على الأربعة وتحدد لكل واحد ميعاد.', en: "You split the work four ways and set each person a time.", w: [0, 0, 0, 1, 0, 4] },
      { id: 'A3b', ar: 'تاخد الجزء اللي محدش فهمه وتشتغل عليه لوحدك.', en: "You take the part nobody understood and work it out alone.", w: [0, 3, 0, 0, 3, 0] },
      { id: 'A3c', ar: 'تكلّم كل واحد وتعرف إيه اللي واقفه فعلًا.', en: "You talk to each person and find what is actually blocking them.", w: [0, 1, 0, 4, 0, 0] },
      { id: 'A3u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A4',
    prompt: {
      ar: 'عندك ليلة لوحدك ومفيش حاجة عليك.',
      en: "You have an evening alone with nothing on you.",
    },
    options: [
      { id: 'A4a', ar: 'تفك راديو بايظ وتفضل تجرّب لحد ما يشتغل تاني.', en: "You take a broken radio apart and keep trying until it works again.", w: [4, 0, 0, 0, 3, 0] },
      { id: 'A4b', ar: 'تقرا كتاب كامل في ليلة عن موضوع مالكش فيه شغل.', en: "You read a whole book in one night about something you have no use for.", w: [0, 3, 0, 0, 3, 0] },
      { id: 'A4c', ar: 'تعمل حاجة بإيدك وتوريها لصاحبك.', en: "You make something with your hands and show it to a friend.", w: [0, 0, 4, 3, 0, 0] },
      { id: 'A4u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A5',
    prompt: {
      ar: 'صاحب محل بيقول البيع نازل ومش عارف ليه.',
      en: "A shop owner says sales are falling and he does not know why.",
    },
    options: [
      { id: 'A5a', ar: 'تطلّع أرقام الشهرين اللي فاتوا وتشوف النمط.', en: "You pull the last two months of numbers and look for the pattern.", w: [0, 3, 0, 0, 0, 3] },
      { id: 'A5b', ar: 'تقعد في المحل يوم كامل وتشوف الناس بتعمل إيه.', en: "You sit in the shop for a full day and watch what people do.", w: [0, 1, 0, 3, 0, 0] },
      { id: 'A5c', ar: 'تغيّر شكل المكان وطريقة استقبال الناس.', en: "You change how the place looks and how people are received.", w: [2, 0, 4, 2, 0, 0] },
      { id: 'A5u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A6',
    prompt: {
      ar: 'إدّوك شيت ملخبط ومعاده بكرة.',
      en: "You are handed a messy sheet and it is due tomorrow.",
    },
    options: [
      { id: 'A6a', ar: 'ترتّبه في جدول بسيط يفضل مفهوم الشهر الجاي.', en: "You put it into a simple table that stays readable next month.", w: [0, 1, 0, 0, 0, 4] },
      { id: 'A6b', ar: 'تطلّع الأرقام المهمة وتبني عليها الإجابة.', en: "You pull out the numbers that matter and build the answer on them.", w: [0, 3, 0, 0, 3, 0] },
      { id: 'A6c', ar: 'تكتب صفحة واحدة حد مش تقني يقدر يقراها ويتصرف بيها.', en: "You write one page a non-technical person can read and act on.", w: [0, 0, 4, 3, 0, 1] },
      { id: 'A6u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A7',
    prompt: {
      ar: 'جمعية صغيرة ملهاش موقع ومفيش ميزانية.',
      en: "A small charity has no website and no budget.",
    },
    options: [
      { id: 'A7a', ar: 'تاخد تمبلت جاهز وتطلّعه النور الأسبوع ده.', en: "You take a ready template and get it live this week.", w: [4, 0, 0, 0, 3, 0] },
      { id: 'A7b', ar: 'تقعد معاهم وتكتب الموقع المفروض يقول إيه.', en: "You sit with them and write what the site should say.", w: [0, 2, 3, 2, 0, 0] },
      { id: 'A7c', ar: 'تخطط إيه اللي هيتعمل في السنة الجاية وبأنهي ترتيب.', en: "You plan what gets done over the next year, and in what order.", w: [0, 1, 0, 0, 1, 4] },
      { id: 'A7u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A8',
    prompt: {
      ar: 'اتنين في الفريق مختلفين والشغل واقف.',
      en: "Two people on the team disagree and the work has stopped.",
    },
    options: [
      { id: 'A8a', ar: 'تقرر إنت وتقول للفريق يمشوا على كده.', en: "You decide yourself and tell the team to go with it.", w: [0, 0, 0, 0, 3, 3] },
      { id: 'A8b', ar: 'تخلّي كل واحد يكتب حجته وتقارن بالأدلة.', en: "You have each of them write their case and compare the evidence.", w: [0, 4, 0, 0, 0, 4] },
      { id: 'A8c', ar: 'تخلّيهم يتكلموا مع بعض لحد ما يوصلوا لاتفاق.', en: "You keep them talking until they reach an agreement.", w: [0, 0, 0, 4, 1, 0] },
      { id: 'A8u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A9',
    prompt: {
      ar: 'عندك ساعتين فاضيين وعايز تتعلم حاجة جديدة من النت.',
      en: "You have two free hours and you want to learn something new online.",
    },
    options: [
      { id: 'A9a', ar: 'تفتح فيديو وتعمل مع كل خطوة بإيدك على جهازك.', en: "You open a video and do each step yourself on your machine.", w: [3, 0, 0, 0, 1, 0] },
      { id: 'A9b', ar: 'تقرا الشرح المكتوب وتفهم ليه الحاجة بتشتغل كده.', en: "You read the written explanation and see why it works that way.", w: [0, 3, 0, 0, 0, 3] },
      { id: 'A9c', ar: 'تشرح اللي فهمته لحد تاني وتشوف هو فهم ولا لأ.', en: "You explain what you understood to someone else and check they got it.", w: [0, 0, 4, 4, 0, 0] },
      { id: 'A9u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A10',
    prompt: {
      ar: 'أنهي واحد فيهم هتفضل تعمله سنة كاملة ومحدش شايفك؟',
      en: "Which of these would you keep doing for a year with nobody watching?",
    },
    options: [
      { id: 'A10a', ar: 'تحافظ على حاجة شغالة وتصلّحها كل ما تبوظ.', en: "You keep something running and fix it each time it breaks.", w: [3, 0, 0, 0, 0, 3] },
      { id: 'A10b', ar: 'تتمرن على مهارة واحدة وتقيس فرقها كل شهر.', en: "You practise one skill and measure the difference each month.", w: [0, 1, 1, 0, 3, 0] },
      { id: 'A10c', ar: 'تعمل حاجات وتنزّلها حتى لو محدش رد عليك.', en: "You make things and put them out even when nobody replies.", w: [0, 0, 4, 0, 1, 0] },
      { id: 'A10u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A11',
    prompt: {
      ar: 'قريبك طلب منك مساعدة في مشكلة عمرك ما شفتها.',
      en: "A relative asks for help with a problem you have never seen.",
    },
    options: [
      { id: 'A11a', ar: 'تقرا لحد ما تفهم المشكلة بتشتغل إزاي.', en: "You read until you understand how the problem works.", w: [0, 2, 0, 0, 2, 0] },
      { id: 'A11b', ar: 'تسأل حد عملها قبلك وتاخد منه الخطوات.', en: "You ask someone who has done it before and take their steps.", w: [2, 0, 0, 2, 0, 0] },
      { id: 'A11c', ar: 'تجرّب أول حل ممكن وتظبّط عليه لحد ما ينفع.', en: "You try the first fix that could work and adjust it until it does.", w: [4, 0, 0, 0, 3, 0] },
      { id: 'A11u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    id: 'A12',
    prompt: {
      ar: 'أنهي غلطة هتضايقك أكتر؟',
      en: "Which mistake would bother you most?",
    },
    options: [
      { id: 'A12a', ar: 'حاجة طلعت للناس ومحدش راجعها.', en: "Something went out to people and nobody checked it.", w: [0, 1, 0, 2, 0, 4] },
      { id: 'A12b', ar: 'حاجة صح بس محدش كان عايزها.', en: "Something correct that nobody wanted.", w: [0, 2, 0, 4, 0, 0] },
      { id: 'A12c', ar: 'حاجة آمنة ومغيّرتش حاجة.', en: "Something safe that changed nothing.", w: [0, 0, 4, 0, 2, 0] },
      { id: 'A12u', ar: UNSURE_OPTION.ar, en: UNSURE_OPTION.en, w: [0, 0, 0, 0, 0, 0] },
    ],
  },
]


export const TASK_ITEMS: readonly TaskItem[] = [
  {
    id: 'B1',
    cluster: 'security',
    prompt: { ar: 'تحب تعمل إيه كل يوم؟', en: 'Which would you rather do daily?' },
    options: [
      { id: 'B1a', ar: 'تصميم الشبكة بتتوزع إزاي.', en: 'Design how a network is laid out.', targets: ['net', 'cloud'] },
      { id: 'B1b', ar: 'تحافظ على شبكة شغالة وتصلّح اللي يبوظ.', en: 'Keep a running one healthy and fix what breaks.', targets: ['devops', 'soc'] },
      { id: 'B1c', ar: 'تحاول تدخل نظام وتقول إزاي دخلت.', en: 'Try to break into a system and report how you did it.', targets: ['pen', 'nsec'] },
    ],
  },
  {
    id: 'B2',
    cluster: 'security',
    prompt: { ar: 'حادثة بتبدأ الساعة 2 بالليل. أول حاجة بتعملها؟', en: 'An incident starts at 2am. Your first move?' },
    options: [
      { id: 'B2a', ar: 'تلاقي السبب قبل أي حاجة.', en: 'Find the cause before anything else.', targets: ['soc', 'pen'] },
      { id: 'B2b', ar: 'ترجّع الخدمة دلوقتي وتحقق بعدين.', en: 'Restore service now and investigate after.', targets: ['devops', 'net'] },
      { id: 'B2c', ar: 'تقول للناس إيه اللي بيحصل وإمتى هيتحل.', en: 'Tell everyone what is happening and when it will be fixed.', targets: ['soc', 'cloud'] },
    ],
  },
  {
    id: 'B3',
    cluster: 'data',
    prompt: { ar: 'أنهي يوم أحلى؟', en: 'Which is the better day?' },
    options: [
      { id: 'B3a', ar: 'تنضّف وتظبّط داتا ملخبطة.', en: 'Cleaning and shaping a messy dataset.', targets: ['data', 'ds'] },
      { id: 'B3b', ar: 'تختار وتظبّط موديل.', en: 'Choosing and tuning a model.', targets: ['ml', 'ai'] },
      { id: 'B3c', ar: 'تشرح النتيجة لللي دافع.', en: 'Explaining what the result means to the person paying for it.', targets: ['data', 'ai'] },
    ],
  },
  {
    id: 'B4',
    cluster: 'data',
    prompt: { ar: 'موديل شغال بس محدش واثق فيه. تعمل إيه؟', en: 'A model works but nobody trusts it. You:' },
    options: [
      { id: 'B4a', ar: 'توريهم الدليل ورا كل توقع.', en: 'Show the evidence behind every prediction.', targets: ['ds', 'ml'] },
      { id: 'B4b', ar: 'تعيد بناءه بحيث يتشرح في سلايد واحدة.', en: 'Rebuild it so it can be explained in one slide.', targets: ['ai', 'data'] },
      { id: 'B4c', ar: 'تخليه يشتغل جنب حد من البشر شهر وتقارن.', en: 'Run it beside a human for a month and compare.', targets: ['ml', 'ds'] },
    ],
  },
  {
    id: 'B5',
    cluster: 'build',
    prompt: { ar: 'بعد خمس سنين تحب تكون بتعمل إيه؟', en: 'Which is closer to what you want to be doing in five years?' },
    options: [
      { id: 'B5a', ar: 'تخلّي الحاجة تشتغل من الأول للآخر.', en: 'Making the thing work end to end.', targets: ['sw', 'web'] },
      { id: 'B5b', ar: 'تخلّي الحاجة تحس إنها مظبوطة في الاستخدام.', en: 'Making the thing feel right to use.', targets: ['ux', 'gd'] },
      { id: 'B5c', ar: 'تخلّي الحاجة توصل لناس وتكبر.', en: 'Making the thing reach people and grow.', targets: ['mobile', 'web'] },
    ],
  },
  {
    id: 'B6',
    cluster: 'build',
    prompt: { ar: 'فيتشر متأخر. تعمل إيه؟', en: 'A feature is late. You:' },
    options: [
      { id: 'B6a', ar: 'تقص من الشغل وتطلّع اللي شغال.', en: 'Cut scope and ship what works.', targets: ['sw', 'web'] },
      { id: 'B6b', ar: 'تطلّعه كامل ولو اتأخر.', en: 'Ship it late but complete.', targets: ['sw', 'gd'] },
      { id: 'B6c', ar: 'تسأل المستخدم محتاج إيه فعلًا قبل ما تقرر.', en: 'Ask what the user actually needs before deciding.', targets: ['ux', 'mobile'] },
    ],
  },
  {
    id: 'B7',
    cluster: 'people',
    prompt: { ar: 'الشغل الحقيقي عندك إيه؟', en: 'Which is the real work to you?' },
    options: [
      { id: 'B7a', ar: 'تقنع ناس تجرّب حاجة.', en: 'Convincing people to try something.', targets: ['mkt', 'cc'] },
      { id: 'B7b', ar: 'تنظّم ناس وموارد وتوصّل شغل.', en: 'Organising people and resources to deliver.', targets: ['mg', 've'] },
      { id: 'B7c', ar: 'تنصح حد في فلوسه أو شغله.', en: 'Advising someone on their money or their business.', targets: ['ve', 'cc'] },
    ],
  },
  {
    id: 'B8',
    cluster: 'people',
    prompt: { ar: 'أرقامك نزلت الشهر ده. تعمل إيه؟', en: 'Your numbers are down this month. You:' },
    options: [
      { id: 'B8a', ar: 'تكلّم العملاء وتسألهم ليه.', en: 'Call the customers and ask why.', targets: ['mkt', 'cc'] },
      { id: 'B8b', ar: 'تبص في البايبلاين والعملية.', en: 'Look at the pipeline and the process.', targets: ['mg', 've'] },
      { id: 'B8c', ar: 'تغيّر العرض وتجرّبه على مجموعة صغيرة.', en: 'Change the offer and test it on a small group.', targets: ['mkt', 'mg'] },
    ],
  },
]
