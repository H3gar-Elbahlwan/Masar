import type { Bi, LabStep, QuizQuestion } from '../types'

/** Mock content ported from the approved prototype. Becomes database-driven in M5-M7. The quiz questions are the 24-question Passion test. */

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
  ['driven', 'الطموح'],
  ['organized', 'المنظّم'],
]

export const QUESTIONS: readonly QuizQuestion[] = [
  {
    prompt: ["If nobody paid you, you would still spend a weekend…", "حتى لو محدش هيدفعلك، هتقضي الويك إند في…"],
    options: [
      { label: ["Fixing something that stopped working", "تصليح حاجة بطلت تشتغل"], w: [3, 2, 0, 0, 2, 1] },
      { label: ["Making something look beautiful from scratch", "إنك تعمل حاجة شكلها حلو من الصفر"], w: [0, 2, 3, 0, 2, 1] },
      { label: ["Helping a friend think through a hard choice", "إنك تساعد صاحبك يقرر في موضوع صعب"], w: [0, 1, 0, 3, 2, 0] },
    ],
  },
  {
    prompt: ["For free, you would happily…", "من غير فلوس، هتعمل بكل سعادة…"],
    options: [
      { label: ["Dig through numbers until a pattern shows up", "تدوّر في أرقام لحد ما تلاقي نمط"], w: [0, 2, 3, 0, 1, 2] },
      { label: ["Sort a messy pile into a neat system", "ترتّب كومة لخبطة في نظام مظبوط"], w: [2, 0, 0, 2, 0, 2] },
      { label: ["Organise an event and get people excited", "تنظّم حدث وتحمّس الناس"], w: [0, 1, 2, 0, 2, 0] },
    ],
  },
  {
    prompt: ["Even unpaid, you would keep…", "حتى من غير أجر، هتفضل…"],
    options: [
      { label: ["Tuning something until it runs smoothly", "تظبّط حاجة لحد ما تمشي بسلاسة"], w: [3, 0, 0, 0, 0, 2] },
      { label: ["Testing ideas to find out which one is true", "تجرّب أفكار عشان تعرف أنهي صح"], w: [0, 1, 0, 0, 1, 1] },
      { label: ["Growing a small project from nothing", "تكبّر مشروع صغير من صفر"], w: [0, 1, 2, 0, 2, 1] },
    ],
  },
  {
    prompt: ["Time disappears when you are…", "الوقت بيعدي من غير ما تحس لما تكون…"],
    options: [
      { label: ["Chasing down why something behaves strangely", "بتدوّر على سبب تصرف غريب"], w: [2, 1, 0, 0, 0, 0] },
      { label: ["Arranging colours, shapes or sounds until it feels right", "بترتّب ألوان وأشكال أو أصوات لحد ما تحس إنها مظبوطة"], w: [0, 1, 2, 0, 0, 1] },
      { label: ["Talking with someone about what they really need", "بتتكلم مع حد عن اللي محتاجه فعلاً"], w: [0, 0, 0, 3, 1, 2] },
    ],
  },
  {
    prompt: ["You forget to eat when you are…", "بتنسى تاكل لما تكون…"],
    options: [
      { label: ["Getting something to work for the first time", "بتخلي حاجة تشتغل لأول مرة"], w: [2, 1, 0, 2, 0, 2] },
      { label: ["Cleaning a huge messy list until every line is right", "بتنضّف قايمة كبيرة لحد ما كل سطر يبقى صح"], w: [0, 1, 2, 1, 2, 2] },
      { label: ["Pitching an idea and watching people react", "بتعرض فكرة وبتتفرج على ردود الناس"], w: [0, 1, 0, 3, 2, 0] },
    ],
  },
  {
    prompt: ["An hour feels like five minutes when you…", "الساعة بتحس إنها خمس دقايق لما…"],
    options: [
      { label: ["Work on a puzzle nobody has solved for you", "تشتغل على لغز محدش حلهولك"], w: [0, 2, 0, 0, 0, 2] },
      { label: ["Cut and rearrange pieces so a story flows", "تقص وترتّب أجزاء عشان الحكاية تمشي"], w: [0, 1, 4, 0, 0, 0] },
      { label: ["Fix a stubborn fault with your own hands", "تصلّح عطل عنيد بإيدك"], w: [3, 1, 0, 3, 0, 1] },
    ],
  },
  {
    prompt: ["You learned this on your own, with nobody asking…", "اتعلمت الحاجة دي لوحدك، من غير ما حد يطلب منك…"],
    options: [
      { label: ["How to keep records and files perfectly organised", "إزاي تحافظ على ملفاتك وسجلاتك منظمة"], w: [2, 1, 0, 0, 0, 2] },
      { label: ["How to explain hard ideas in a simple way", "إزاي تشرح أفكار صعبة ببساطة"], w: [2, 1, 2, 3, 0, 0] },
      { label: ["How devices and systems talk to each other", "إزاي الأجهزة والأنظمة بتتكلم مع بعض"], w: [3, 2, 0, 0, 1, 1] },
    ],
  },
  {
    prompt: ["Spending an evening teaching yourself to type instructions for a computer would feel…", "لو قضيت مساء تتعلم تكتب تعليمات لكمبيوتر، هتحس…"],
    options: [
      { label: ["Exciting", "متحمس"], w: [2, 1, 0, 0, 0, 2], coding: 0.65 },
      { label: ["Curious, but cautious", "فضولي بس حذر"], w: [2, 1, 0, 1, 1, 1], coding: 0.3 },
      { label: ["Draining", "مستنزف"], w: [0, 0, 2, 1, 1, 0], coding: 0 },
    ],
  },
  {
    prompt: ["You taught yourself something, just because…", "اتعلمت حاجة لوحدك لمجرد إنك…"],
    options: [
      { label: ["You wanted to understand how it works inside", "عايز تفهم هي بتشتغل من جوه إزاي"], w: [3, 2, 0, 0, 0, 0] },
      { label: ["You wanted people to enjoy it", "عايز الناس تستمتع بيها"], w: [0, 1, 2, 3, 1, 0] },
      { label: ["You wanted to run it better than anyone", "عايز تشغّلها أحسن من أي حد"], w: [0, 0, 0, 1, 3, 2] },
    ],
  },
  {
    prompt: ["Even for good money, you would refuse…", "حتى لو الفلوس كويسة، هترفض…"],
    options: [
      { label: ["Hours of repeating the same careful checks", "ساعات من نفس الفحوصات الدقيقة"], w: [0, 0, 2, 1, 2, 0] },
      { label: ["Working alone with a screen all day", "إنك تشتغل لوحدك قدام شاشة طول اليوم"], w: [0, 0, 2, 3, 2, 0] },
      { label: ["Talking to strangers to sell them something", "إنك تكلم غرباء عشان تبيعهم حاجة"], w: [0, 1, 0, 0, 0, 2] },
    ],
  },
  {
    prompt: ["Money would not make you accept…", "الفلوس مش هتخليك تقبل…"],
    options: [
      { label: ["Endless meetings about people's problems", "اجتماعات ما بتخلصش عن مشاكل الناس"], w: [2, 1, 0, 0, 0, 2] },
      { label: ["Staring at tables of figures all day", "تحدّق في جداول أرقام طول اليوم"], w: [1, 1, 2, 0, 2, 1] },
      { label: ["Doing the same hands-on task every day", "نفس المهمة اليدوية كل يوم"], w: [1, 1, 2, 3, 2, 0] },
    ],
  },
  {
    prompt: ["You would say no to…", "هتقول لأ على…"],
    options: [
      { label: ["Being on call at night for a problem that is not yours", "إنك تكون جاهز بالليل لمشكلة مش بتاعتك"], w: [0, 1, 2, 3, 1, 1] },
      { label: ["Pleasing someone who keeps changing their mind", "إرضاء حد بيغيّر رأيه كل شوية"], w: [3, 2, 0, 0, 1, 1] },
      { label: ["Pushing hard to hit a monthly target", "الضغط عشان توصل لرقم شهري"], w: [0, 1, 2, 0, 2, 1] },
    ],
  },
  // Questions 13 to 20. Added after the stage-1 discrimination analysis: the first twelve left the six
  // dimensions level but separated the closest track pairs by a point or less. These eight are written
  // against the pairs that tied most (net/cloud, devops/pen, net/pen, devops/net, gd/mg, ds/ml, pen/soc,
  // cc/mkt) and they are weight-balanced with the first twelve: every dimension carries exactly 36
  // points across all options, so no dimension is favoured by the question set itself.
  {
    prompt: ["Something you depend on breaks at the worst moment. What do you actually do first?", "حاجة بتعتمد عليها بتبوظ في أسوأ وقت. بتعمل إيه أول حاجة؟"],
    options: [
      { label: ["Trace the fault back to the line that caused it", "تتبع المشكلة لحد السطر اللي سببها"], w: [4, 3, 1, 0, 1, 2] },
      { label: ["Rebuild the broken part sturdier than it was", "تعيد بناء الجزء اللي اتكسر أقوى من الأول"], w: [4, 1, 1, 0, 1, 2] },
      { label: ["Redesign how it works so it cannot break that way again", "تعيد تصميمه بحيث ميبوظش بالطريقة دي تاني"], w: [1, 0, 4, 1, 2, 1] },
    ],
  },
  {
    prompt: ["You have a free Saturday and a small budget. Which of these would you actually finish?", "عندك سبت فاضي وميزانية صغيرة. أنهي واحد فيهم هتخلصه فعلًا؟"],
    options: [
      { label: ["Sell something small to strangers and see who buys", "تبيع حاجة صغيرة لناس متعرفهاش وتشوف مين هيشتري"], w: [0, 1, 1, 4, 3, 1] },
      { label: ["Teach a group of beginners something you know", "تعلّم مجموعة مبتدئين حاجة بتعرفها"], w: [0, 1, 1, 4, 1, 2] },
      { label: ["Redo a room so it finally feels right", "تظبّط أوضة من الأول لحد ما تحس إنها بقت مظبوطة"], w: [4, 1, 4, 0, 0, 0] },
    ],
  },
  {
    prompt: ["Two projects, same deadline. Which one would you rather be judged on?", "مشروعين ومعاد واحد. تحب يتحكم عليك في أنهي واحد؟"],
    options: [
      { label: ["The one where the numbers came out clean and correct", "اللي فيه الأرقام طلعت مظبوطة وسليمة"], w: [0, 4, 0, 0, 1, 2] },
      { label: ["The one where what you built actually runs in the real world", "اللي عملته فيه شغال فعلًا في الدنيا الحقيقية"], w: [4, 1, 0, 0, 1, 0] },
      { label: ["The one where people used it and changed what they do", "اللي الناس استخدمته وغيّرت طريقة شغلها بسببه"], w: [0, 1, 1, 4, 2, 1] },
    ],
  },
  {
    prompt: ["A team is stuck. What do you usually end up doing?", "فريق واقف ومش عارف يكمل. إنت عادةً بتعمل إيه؟"],
    options: [
      { label: ["Push for a decision and take it on", "تزنق عليهم لحد ما يتاخد قرار وتتحمل نتيجته"], w: [1, 1, 0, 1, 4, 0] },
      { label: ["Find the information nobody checked", "تدوّر على المعلومة اللي محدش راجعها"], w: [0, 4, 0, 1, 1, 2] },
      { label: ["Keep the group talking until they agree", "تخلّي الكلام ماشي بينهم لحد ما يتفقوا"], w: [0, 0, 4, 4, 1, 0] },
    ],
  },
  {
    prompt: ["Which mistake in your own work would bother you most?", "أنهي غلطة في شغلك هتضايقك أكتر؟"],
    options: [
      { label: ["Something shipped that was never checked", "حاجة طلعت ومحدش راجعها"], w: [0, 3, 0, 0, 1, 3] },
      { label: ["Something correct that nobody wanted", "حاجة صح بس محدش كان عايزها"], w: [0, 1, 4, 4, 0, 1] },
      { label: ["Something safe that solved nothing", "حاجة آمنة بس محلتش أي حاجة"], w: [4, 0, 1, 0, 3, 1] },
    ],
  },
  {
    prompt: ["You get one afternoon with someone very good at what you want to do. What do you ask for?", "عندك نص يوم مع حد شاطر جدًا في اللي نفسك تعمله. هتطلب منه إيه؟"],
    options: [
      { label: ["Show me how you spot a problem before it happens", "وريني إزاي بتلاحظ المشكلة قبل ما تحصل"], w: [4, 4, 0, 1, 1, 2] },
      { label: ["Show me how you get people to back an idea", "وريني إزاي بتخلي الناس تساند فكرة"], w: [0, 1, 1, 4, 4, 1] },
      { label: ["Show me how you make the work come out finished", "وريني إزاي بتخلّي الشغل طالع مظبوط من الآخر"], w: [4, 0, 4, 0, 1, 2] },
    ],
  },
  {
    prompt: ["Which of these would you keep doing even if it never got easier?", "أنهي واحد فيهم هتفضل تعمله حتى لو عمره ما بقى أسهل؟"],
    options: [
      { label: ["Keeping a system tidy and predictable", "تخلّي النظام مرتّب ومتوقّع"], w: [4, 1, 0, 0, 1, 4] },
      { label: ["Explaining hard things until someone gets it", "تشرح الحاجة الصعبة لحد ما حد يفهمها"], w: [0, 1, 0, 4, 1, 2] },
      { label: ["Starting from a blank page and building something new", "تبدأ من ورقة فاضية وتبني حاجة جديدة"], w: [1, 1, 4, 0, 3, 1] },
    ],
  },
  {
    prompt: ["You are handed a messy folder and a deadline. Your first move?", "حد سلمك فولدر ملخبط ومعاه معاد. أول حركة بتعملها؟"],
    options: [
      { label: ["Sort it into a structure that will hold", "ترتّبه في نظام هيمسك"], w: [1, 1, 1, 0, 1, 4] },
      { label: ["Pull the numbers out and look for what matters", "تطلع الأرقام وتشوف المهم فيها"], w: [0, 4, 0, 0, 1, 1] },
      { label: ["Rewrite it so a person can follow it", "تعيد كتابته بحيث حد يقدر يمشي وراه"], w: [0, 1, 4, 4, 1, 1] },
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
  admin: 'M12 2l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5z',
  radar: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  quiz: 'M12 2l2.4 7.4H22l-6 4.6 2.3 7.4L12 16.8 5.7 21.4 8 14 2 9.4h7.6z',
  lab: 'M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4A1.5 1.5 0 0 0 20 19l-6-10V3',
  road: 'M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 9v3a3 3 0 0 1-3 3H9',
  opp: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  dash: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
}
