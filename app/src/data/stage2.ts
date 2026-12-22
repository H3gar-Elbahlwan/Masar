import type { Bi } from '../types'

/**
 * Optional stage 2 of the Passion test: 12 more questions that narrow the top three tracks to one.
 *
 * Approved specification v2 (quiz-stage2-v2.md). Twelve concrete scenarios, four plain options each,
 * no jargon and no tool names. English is the source language and the Arabic is the Egyptian
 * rendering that ships with it. Each option credits exactly ONE track, and only tracks that came out
 * of stage 1 can score. There is no coding weight, no RIASEC vector and no cosine here: stage 1 keeps
 * its own scoring and its displayed fit index untouched.
 *
 * `family` is the track category the question belongs to (the six families of the specification).
 * Only questions from a family that one of the top three belongs to are served: a question whose
 * family nobody in the three belongs to cannot change the result, so asking it would waste the
 * student's time. One family gives two questions, two families four, three families six.
 *
 * `axis` is the specification's own short title for the question. It is not shown on screen today;
 * the screens show the prompt and its four options.
 *
 * Option slots over the whole set (specification note 5): web 3, sw 3, mobile 2, net 3, cloud 3,
 * devops 2, soc 3, nsec 3, pen 2, data 2, ds 2, ai 2, ml 2, ux 3, gd 3, mg 2, cc 3, ve 3, mkt 2.
 */
export interface Stage2Option {
  label: Bi
  track: string // track id from src/data/tracks.ts
}

export interface Stage2Question {
  family: string // track category id from src/data/tracks.ts
  axis: Bi
  prompt: Bi
  options: readonly Stage2Option[]
}

export const STAGE2_QUESTIONS: readonly Stage2Question[] = [
  // ---- family 1: code (web / mobile / software) ----
  {
    family: 'programming',
    axis: ['Which part of building something is most fun', 'أنهي جزء في بناء تطبيق'],
    prompt: [
      'You decide to build a small app that people can use. Which part would be the most fun for you?',
      'قررت تعمل تطبيق صغير الناس تستخدمه. أنهي جزء هيكون أكتر متعة بالنسبة لك؟',
    ],
    options: [
      {
        label: [
          'The pages people open in their browser: what they see and how they move between them',
          'الصفحات اللي الناس بتفتحها في المتصفح: بيشوفوا إيه وبيتنقلوا إزاي بينها',
        ],
        track: 'web',
      },
      {
        label: [
          'The version that lives on a phone, with its own screen and its own buttons',
          'النسخة اللي بتشتغل على الموبايل، بشاشتها وزرايرها لوحدها',
        ],
        track: 'mobile',
      },
      {
        label: [
          'The part that saves everything and decides what happens when two people do the same thing at once',
          'الجزء اللي بيحفظ كل حاجة وبيقرر يعمل إيه لو اتنين عملوا نفس الحاجة في نفس الوقت',
        ],
        track: 'sw',
      },
      {
        label: [
          'Making sure the pages open fast and look right on a phone, a tablet and a big screen',
          'تتأكد إن الصفحات بتفتح بسرعة وشكلها مظبوط على الموبايل والتابلت والشاشة الكبيرة',
        ],
        track: 'web',
      },
    ],
  },
  {
    family: 'programming',
    axis: ['Which mistake would bother you more', 'أنهي غلطة تضايقك أكتر'],
    prompt: [
      'The week after you launch, something goes wrong. Which of these would bother you more?',
      'بعد ما نزّلت الشغل، حاجة باظت في أول أسبوع. أنهي واحدة من دول هتضايقك أكتر؟',
    ],
    options: [
      {
        label: [
          "The saved data gets mixed up and two people see each other's information",
          'البيانات بتتلخبط واتنين بيشوفوا معلومات بعض',
        ],
        track: 'sw',
      },
      {
        label: ['The page looks perfect on your laptop and falls apart on a phone', 'الصفحة شكلها مظبوط على اللابتوب وبتتبهدل على الموبايل'],
        track: 'web',
      },
      {
        label: ['The app works on your phone and closes itself on an older one', 'التطبيق شغال على موبايلك وبيقفل نفسه على موبايل أقدم'],
        track: 'mobile',
      },
      {
        label: [
          'Everything works while you test it and breaks the moment real people use it',
          'كل حاجة شغالة وانت بتجرّب، وأول ما الناس تستخدمه بيبوظ',
        ],
        track: 'sw',
      },
    ],
  },
  // ---- family 2: infrastructure (networking / cloud / devops) ----
  {
    family: 'infra',
    axis: ['Which part of keeping a system running you would enjoy', 'أنهي جزء في تشغيل نظام'],
    prompt: [
      'A small company has an office full of computers and one system everyone uses. Which part would you most enjoy looking after?',
      'شركة صغيرة عندها مكتب مليان أجهزة ونظام واحد الكل بيستخدمه. أنهي جزء هتستمتع إنك مسؤول عنه؟',
    ],
    options: [
      {
        label: [
          'The cables, the Wi-Fi and the addresses, so every device can reach the others',
          'الكابلات والواي فاي والعناوين، عشان كل جهاز يوصل للتاني',
        ],
        track: 'net',
      },
      {
        label: [
          'The rented machines the system runs on, and making sure there is always enough room',
          'الأجهزة المستأجرة اللي النظام شغال عليها، وتتأكد إن فيه مكان كفاية دايماً',
        ],
        track: 'cloud',
      },
      {
        label: [
          'Getting every new version out to everyone without anyone losing their work',
          'توصّل كل نسخة جديدة لكل الناس من غير ما حد يضيّع شغله',
        ],
        track: 'devops',
      },
      {
        label: [
          'Finding out why the connection drops in one room and not the others',
          'تعرف ليه الاتصال بيقطع في أوضة واحدة بس والباقي شغال',
        ],
        track: 'net',
      },
    ],
  },
  {
    family: 'infra',
    axis: ['Where you would look when it is slow for some people', 'تدور فين لما يبقى بطيء لناس'],
    prompt: [
      'The system is slow for some people and fine for others. What would you most want to look into?',
      'النظام بطيء لناس معيّنة وسريع لناس تانية. هتحب تبحث في إيه الأول؟',
    ],
    options: [
      {
        label: [
          'Whether the machines it runs on are too small, or in the wrong place for those people',
          'لو الأجهزة اللي شغال عليها صغيرة أوي، أو في مكان بعيد عن الناس دي',
        ],
        track: 'cloud',
      },
      {
        label: [
          'Whether the last update is the reason, and how to put the old one back quickly',
          'لو آخر تحديث هو السبب، وإزاي ترجّع النسخة القديمة بسرعة',
        ],
        track: 'devops',
      },
      {
        label: [
          'Where the delay actually starts between the person and the system',
          'التأخير بيبدأ فين فعلاً بين الشخص والنظام',
        ],
        track: 'net',
      },
      {
        label: [
          'Whether we are paying for more than we use, and what we could turn off',
          'لو بندفع أكتر من اللي بنستخدمه، وإيه اللي نقدر نقفله',
        ],
        track: 'cloud',
      },
    ],
  },
  // ---- family 3: security (network security / SOC analysis / penetration testing) ----
  {
    family: 'security',
    axis: ['Which security job you would pick', 'هتختار أنهي شغلانة أمان'],
    prompt: ['A company asks you to help with its security. Which job would you pick?', 'شركة طلبت منك تساعدها في الأمان. هتختار أنهي شغلانة؟'],
    options: [
      {
        label: [
          'Sitting with the warnings all day, deciding which ones are real and which are noise',
          'تقعد على التحذيرات طول اليوم وتقرر أنهي واحد حقيقي وأنهي مجرد دوشة',
        ],
        track: 'soc',
      },
      {
        label: [
          'Being paid to try to break in, so the company finds its weak spots before someone else does',
          'يتدفعلك عشان تحاول تخترق، عشان الشركة تلاقي نقط ضعفها قبل حد تاني',
        ],
        track: 'pen',
      },
      {
        label: ['Closing the doors: deciding what is allowed in and what is blocked', 'تقفل الأبواب: تقرر إيه المسموح يدخل وإيه اللي ممنوع'],
        track: 'nsec',
      },
      {
        label: [
          'Following one strange login back through the records until you know what really happened',
          'تتبع دخول غريب في السجلات لحد ما تعرف حصل إيه بالظبط',
        ],
        track: 'soc',
      },
    ],
  },
  {
    family: 'security',
    axis: ['Which mistake would worry you most', 'أنهي غلطة في شبكة تقلقك'],
    prompt: ['Something goes wrong on a network. Which of these would worry you most?', 'حاجة باظت في شبكة. أنهي واحدة من دول هتقلقك أكتر؟'],
    options: [
      {
        label: ['A door that was left open and nobody noticed for months', 'باب اتساب مفتوح ومحدش خد باله منه شهور'],
        track: 'nsec',
      },
      {
        label: ['A warning that arrived and nobody read it until the damage was done', 'تحذير وصل ومحدش قراه لحد ما الضرر حصل'],
        track: 'soc',
      },
      {
        label: ['A weak spot you found and reported, and nobody fixed it', 'نقطة ضعف لقيتها وبلّغت عنها ومحدش صلّحها'],
        track: 'pen',
      },
      {
        label: [
          'A rule everyone finds annoying, so someone quietly switches it off',
          'قاعدة كل الناس بتتضايق منها، فحد بيهدّيها ويقفلها من غير ما يقول',
        ],
        track: 'nsec',
      },
    ],
  },
  // ---- family 4: data and AI (data analysis / data science / AI / machine learning) ----
  {
    family: 'data-ai',
    axis: ['Which part of working with real data you would enjoy', 'أنهي جزء في شغل الداتا'],
    prompt: [
      'You are given a big file of numbers from a shop: what people bought, when, and for how much. Which part would you most enjoy?',
      'أدّوك ملف كبير فيه أرقام من محل: الناس اشترت إيه، امتى، وبكام. أنهي جزء هتستمتع بيه أكتر؟',
    ],
    options: [
      {
        label: [
          "Cleaning it up and turning it into a few clear charts that answer the owner's question",
          'تنضّفه وتحوّله لكام رسم بياني واضح يجاوب سؤال صاحب المحل',
        ],
        track: 'data',
      },
      {
        label: ['Working out whether the difference between two groups is real or just chance', 'تعرف لو الفرق بين مجموعتين حقيقي ولا مجرد صدفة'],
        track: 'ds',
      },
      {
        label: [
          "Making a helper that answers the owner's questions in plain language, from the data",
          'تعمل مساعد يجاوب صاحب المحل على أسئلته بكلام عادي، من البيانات',
        ],
        track: 'ai',
      },
      {
        label: [
          'Training something that guesses what each customer will buy next, and measuring how often it is wrong',
          'تدرّب حاجة تتوقّع كل عميل هيشتري إيه بعد كده، وتقيس بتغلط كام في المية',
        ],
        track: 'ml',
      },
    ],
  },
  {
    family: 'data-ai',
    axis: ['Which mistake would bother you more', 'أنهي غلطة في الأرقام أو الموديل'],
    prompt: [
      'Your numbers or your model gets used to make a decision. Which of these would bother you more?',
      'الأرقام أو الموديل بتاعك اتستخدموا في قرار. أنهي واحدة من دول هتضايقك أكتر؟',
    ],
    options: [
      {
        label: [
          'The chart was right, but the owner read it the wrong way and made a bad decision',
          'الرسم كان صح، بس صاحب المحل فهمه غلط وخد قرار وحش',
        ],
        track: 'data',
      },
      {
        label: ['You said a difference was real and it turned out to be chance', 'قلت إن الفرق حقيقي وطلع مجرد صدفة'],
        track: 'ds',
      },
      {
        label: ['The prediction was right on the test data and wrong on real customers', 'التوقّع كان مظبوط في الاختبار وغلط مع العملاء الحقيقيين'],
        track: 'ml',
      },
      {
        label: ['The helper gave a confident answer that it made up', 'المساعد إدّى إجابة واثقة وهي أصلاً من دماغه'],
        track: 'ai',
      },
    ],
  },
  // ---- family 5: design (UI/UX / graphic / motion) ----
  {
    family: 'design',
    axis: ['Which part of building an online shop you would enjoy', 'أنهي جزء في بناء محل أونلاين'],
    prompt: [
      'A friend is opening a small shop online and asks you to help build it. Which part would you most enjoy?',
      'صاحبك بيفتح محل أونلاين وطلب منك تساعد. أنهي جزء هتستمتع بيه أكتر؟',
    ],
    options: [
      {
        label: ['Making it look good: the colours, the fonts, and the shape of the pages', 'تخلّيه شكله حلو: الألوان والخطوط وشكل الصفحات'],
        track: 'gd',
      },
      {
        label: [
          'Making it easy: people find what they want without getting lost or asking',
          'تخلّيه سهل: الناس تلاقي اللي عايزينه من غير ما يتوهوا أو يسألوا',
        ],
        track: 'ux',
      },
      {
        label: [
          'Making it move: a small animation that shows what happens when someone adds something to the basket',
          'تخلّيه بيتحرك: أنيميشن صغير يوضّح بيحصل إيه لما حد يضيف حاجة للسلة',
        ],
        track: 'mg',
      },
      {
        label: ['Making the product pictures look clean and consistent with each other', 'تخلّي صور المنتجات شكلها نضيف ومتسق مع بعض'],
        track: 'gd',
      },
    ],
  },
  {
    family: 'design',
    axis: ['Which mistake would bother you more', 'أنهي غلطة تضايقك أكتر'],
    prompt: ['Which of these would bother you more?', 'أنهي واحدة من دول هتضايقك أكتر؟'],
    options: [
      {
        label: ['The shop looks nice and people still cannot work out how to pay', 'المحل شكله حلو والناس لسه مش عارفة تدفع إزاي'],
        track: 'ux',
      },
      {
        label: [
          'The animation runs smoothly and tells people nothing about what to do next',
          'الأنيميشن ناعم ومش بيقول للناس يعملوا إيه بعد كده',
        ],
        track: 'mg',
      },
      {
        label: ['The shop is easy to use and looks exactly like every other shop', 'المحل سهل الاستخدام وشكله زي أي محل تاني'],
        track: 'gd',
      },
      {
        label: [
          'People keep asking the same question because the page never answers it',
          'الناس بتسأل نفس السؤال لأن الصفحة عمرها ماجاوبت عليه',
        ],
        track: 'ux',
      },
    ],
  },
  // ---- family 6: digital media (video editing / content creation / digital marketing) ----
  {
    family: 'media',
    axis: ['Which part of making a short video you would enjoy', 'أنهي جزء في عمل فيديو'],
    prompt: [
      'A small business asks you to make a short video about what it does. Which part would you most enjoy?',
      'مشروع صغير طلب منك تعمل فيديو قصير عنه. أنهي جزء هتستمتع بيه أكتر؟',
    ],
    options: [
      {
        label: ['Deciding what the video says, and writing the words', 'تقرر الفيديو بيقول إيه وتكتب الكلام'],
        track: 'cc',
      },
      {
        label: ['Cutting the footage and choosing the order so it holds attention', 'تقطّع اللقطات وتختار الترتيب عشان يشد الانتباه'],
        track: 've',
      },
      {
        label: [
          'Deciding who should see it and where to put it so they actually do',
          'تقرر مين المفروض يشوفه وتحطه فين عشان فعلاً يشوفوه',
        ],
        track: 'mkt',
      },
      {
        label: ['Matching the sound and the pace so it feels right', 'تظبّط الصوت والإيقاع عشان يحسّ صح'],
        track: 've',
      },
    ],
  },
  {
    family: 'media',
    axis: ['Which mistake would bother you more', 'أنهي غلطة في فيديو ماجابش نتيجة'],
    prompt: [
      'The video is out and it did not do well. Which of these would bother you more?',
      'الفيديو نزل وماجابش نتيجة. أنهي واحدة من دول هتضايقك أكتر؟',
    ],
    options: [
      {
        label: ['The words were boring, so people left before the point', 'الكلام كان ممل، فالناس مشيت قبل ما توصل للنقطة'],
        track: 'cc',
      },
      {
        label: [
          'The right people never saw it, and you cannot tell who did',
          'الناس الصح عمرهم ماشافوه، ومش عارف تعرف مين شافه',
        ],
        track: 'mkt',
      },
      {
        label: ['The first few seconds were slow, so people scrolled past', 'أول كام ثانية كانوا بطيئين، فالناس عدّت وكملت'],
        track: 've',
      },
      {
        label: ['It said everything correctly and nobody remembered any of it', 'قال كل حاجة صح ومحدش افتكر منه حاجة'],
        track: 'cc',
      },
    ],
  },
]

export const STAGE2_TOTAL = STAGE2_QUESTIONS.length
