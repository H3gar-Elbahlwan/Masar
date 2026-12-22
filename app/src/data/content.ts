import type { Bi, LabStep, QuizQuestion } from '../types'

/** Mock content ported 1:1 from the approved prototype. Becomes database-driven in M5-M7. */

export const DIFF: readonly Bi[] = [
  ['Beginner', 'مبتدئ'],
  ['Intermediate', 'متوسط'],
  ['Advanced', 'متقدم'],
]

/** RIASEC dimension names, in vector order [R, I, A, S, E, C]. */
export const DN: readonly Bi[] = [
  ['practical', 'العملي'],
  ['analytical', 'التحليلي'],
  ['creative', 'الإبداعي'],
  ['social', 'الاجتماعي'],
  ['driven', 'القيادي'],
  ['organized', 'المنظّم'],
]

export const QUESTIONS: readonly QuizQuestion[] = [
  {
    prompt: ['Which task sounds most like you?', 'أنهي مهمة أقرب ليك؟'],
    options: [
      { label: ['Find out why something broke', 'أعرف ليه حاجة باظت'], w: [0, 3, 0, 0, 0, 1] },
      {
        label: ['Design something people love using', 'أصمم حاجة الناس تحب تستخدمها'],
        w: [0, 0, 3, 1, 0, 0],
      },
      {
        label: ['Set up a system that just works', 'أجهّز نظام يشتغل بثبات'],
        w: [3, 0, 0, 0, 0, 2],
      },
    ],
  },
  {
    prompt: ['In a team, you are the one who…', 'في الفريق إنت اللي…'],
    options: [
      { label: ['Leads and convinces others', 'بيقود وبيقنع'], w: [0, 0, 0, 1, 3, 0] },
      { label: ['Checks every detail', 'بيراجع كل تفصيلة'], w: [0, 1, 0, 0, 0, 3] },
      { label: ['Brings fresh ideas', 'بيجيب أفكار جديدة'], w: [0, 0, 3, 1, 0, 0] },
    ],
  },
  {
    prompt: ['Numbers and spreadsheets feel…', 'الأرقام والجداول بالنسبة لك…'],
    options: [
      { label: ['Fun', 'ممتعة'], w: [0, 3, 0, 0, 0, 2] },
      { label: ['Fine, with a purpose', 'مقبولة لو في هدف'], w: [0, 1, 0, 0, 0, 1] },
      { label: ['Not my thing', 'مش بحبها'], w: [0, 0, 1, 2, 1, 0] },
    ],
  },
  {
    prompt: ['Pick a project', 'اختار مشروع'],
    options: [
      {
        label: ['Protect an app from attackers', 'أحمي تطبيق من المخترقين'],
        w: [2, 3, 0, 0, 0, 1],
      },
      {
        label: ['Launch a campaign that spreads', 'أطلق حملة تنتشر'],
        w: [0, 0, 1, 2, 3, 0],
      },
      { label: ['Build a site from scratch', 'أبني موقع من الصفر'], w: [2, 2, 2, 0, 0, 0] },
    ],
  },
  {
    prompt: ['You get energy from…', 'طاقتك بتيجي من…'],
    options: [
      { label: ['Solving puzzles alone', 'حل الألغاز لوحدي'], w: [1, 3, 0, 0, 0, 1] },
      { label: ['Helping people', 'مساعدة الناس'], w: [0, 0, 1, 3, 1, 0] },
      {
        label: ['Making things look great', 'إخراج الحاجة بشكل جميل'],
        w: [0, 0, 3, 1, 0, 0],
      },
    ],
  },
  {
    prompt: ['Writing code makes you feel…', 'كتابة الكود بتحسسك…'],
    options: [
      { label: ['Excited', 'متحمس'], w: [2, 1, 0, 0, 0, 0], coding: 0.9 },
      { label: ['Curious, but cautious', 'فضولي بس حذر'], w: [1, 1, 0, 0, 0, 0], coding: 0.5 },
      { label: ['Drained', 'مستنزف'], w: [0, 0, 1, 1, 0, 0], coding: 0.1 },
    ],
  },
]

export const LAB_STEPS: readonly LabStep[] = [
  {
    prompt: [
      "Sara's PC says “No Internet”, but everyone else is online. Where do you start?",
      'جهاز سارة بيقول «No Internet» وباقي الأجهزة شغالة. هتبدأ منين؟',
    ],
    options: [
      {
        label: ['Reinstall Windows', 'أعيد تثبيت الويندوز'],
        correct: false,
        feedback: [
          'Too drastic. Rule out simple causes first.',
          'قرار متسرع. استبعد الأسباب البسيطة الأول.',
        ],
      },
      {
        label: ['Check the cable / Wi-Fi link', 'أتأكد من الكابل أو اتصال الواي فاي'],
        correct: true,
        feedback: ['Right: start with the physical layer.', 'صح: ابدأ دايماً بالطبقة الفيزيائية.'],
      },
      {
        label: ['Replace the router', 'أغيّر الراوتر'],
        correct: false,
        feedback: [
          'Others are online, so the router is likely fine.',
          'باقي الأجهزة شغالة، فالراوتر غالباً سليم.',
        ],
      },
    ],
  },
  {
    terminal: '> ipconfig\nIPv4 Address . . . : 169.254.12.7\nDefault Gateway . : (empty)',
    prompt: [
      'The cable is fine. What does 169.254.x.x suggest?',
      'الكابل سليم. إيه معنى 169.254.x.x؟',
    ],
    options: [
      {
        label: ['The PC failed to get an address from DHCP', 'الجهاز ماقدرش ياخد عنوان من DHCP'],
        correct: true,
        feedback: [
          'Correct: it is an automatic fallback (APIPA) address.',
          'صح: ده عنوان احتياطي بيتحط تلقائياً (APIPA).',
        ],
      },
      {
        label: ['The website is blocked', 'الموقع محجوب'],
        correct: false,
        feedback: [
          "A blocked site would not change the PC's own address.",
          'حجب موقع مش بيغيّر عنوان الجهاز نفسه.',
        ],
      },
      {
        label: ['The PC has a virus', 'الجهاز فيه فيروس'],
        correct: false,
        feedback: [
          'No evidence yet. The address points to DHCP.',
          'مفيش دليل. العنوان بيشاور على DHCP.',
        ],
      },
    ],
  },
  {
    prompt: ['Best next action?', 'أنسب خطوة بعدها؟'],
    options: [
      {
        label: ['Renew the lease and check the DHCP service', 'أجدد العنوان وأتأكد من خدمة DHCP'],
        correct: true,
        feedback: [
          'Exactly. Run ipconfig /renew, then verify the DHCP server.',
          'بالظبط. نفّذ ipconfig /renew وتأكد من سيرفر DHCP.',
        ],
      },
      {
        label: ['Set a random static IP', 'أحط IP ثابت عشوائي'],
        correct: false,
        feedback: ['Risky: it can cause address conflicts.', 'خطر: ممكن يعمل تعارض عناوين.'],
      },
      {
        label: ['Buy a new network card', 'أشتري كارت شبكة جديد'],
        correct: false,
        feedback: [
          'Premature. Check configuration before hardware.',
          'متسرع. افحص الإعدادات قبل الهاردوير.',
        ],
      },
    ],
  },
]

/** Opportunity types (filter chips). */
export const OPP_TYPES: Record<string, Bi> = {
  all: ['All', 'الكل'],
  in: ['Internships', 'تدريب'],
  tr: ['Training', 'دورات'],
  sc: ['Scholarships', 'منح'],
  ev: ['Events', 'فعاليات'],
}

export const GOVERNORATES: Record<string, Bi> = {
  all: ['All governorates', 'كل المحافظات'],
  Cairo: ['Cairo', 'القاهرة'],
  Giza: ['Giza', 'الجيزة'],
  Alexandria: ['Alexandria', 'الإسكندرية'],
  Beheira: ['Beheira', 'البحيرة'],
}

export const STAGES: readonly Bi[] = [
  ['Foundations', 'الأساسيات'],
  ['Hands-on', 'التطبيق'],
  ['Portfolio project', 'مشروع ختامي'],
]

/** Generic task template, identical for every track in the prototype. "{n}" = track name. */
export const TASKS: readonly (readonly Bi[])[] = [
  [
    ['What is {n}?', 'ما هو {n}؟'],
    ['Core terms & tools', 'المصطلحات والأدوات الأساسية'],
  ],
  [
    ['First hands-on exercise', 'أول تمرين عملي'],
    ['Solve a small real problem', 'حل مشكلة حقيقية صغيرة'],
  ],
  [
    ['Build a portfolio piece', 'ابنِ مشروع للـ Portfolio'],
    ['Share it and get feedback', 'شاركه واحصل على ملاحظات'],
  ],
]

/** Task type, Arabic type, minutes. Indexed by stage * 2 + task. */
export const TASK_META: readonly (readonly [string, string, number])[] = [
  ['Read', 'قراءة', 20],
  ['Video', 'فيديو', 30],
  ['Exercise', 'تمرين', 45],
  ['Practice', 'تطبيق', 60],
  ['Project', 'مشروع', 120],
  ['Review', 'مراجعة', 30],
]

/** "How it works" steps: [en title, ar title, en text, ar text]. */
export const HOW_STEPS: readonly (readonly [string, string, string, string])[] = [
  [
    'Discover',
    'اكتشف',
    'Take the optional quiz or browse every track.',
    'اعمل الاختبار الاختياري أو تصفح كل المجالات.',
  ],
  [
    'Try',
    'جرّب',
    'Run a short scenario and see if the work clicks.',
    'جرّب سيناريو قصير وشوف الشغل مناسبك ولا لأ.',
  ],
  [
    'Learn',
    'اتعلّم',
    'Follow a staged roadmap with clear milestones.',
    'امشي في خارطة مراحل بمعالم واضحة.',
  ],
  [
    'Apply',
    'اتقدّم',
    'Find local trainings and internships that fit.',
    'لاقي تدريبات وفرص محلية مناسبة ليك.',
  ],
]

/** Labels of the 4 nodes on the hero route graphic. */
export const ROUTE_LABELS: readonly Bi[] = [
  ['Discover', 'اكتشف'],
  ['Try', 'جرّب'],
  ['Learn', 'اتعلّم'],
  ['Apply', 'اتقدّم'],
]

/** Nav icons (SVG path data). */
export const ICONS: Record<string, string> = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  explore: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16 8l-2 6-6 2 2-6z',
  paths: 'M4 6h16M4 12h16M4 18h10',
  quiz: 'M12 2l2.4 7.4H22l-6 4.6 2.3 7.4L12 16.8 5.7 21.4 8 14 2 9.4h7.6z',
  lab: 'M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4A1.5 1.5 0 0 0 20 19l-6-10V3',
  road: 'M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 9v3a3 3 0 0 1-3 3H9',
  opp: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  dash: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
}
