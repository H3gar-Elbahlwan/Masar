import type { Bi, Category, Track } from '../types'

/**
 * Track catalog: the 19 approved tracks in 6 categories (docs/TRACK_CATALOG.md).
 *
 * CONTENT STATUS: DRAFT. Names, descriptions, coding %, weeks and difficulty come from
 * TRACK_CATALOG.md and have not been reviewed by a specialist. Arabic texts for the 13 tracks that are not
 * in the approved prototype were drafted for this milestone and need review by a fluent reviewer.
 *
 * RIASEC PROFILES: the six weights in `v` come from the O*NET 31.0 Database, not from hand authoring.
 * Source: O*NET 31.0 "Career Interest Types" (career_interest_types.csv, scale OI 0-7),
 *   https://www.onetcenter.org/dl_files/database/db_31_0_csv/career_interest_types.csv
 *   Index page: https://www.onetcenter.org/database.html   Licence: CC BY 4.0.
 * Method: average the OI scores of the two to four O*NET-SOC occupations that represent the track, then map
 *   that average linearly from O*NET's 1-7 scale onto 0-100: (OI - 1) / 6 x 100, one decimal, half-up.
 *   That is a linear rescaling of O*NET's own scale, not an official O*NET compatibility score.
 *   The occupations behind every track, the raw averages and the audit trail are in
 *   docs/onet-weights-report.md.
 * Order is [R, I, A, S, E, C] = [practical, analytical, creative, social, driven, organised].
 *
 * One collision is expected and is not a mistake: O*NET has no mobile-application occupation, so Mobile
 * Development is represented by the same occupations as Software Development (15-1252.00 and 15-1251.00)
 * and the two tracks carry identical weights. Nothing here hides that; the stage-2 questions are what
 * separate them, since they credit the two tracks separately.
 * This file becomes database content in M5-M7.
 */

export const CATEGORIES: readonly Category[] = [
  { id: 'programming', n: ['Programming', 'البرمجة'] },
  { id: 'infra', n: ['Network & Infrastructure', 'الشبكات والبنية التحتية'] },
  { id: 'security', n: ['Cybersecurity', 'الأمن السيبراني'] },
  { id: 'data-ai', n: ['Data & AI', 'البيانات والذكاء الاصطناعي'] },
  { id: 'design', n: ['Design', 'التصميم'] },
  { id: 'media', n: ['Digital Media', 'الإعلام الرقمي'] },
]

const t = (
  id: string,
  slug: string,
  cat: string,
  n: Bi,
  d: Bi,
  c: number,
  wk: number,
  df: 0 | 1 | 2,
  v: readonly number[],
  sk: readonly string[],
): Track => ({ id, slug, cat, n, d, c, wk, df, sk, v })

export const TRACKS: readonly Track[] = [
  // ---- Programming ----
  t(
    'sw',
    'software-development',
    'programming',
    ['Software Development', 'تطوير البرمجيات'],
    [
      'Designing and writing programs that solve problems, from apps to server systems.',
      'تصمّم وتكتب برامج بتحل مشاكل، من التطبيقات لأنظمة السيرفرات.',
    ],
    90,
    30,
    1,
    [41.5, 76.3, 24.0, 14.9, 16.3, 79.5],
    [
      'Programming fundamentals',
      'Data structures',
      'Version control',
      'Testing',
      'Debugging',
      'Git',
    ],
  ),
  t(
    'web',
    'web-development',
    'programming',
    ['Web Development', 'تطوير الويب'],
    [
      'Build the sites and apps people use every day.',
      'تبني المواقع والتطبيقات اللي الناس بتستخدمها كل يوم.',
    ],
    90,
    26,
    1,
    [28.6, 61.8, 29.6, 20.8, 39.4, 71.4],
    ['HTML/CSS', 'JavaScript', 'React', 'Git', 'APIs', 'Node.js'],
  ),
  t(
    'mobile',
    'mobile-development',
    'programming',
    ['Mobile Development', 'تطوير تطبيقات الموبايل'],
    ['Building apps for phones and tablets.', 'تبني تطبيقات للموبايل والتابلت.'],
    90,
    26,
    1,
    [41.5, 76.3, 24.0, 14.9, 16.3, 79.5],
    ['Mobile framework', 'UI layouts', 'State handling', 'APIs', 'App lifecycle', 'Git'],
  ),
  // ---- Network & Infrastructure ----
  t(
    'net',
    'computer-networking',
    'infra',
    ['Networking', 'الشبكات'],
    ['Keep devices and services connected and running.', 'تخلّي الأجهزة والخدمات متصلة وشغالة.'],
    25,
    14,
    0,
    [53.4, 60.7, 6.9, 20.4, 35.0, 76.1],
    ['TCP/IP', 'Subnetting', 'DHCP & DNS', 'Packet Tracer', 'Wireshark', 'Linux basics'],
  ),
  t(
    'cloud',
    'cloud-computing',
    'infra',
    ['Cloud Computing', 'الحوسبة السحابية'],
    [
      'Running software on rented infrastructure instead of owning servers.',
      'تشغّل البرامج على بنية مستأجرة بدل ما تمتلك سيرفرات.',
    ],
    40,
    18,
    1,
    [51.8, 65.4, 11.8, 19.4, 37.2, 77.8],
    [
      'Virtualization',
      'Cloud service models',
      'Access management',
      'Cloud storage & networking',
      'Basic scripting',
      'Linux',
    ],
  ),
  t(
    'devops',
    'devops',
    'infra',
    ['DevOps', 'DevOps (التطوير والتشغيل)'],
    [
      'Connecting development and operations so software ships reliably.',
      'تربط التطوير بالتشغيل عشان البرمجيات تتسلّم بثبات.',
    ],
    60,
    24,
    2,
    [47.8, 71.4, 11.4, 14.2, 21.7, 80.4],
    ['CI/CD', 'Containers', 'Infrastructure as code', 'Monitoring', 'Linux shell', 'Git'],
  ),
  // ---- Cybersecurity ----
  t(
    'nsec',
    'network-security',
    'security',
    ['Network Security', 'أمن الشبكات'],
    [
      'Protecting networks and the systems on them from attack.',
      'تحمي الشبكات والأنظمة اللي عليها من الهجمات.',
    ],
    35,
    20,
    1,
    [49.4, 73.4, 10.7, 17.3, 31.7, 78.9],
    ['Network protocols', 'Firewalls', 'VPNs', 'Secure configuration', 'Risk basics', 'Wireshark'],
  ),
  t(
    'soc',
    'soc-analysis',
    'security',
    ['SOC Analysis', 'تحليل عمليات الأمن (SOC)'],
    [
      'Watching alerts and investigating suspicious activity.',
      'تراقب التنبيهات وتحقق في النشاط المشبوه.',
    ],
    30,
    18,
    1,
    [39.7, 79.3, 8.6, 14.7, 29.7, 84.3],
    [
      'Log analysis',
      'Attack basics',
      'Incident handling',
      'Report writing',
      'SIEM tools',
      'Ticketing',
    ],
  ),
  t(
    'pen',
    'penetration-testing',
    'security',
    ['Penetration Testing', 'اختبار الاختراق'],
    [
      'Ethically testing systems, with permission, to find weaknesses before criminals do.',
      'تختبر الأنظمة بإذن، بشكل أخلاقي، عشان تلاقي الثغرات قبل المخترقين.',
    ],
    55,
    28,
    2,
    [45.6, 71.6, 5.4, 17.5, 24.6, 77.2],
    [
      'Vulnerability assessment',
      'Web & network testing',
      'Scripting',
      'Reporting',
      'Security toolkits',
      'Ethics & law',
    ],
  ),
  // ---- Data & AI ----
  t(
    'data',
    'data-analysis',
    'data-ai',
    ['Data Analysis', 'تحليل البيانات'],
    [
      'Turn raw numbers into decisions people trust.',
      'تحوّل أرقام خام لقرارات الناس تثق فيها.',
    ],
    35,
    16,
    0,
    [20.9, 81.7, 15.9, 14.7, 38.8, 81.0],
    ['Excel / Sheets', 'SQL', 'Power BI', 'Python (pandas)', 'Statistics', 'Data storytelling'],
  ),
  t(
    'ds',
    'data-science',
    'data-ai',
    ['Data Science', 'علم البيانات'],
    [
      'Using statistics and programming to answer questions and make predictions.',
      'تستخدم الإحصاء والبرمجة عشان تجاوب على أسئلة وتتوقع النتايج.',
    ],
    65,
    30,
    1,
    [19.3, 96.3, 19.8, 11.4, 12.8, 78.5],
    ['Statistics', 'Python or R', 'Data wrangling', 'Modelling', 'Experiment design', 'Notebooks'],
  ),
  t(
    'ai',
    'artificial-intelligence',
    'data-ai',
    ['Artificial Intelligence', 'الذكاء الاصطناعي'],
    [
      'Building systems that do tasks that normally need human intelligence.',
      'تبني أنظمة بتعمل مهام محتاجة ذكاء بشري عادةً.',
    ],
    75,
    36,
    2,
    [32.6, 99.8, 29.7, 13.8, 18.3, 68.3],
    [
      'Python',
      'Machine-learning concepts',
      'Model APIs',
      'Evaluation',
      'Responsible AI',
      'Notebooks',
    ],
  ),
  t(
    'ml',
    'machine-learning',
    'data-ai',
    ['Machine Learning', 'تعلّم الآلة'],
    ['Teaching computers to find patterns in data.', 'تعلّم الكمبيوتر يلاقي الأنماط في البيانات.'],
    // Vector and coding level changed on purpose: the old [1, 5, 1, 0, 0, 3] at 80 sat inside ds, ai and sw and could never reach the
    // top 3. This one is experiment-led (investigative + hands-on + exploratory, little routine), and 60 is a coding level the
    // answers can express (normalised in recommend.ts).
    60,
    32,
    2,
    [27.3, 92.3, 20.8, 12.1, 13.3, 78.0],
    [
      'Supervised learning',
      'Unsupervised learning',
      'Model evaluation',
      'Feature engineering',
      'Math foundations',
      'Python libraries',
    ],
  ),
  // ---- Design ----
  t(
    'ux',
    'ui-ux-design',
    'design',
    ['UI/UX Design', 'تصميم تجربة المستخدم'],
    [
      'Shape how products look, feel, and work for people.',
      'تصمّم شكل المنتج وطريقة استخدامه وإحساسه.',
    ],
    10,
    12,
    0,
    [28.0, 58.6, 73.8, 20.8, 42.1, 52.1],
    ['User research', 'Wireframing', 'Figma', 'Prototyping', 'Usability testing', 'Design systems'],
  ),
  t(
    'gd',
    'graphic-design',
    'design',
    ['Graphic Design', 'التصميم الجرافيكي'],
    ['Communicating ideas visually.', 'توصّل الأفكار بصرياً.'],
    0,
    12,
    0,
    [36.1, 29.6, 100.0, 25.3, 55.6, 46.0],
    [
      'Composition',
      'Colour',
      'Typography',
      'Brand basics',
      'File preparation',
      'Vector & raster tools',
    ],
  ),
  t(
    'mg',
    'motion-graphics',
    'design',
    ['Motion Graphics', 'الموشن جرافيك'],
    ['Bringing designs to life with animation.', 'تحوّل التصميمات لحركة وحياة بالأنيميشن.'],
    5,
    16,
    1,
    [42.4, 30.3, 100.0, 19.5, 33.8, 42.1],
    ['Animation timing', 'Easing', 'Composition', 'Storyboarding', 'Audio sync', 'Motion software'],
  ),
  // ---- Digital Media ----
  t(
    've',
    'video-editing',
    'media',
    ['Video Editing', 'مونتاج الفيديو'],
    ['Shaping raw footage into a story.', 'تحوّل لقطات خام لحكاية.'],
    0,
    10,
    0,
    [50.3, 15.9, 72.1, 14.7, 28.0, 45.0],
    [
      'Pacing & storytelling',
      'Audio basics',
      'Colour basics',
      'Export formats',
      'Editing software',
      'Deadline discipline',
    ],
  ),
  t(
    'cc',
    'content-creation',
    'media',
    ['Content Creation', 'صناعة المحتوى'],
    [
      'Making written, visual, or video content people want to read or watch.',
      'تصنع محتوى مكتوب أو مرئي أو فيديو الناس عايزة تقراه أو تشوفه.',
    ],
    0,
    8,
    0,
    [3.7, 27.7, 78.0, 40.8, 66.4, 38.3],
    ['Writing', 'Storytelling', 'Audience research', 'Basic design', 'Basic video', 'Consistency'],
  ),
  t(
    'mkt',
    'digital-marketing',
    'media',
    ['Digital Marketing', 'التسويق الرقمي'],
    ['Reach the right audience and measure what works.', 'توصّل للجمهور المناسب وتقيس اللي بينجح.'],
    5,
    10,
    0,
    [0.4, 46.0, 29.1, 28.1, 83.7, 61.1],
    ['SEO', 'Content strategy', 'Google Analytics', 'Meta Ads', 'Copywriting', 'A/B testing'],
  ),
]

export const TRACK_IDS: readonly string[] = TRACKS.map((track) => track.id)
export const trackById = (id: string): Track | undefined => TRACKS.find((track) => track.id === id)
