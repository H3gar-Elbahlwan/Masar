import type { Bi } from '../types'

/**
 * General descriptions of each role, keyed by MASTER track id. Not tied to any company, salary or job-market claim.
 * Every text is a [English, Arabic] pair (the project's usual pattern, read with x()).
 * `env` holds only the facts the profile actually states, for the compare view; a missing key means "not stated".
 */
export interface TrackProfile {
  what_it_is: Bi
  work_environment: Bi
  env: { where?: Bi; team?: Bi; pace?: Bi; shifts?: Bi }
  a_day: readonly Bi[]
  people_love: Bi
  people_struggle: Bi
}

export const TRACK_PROFILES: Readonly<Record<string, TrackProfile>> = {
  net: {
    what_it_is: ['Sets up and fixes routers, switches and the links between them.', 'بتجهّز وتصلّح الراوترات والسويتشات والوصلات اللي بينهم.'],
    work_environment: ['Office, server rooms and some site visits. A steady pace, with night maintenance at times.', 'مكتب وغرف سيرفرات وزيارات موقع أحياناً. إيقاع ثابت، وأحياناً صيانة بالليل.'],
    env: { where: ['Office, server rooms, some site visits', 'مكتب وغرف سيرفرات وزيارات موقع أحياناً'], pace: ['Steady', 'ثابت'], shifts: ['Night maintenance at times', 'صيانة بالليل أحياناً'] },
    a_day: [
      ['Check the links and devices for problems', 'تراجع الوصلات والأجهزة وتدوّر على المشاكل'],
      ['Configure or replace a router or a switch', 'تظبّط أو تبدّل راوتر أو سويتش'],
      ['Test that the connection works again', 'تتأكد إن الاتصال رجع شغال'],
      ['Write down what you changed', 'تسجّل اللي غيّرته'],
    ],
    people_love: ['A concrete fix with a clear right answer.', 'إصلاح واضح وإجابة صح واضحة.'],
    people_struggle: ['Outages that must be fixed under pressure.', 'أعطال لازم تتصلّح تحت ضغط.'],
  },
  cloud: {
    what_it_is: ['Builds and runs infrastructure on cloud platforms.', 'بتبني وتشغّل البنية التحتية على منصات السحابة.'],
    work_environment: ['At a desk, remote friendly, working in a team. On-call at times.', 'على مكتب، ممكن من البيت، وبتشتغل مع فريق. وأحياناً في مناوبة طوارئ.'],
    env: { where: ['Desk, remote friendly', 'مكتب أو من البيت'], team: ['Team', 'فريق'], shifts: ['On-call', 'مناوبة طوارئ'] },
    a_day: [
      ['Create or update resources on the cloud', 'تعمل أو تحدّث موارد على السحابة'],
      ['Automate a task so it repeats by itself', 'تخلّي مهمة تتكرر لوحدها'],
      ['Watch usage and cost', 'تراقب الاستخدام والتكلفة'],
      ['Respond when something stops', 'تتصرف لما حاجة تقف'],
    ],
    people_love: ['Automation and scale.', 'الأتمتة والتوسّع.'],
    people_struggle: ['New services all the time, cost mistakes and on-call.', 'خدمات جديدة طول الوقت، وأخطاء في التكلفة، ومناوبات.'],
  },
  devops: {
    what_it_is: ['Automates how software is built and released, between developers and operations.', 'بتأتمت بناء البرامج وإصدارها، بين المطورين وفريق التشغيل.'],
    work_environment: ['At a desk, in a team, with on-call duty.', 'على مكتب، مع فريق، وفيه مناوبة طوارئ.'],
    env: { where: ['Desk', 'مكتب'], team: ['Team', 'فريق'], shifts: ['On-call', 'مناوبة طوارئ'] },
    a_day: [
      ['Improve an automatic build or release step', 'تحسّن خطوة بناء أو إصدار أوتوماتيك'],
      ['Help a developer ship a change', 'تساعد مطوّر ينزّل تعديل'],
      ['Check that the systems are healthy', 'تتأكد إن الأنظمة سليمة'],
      ['Handle an incident when it happens', 'تتعامل مع المشكلة لما تحصل'],
    ],
    people_love: ['Making things faster and repeatable.', 'إنك تخلّي الحاجات أسرع وتتكرر بنفس الجودة.'],
    people_struggle: ['A very wide range to know, and incidents.', 'مجال واسع جداً لازم تعرفه، وحوادث.'],
  },
  sec: {
    what_it_is: ['Protects networks with firewalls, VPNs and intrusion detection and prevention (IDS/IPS).', 'بتحمي الشبكات بالفايروولات والـ VPN وأنظمة كشف ومنع الاختراق (IDS/IPS).'],
    work_environment: ['Office work on firewalls, VPNs and network monitoring.', 'شغل مكتبي على الفايروولات والـ VPN ومتابعة الشبكة.'],
    env: { where: ['Office', 'مكتب'] },
    a_day: [
      ['Set and adjust firewall rules', 'تظبّط قواعد الفايروول وتعدّلها'],
      ['Set up and check VPN connections', 'تجهّز اتصالات الـ VPN وتتأكد منها'],
      ['Watch what the intrusion detection and prevention systems report', 'تتابع التنبيهات اللي أنظمة كشف ومنع الاختراق بتطلعها'],
      ['Review logs and tighten access between parts of the network', 'تراجع السجلات وتضيّق الوصول بين أجزاء الشبكة'],
    ],
    people_love: ['Protecting people and data.', 'حماية الناس والبيانات.'],
    people_struggle: ['Being blamed when something breaks.', 'إنك تتلام لما حاجة تتعطل.'],
  },
  soc: {
    what_it_is: ['Watches alerts and investigates incidents.', 'بتتابع التنبيهات وبتحقّق في الحوادث.'],
    work_environment: ['In a team room, with shift work that includes nights.', 'في غرفة فريق، بورديات منها بالليل.'],
    env: { where: ['Team room', 'غرفة فريق'], team: ['Team', 'فريق'], shifts: ['Shift work, including nights', 'ورديات، منها بالليل'] },
    a_day: [
      ['Read the new alerts', 'تقرأ التنبيهات الجديدة'],
      ['Decide which ones are real', 'تحدد أنهي منها حقيقي'],
      ['Investigate and note what happened', 'تحقّق وتسجّل اللي حصل'],
      ['Hand over to the next shift', 'تسلّم للوردية اللي بعدك'],
    ],
    people_love: ['Detective work.', 'شغل المحقق.'],
    people_struggle: ['Too many alerts, and shifts.', 'تنبيهات كتير جداً، وورديات.'],
  },
  pentest: {
    what_it_is: ['Legally attacks systems to find weaknesses, then writes the report.', 'بتهاجم الأنظمة بشكل قانوني عشان تلاقي نقاط الضعف، وبعدين تكتب التقرير.'],
    work_environment: ['Project based, often remote, with deadlines.', 'شغل على مشاريع، كتير منه عن بُعد، وفيه مواعيد تسليم.'],
    env: { where: ['Often remote', 'كتير منه عن بُعد'], pace: ['Project based, with deadlines', 'على مشاريع، وفيه مواعيد تسليم'] },
    a_day: [
      ['Agree on what you are allowed to test', 'تتفق على المسموح لك تختبره'],
      ['Look for weaknesses step by step', 'تدوّر على نقط الضعف خطوة خطوة'],
      ['Record every finding', 'تسجّل كل اللي لقيته'],
      ['Write the report', 'تكتب التقرير'],
    ],
    people_love: ['Breaking puzzles.', 'فك الألغاز.'],
    people_struggle: ['Long reports, and constant learning.', 'تقارير طويلة، وتعلّم مستمر.'],
  },
  video: {
    what_it_is: ['Cuts footage into a story for clients or channels.', 'بتقطّع اللقطات لحكاية للعملاء أو للقنوات.'],
    work_environment: ['At a desk, freelance or with an agency, often with tight deadlines.', 'على مكتب، فريلانس أو مع وكالة، وغالباً بمواعيد ضيقة.'],
    env: { where: ['Desk, freelance or agency', 'مكتب، فريلانس أو وكالة'], pace: ['Tight deadlines', 'مواعيد ضيقة'] },
    a_day: [
      ['Sort and watch the footage', 'ترتّب اللقطات وتشوفها'],
      ['Cut it into a story', 'تقطّعها لحكاية'],
      ['Add sound, titles and colour', 'تضيف صوت وعناوين وألوان'],
      ['Change what the client asks for', 'تعدّل اللي العميل يطلبه'],
    ],
    people_love: ['Story, and a result you can see.', 'الحكاية، ونتيجة بتشوفها بعينك.'],
    people_struggle: ['Revisions, long renders and tight deadlines.', 'تعديلات، ورندر طويل، ومواعيد ضيقة.'],
  },
  ml: {
    what_it_is: ['Trains and tests models.', 'بتدرّب نماذج وبتختبرها.'],
    work_environment: ['At a desk, with maths and experiments. Results can be slow.', 'على مكتب، بين الرياضيات والتجارب. والنتايج ممكن تتأخر.'],
    env: { where: ['Desk, maths and experiments', 'مكتب، رياضيات وتجارب'], pace: ['Results can be slow', 'النتايج ممكن تتأخر'] },
    a_day: [
      ['Prepare the examples a model learns from', 'تجهّز الأمثلة اللي النموذج بيتعلم منها'],
      ['Train a model', 'تدرّب نموذج'],
      ['Test how well it works', 'تختبر شغله كويس قد إيه'],
      ['Change something and try again', 'تغيّر حاجة وتجرّب تاني'],
    ],
    people_love: ['Experiments and discovery.', 'التجارب والاكتشاف.'],
    people_struggle: ['Messy data and slow results.', 'بيانات مش مرتبة ونتايج بطيئة.'],
  },
  swdev: {
    what_it_is: ['Builds applications in a team.', 'بتبني تطبيقات مع فريق.'],
    work_environment: ['At a desk, remote friendly, in a team, with deadlines.', 'على مكتب، ممكن من البيت، مع فريق، وفيه مواعيد تسليم.'],
    env: { where: ['Desk, remote friendly', 'مكتب أو من البيت'], team: ['Team', 'فريق'], pace: ['Deadlines', 'مواعيد تسليم'] },
    a_day: [
      ["Pick a task from the team's list", 'تاخد مهمة من قايمة الفريق'],
      ['Write and test the change', 'تكتب التعديل وتختبره'],
      ['Find and fix a bug', 'تلاقي مشكلة في الكود وتصلّحها'],
      ["Review a teammate's work", 'تراجع شغل زميلك'],
    ],
    people_love: ['Building something that works.', 'إنك تبني حاجة بتشتغل.'],
    people_struggle: ['Debugging and deadlines.', 'تتبّع الأخطاء ومواعيد التسليم.'],
  },
  uiux: {
    what_it_is: ['Designs how a product looks and works, and tests it with users.', 'بتصمّم شكل المنتج وطريقة شغله، وبتختبره مع المستخدمين.'],
    work_environment: ['A design tool, workshops, working with a team.', 'أداة تصميم وورش عمل، مع فريق.'],
    env: { where: ['Design tool and workshops', 'أداة تصميم وورش عمل'], team: ['Team', 'فريق'] },
    a_day: [
      ['Talk to users about what they need', 'تتكلم مع المستخدمين عن احتياجهم'],
      ['Sketch a screen or a flow', 'ترسم شاشة أو مسار استخدام'],
      ['Test it with a few people', 'تجرّبه مع كام شخص'],
      ['Change it based on what you saw', 'تعدّله على حسب اللي شفته'],
    ],
    people_love: ['Empathy and clarity.', 'إنك تحس بالمستخدم وتوضّح'],
    people_struggle: ['Subjective feedback, and defending your choices.', 'آراء شخصية، وإنك تدافع عن اختياراتك'],
  },
  gd: {
    what_it_is: ['Creates visuals for brands, social media and print.', 'بتعمل تصميمات للبراندات والسوشيال ميديا والمطبوعات.'],
    work_environment: ['In an agency or as a freelancer.', 'في وكالة أو كفريلانسر.'],
    env: { where: ['Agency or freelance', 'وكالة أو فريلانس'] },
    a_day: [
      ['Read the brief', 'تقرأ طلب العميل'],
      ['Sketch ideas', 'ترسم أفكار'],
      ['Build the final visual', 'تعمل التصميم النهائي'],
      ['Update it after feedback', 'تعدّله بعد الملاحظات'],
    ],
    people_love: ['Visual craft.', 'الشغل البصري'],
    people_struggle: ["Clients' taste and many revisions.", 'ذوق العملاء وتعديلات كتير.'],
  },
  cc: {
    what_it_is: ['Plans and makes content for social media, video or writing.', 'بتخطّط وبتعمل محتوى للسوشيال ميديا أو فيديو أو كتابة.'],
    work_environment: ['Freelance or in house, with steady output.', 'فريلانس أو جوه شركة، وبإنتاج مستمر.'],
    env: { where: ['Freelance or in house', 'فريلانس أو جوه شركة'], pace: ['Steady output', 'إنتاج مستمر'] },
    a_day: [
      ['Plan the next pieces', 'تخطّط للقطع الجاية'],
      ['Write, film or record', 'تكتب أو تصوّر أو تسجّل'],
      ['Publish and reply to people', 'تنشر وترد على الناس'],
      ['Check what people reacted to', 'تشوف الناس تفاعلت مع إيه'],
    ],
    people_love: ["The audience's reaction.", 'تفاعل الجمهور.'],
    people_struggle: ['Constant output, and changing algorithms.', 'إنتاج مستمر، وخوارزميات بتتغير.'],
  },
  dm: {
    what_it_is: ['Runs ads, search optimisation and analytics for campaigns.', 'بتدير إعلانات، وتحسّن ظهور الموقع في البحث، وتتابع تحليلات الحملات.'],
    work_environment: ['Office or agency, with numbers and creativity together.', 'مكتب أو وكالة، وفيه أرقام وإبداع مع بعض.'],
    env: { where: ['Office or agency', 'مكتب أو وكالة'] },
    a_day: [
      ['Set up a campaign', 'تجهّز حملة'],
      ['Check the numbers', 'تراجع الأرقام'],
      ['Adjust what is not working', 'تعدّل اللي مش شغال'],
      ['Report the results', 'تعمل تقرير بالنتايج'],
    ],
    people_love: ['Measurable results.', 'نتايج بتتقاس.'],
    people_struggle: ['Targets and platform changes.', 'أهداف لازم تحققها وتغيّرات في المنصات'],
  },
  mobile: {
    what_it_is: ['Builds Android or iOS apps.', 'بتبني تطبيقات أندرويد أو iOS.'],
    work_environment: ['At a desk, in a team.', 'على مكتب، مع فريق.'],
    env: { where: ['Desk', 'مكتب'], team: ['Team', 'فريق'] },
    a_day: [
      ['Build a screen of the app', 'تبني شاشة من التطبيق'],
      ['Run it on a phone', 'تشغّله على موبايل'],
      ['Fix what breaks on certain devices', 'تصلّح اللي بيبوظ على أجهزة معينة'],
      ['Prepare a release for the store', 'تجهّز إصدار للمتجر'],
    ],
    people_love: ['Seeing the app in your hand.', 'إنك تشوف التطبيق في إيدك.'],
    people_struggle: ['Many devices, and store review rules.', 'أجهزة كتير، وقواعد مراجعة المتجر.'],
  },
  mg: {
    what_it_is: ['Animates visuals and titles.', 'بتحرّك الصور والعناوين.'],
    work_environment: ['In a studio or as a freelancer.', 'في استوديو أو كفريلانسر.'],
    env: { where: ['Studio or freelance', 'استوديو أو فريلانس'] },
    a_day: [
      ['Get the frames and assets', 'تاخد الفريمات والعناصر'],
      ['Animate them', 'تحرّكها'],
      ['Polish the timing and details', 'تظبّط التوقيت والتفاصيل'],
      ['Render and fix problems', 'تعمل رندر وتصلّح المشاكل'],
    ],
    people_love: ['Movement and polish.', 'الحركة والإتقان.'],
    people_struggle: ['Render time and fine detail work.', 'وقت الرندر وشغل التفاصيل الدقيقة.'],
  },
  web: {
    what_it_is: ['Builds websites and web apps, front end or back end.', 'بتبني مواقع وتطبيقات ويب، واجهة أو خلفية.'],
    work_environment: ['At a desk. Freelance is common.', 'على مكتب. والفريلانس منتشر.'],
    env: { where: ['Desk, freelance is common', 'مكتب، والفريلانس منتشر'] },
    a_day: [
      ['Build a page or a feature', 'تبني صفحة أو ميزة'],
      ['Check it in different browsers', 'تجرّبها على متصفحات مختلفة'],
      ['Fix a bug', 'تصلّح مشكلة'],
      ['Publish the change', 'تنشر التعديل'],
    ],
    people_love: ['Fast, visible results.', 'نتايج سريعة بتشوفها.'],
    people_struggle: ['Fast-changing tools and browser quirks.', 'أدوات بتتغير بسرعة ومشاكل المتصفحات.'],
  },
  data: {
    what_it_is: ['Cleans data, finds answers and builds dashboards.', 'بتنضّف البيانات وبتلاقي إجابات وبتبني لوحات متابعة.'],
    work_environment: ['At a desk, working with business teams.', 'على مكتب، مع فرق الأعمال.'],
    env: { where: ['Desk, with business teams', 'مكتب، مع فرق الأعمال'], team: ['Works with business teams', 'بتشتغل مع فرق الأعمال'] },
    a_day: [
      ['Clean a table of records', 'تنضّف جدول سجلات'],
      ['Look for the answer to a question', 'تدوّر على إجابة سؤال'],
      ['Build a chart or a dashboard', 'تعمل رسم بياني أو لوحة متابعة'],
      ['Explain it to the team', 'تشرحها للفريق'],
    ],
    people_love: ['Finding the answer.', 'إنك تلاقي الإجابة.'],
    people_struggle: ['Dirty data, and explaining to non-technical people.', 'بيانات مش نضيفة، وإنك تشرحها لناس مش تقنيين'],
  },
  ds: {
    what_it_is: ['Builds statistical models and predictions.', 'بتبني نماذج إحصائية وتوقعات.'],
    work_environment: ['At a desk, with more maths than analysis work.', 'على مكتب، وفيه رياضيات أكتر من التحليل.'],
    env: { where: ['Desk, more maths than analysis', 'مكتب، رياضيات أكتر من التحليل'] },
    a_day: [
      ['Study the data for patterns', 'تدرس البيانات وتدوّر على أنماط'],
      ['Build a model', 'تبني نموذج'],
      ['Check how reliable it is', 'تشوف النموذج موثوق قد إيه'],
      ['Show what it adds', 'توضّح هو بيضيف إيه'],
    ],
    people_love: ['Finding patterns.', 'إنك تلاقي أنماط.'],
    people_struggle: ['Unclear problems, and proving the value.', 'مشاكل مش واضحة، وإنك تثبت إن شغلك بيضيف'],
  },
  ai: {
    what_it_is: ['Builds products on top of existing AI models.', 'بتبني منتجات فوق نماذج ذكاء اصطناعي موجودة.'],
    work_environment: ['At a desk, in a fast-moving field.', 'على مكتب، في مجال بيتحرك بسرعة.'],
    env: { where: ['Desk', 'مكتب'], pace: ['Fast moving', 'بيتحرك بسرعة'] },
    a_day: [
      ['Try a model on a real task', 'تجرّب نموذج على مهمة حقيقية'],
      ['Connect it into a product', 'توصّله بمنتج'],
      ['Check whether its answers are good', 'تتأكد إن إجاباته كويسة'],
      ['Improve it and repeat', 'تحسّن وتكرر'],
    ],
    people_love: ['New possibilities.', 'إمكانيات جديدة.'],
    people_struggle: ['Fast change, and judging whether the output is good.', 'تغيّر سريع، وإنك تحكم إذا الناتج كويس ولا لأ'],
  },
}

export type Leaning = 'creative' | 'analytical' | 'both'

/** Creative or analytical, read from the track's own interest profile [R, I, A, S, E, C]: the gap between A and I. */
export function leaning(v: readonly number[]): Leaning {
  const diff = v[2] - v[1]
  return diff >= 2 ? 'creative' : diff <= -2 ? 'analytical' : 'both'
}
