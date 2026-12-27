import type { ProfileData } from '@/lib/schemas';
import type { BotActionId, BotFollowUp } from '@/lib/botActions';

export interface BotResponseResult {
  text: string;
  actionIds: BotActionId[];
  followUps: BotFollowUp[];
  traceSteps: string[];
}

/**
 * Normalizes Arabic and English queries so spelling variants (أ/إ/آ, ة/ه, ى/ي, diacritics)
 * match reliably without fragile exact string checks.
 */
export function normalizeQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[-_.,!?؟،:;()[\]{}'"]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface ScoredIntent {
  id: string;
  keywords: string[];
  priority: number;
  build: (isAr: boolean, profile: ProfileData) => Omit<BotResponseResult, 'traceSteps'>;
}

const INTENT_TRACES: Record<string, { ar: string[]; en: string[] }> = {
  switch_english: {
    ar: ['فهم أمر تبديل اللغة', 'تجهيز إجراء التبديل للإنجليزية'],
    en: ['Detected language command', 'Prepared English switch tool'],
  },
  switch_arabic: {
    ar: ['فهم أمر تبديل اللغة', 'تجهيز إجراء التبديل للعربية'],
    en: ['Detected language command', 'Prepared Arabic RTL switch tool'],
  },
  greeting: {
    ar: ['تحليل التحية', 'تجهيز مقترحات البدء السريع'],
    en: ['Recognized greeting', 'Prepared quick-start options'],
  },
  thanks: {
    ar: ['تحليل رسالة الشكر', 'إظهار خطوات التواصل التالية'],
    en: ['Recognized appreciation', 'Surfaced next-step actions'],
  },
  certifications: {
    ar: ['مطابقة استفسار الشهادات', 'استرجاع 11 شهادة و320+ ساعة معتمدة'],
    en: ['Matched credentials intent', 'Retrieved 11 credentials & 320+ hours'],
  },
  eduhub: {
    ar: ['قراءة دراسة حالة EduHub Gaza', 'استخراج معمارية Next.js 16 وLaravel 11'],
    en: ['Loaded EduHub Gaza case study', 'Extracted Next.js 16 & Laravel 11 stack'],
  },
  coachspace: {
    ar: ['قراءة دراسة حالة Coach Space', 'استخراج معمارية LMS متعددة الأدوار'],
    en: ['Loaded Coach Space case study', 'Extracted multi-role LMS architecture'],
  },
  todo: {
    ar: ['قراءة بيانات TO-Do Task Manager', 'استخراج تفاصيل LocalStorage والتصميم'],
    en: ['Loaded TO-Do Task Manager', 'Extracted LocalStorage & UI details'],
  },
  services: {
    ar: ['استرجاع قائمة الخدمات (3 مسارات)', 'ربط رابط آلية العمل والتواصل'],
    en: ['Loaded 3 service offerings', 'Attached process & contact actions'],
  },
  process: {
    ar: ['قراءة خطوات آلية العمل (01–04)', 'تجهيز رابط التنقل للقسم'],
    en: ['Loaded 4-step process', 'Attached section navigation tool'],
  },
  projects: {
    ar: ['مسح جميع المشاريع الحية (3)', 'ترتيب الروابط المباشرة'],
    en: ['Indexed all 3 live projects', 'Prepared live preview links'],
  },
  ai: {
    ar: ['استرجاع اعتمادات Anthropic', 'تجميع خبرات الوكلاء واستدعاء الأدوات'],
    en: ['Checked Anthropic certifications', 'Compiled agentic tool-calling skills'],
  },
  stack: {
    ar: ['قراءة مصفوفة التقنيات الموثّقة', 'تجميع أدوات Frontend وBackend'],
    en: ['Loaded verified tech stack', 'Grouped Frontend & Backend tools'],
  },
  why_me: {
    ar: ['قراءة ملف التعريف (profile.json)', 'استخراج نقاط التميّز الهندسي'],
    en: ['Read verified profile data', 'Extracted key differentiators'],
  },
  contact: {
    ar: ['استرجاع قنوات التواصل الموثّقة', 'تجهيز روابط واتساب والبريد وLinkedIn'],
    en: ['Retrieved verified contact channels', 'Prepared WhatsApp, email & LinkedIn'],
  },
  planning: {
    ar: ['تقدير المعمارية والمدة الزمنية', 'تجهيز مخطّط المشروع التفاعلي'],
    en: ['Estimated stack & timeline', 'Prepared Interactive Project Scoper'],
  },
};

function scoreKeywords(q: string, keywords: string[]): number {
  let score = 0;
  for (const kw of keywords) {
    if (q === kw) {
      score += 6;
    } else if (/^[a-z0-9]{1,3}$/.test(kw)) {
      const boundary = new RegExp(`(?:^|\\s)${kw}(?:\\s|$)`);
      if (boundary.test(q)) {
        score += 2;
      }
    } else if (q.includes(kw)) {
      score += kw.includes(' ') ? 5 : kw.length >= 5 ? 3 : 2;
    }
  }
  return score;
}

export const getInitialBotGreeting = (isAr: boolean): string => {
  return isAr
    ? `أهلاً بك! أنا الوكيل الذكي للمهندسة **هديل عماد بارود**.

يمكنني مساعدتك في استكشاف المشاريع والخدمات والشهادات، التخطيط لمشروعك القادم، أو تنفيذ إجراءات فورية داخل الموقع مثل الانتقال لأي قسم أو تبديل اللغة.`
    : `Welcome! I’m the intelligent assistant for **Eng. Hadeel Emad Baroud**.

I can explain her projects, services, credentials, help scope your next product, or run quick actions right on this page like navigating sections or switching language.`;
};

export const getQuickQuestions = (isAr: boolean): BotFollowUp[] => {
  return isAr
    ? [
      { label: 'ماذا تقدم هديل؟', query: 'ما هي الخدمات التي تقدمها هديل؟' },
      { label: 'معمارية EduHub', query: 'كيف تم بناء منصة EduHub Gaza؟' },
      { label: 'كيف يبدأ العمل؟', query: 'ما هي خطوات وآلية العمل معك؟' },
      { label: 'الشهادات المعتمدة', query: 'ما هي شهادات واعتمادات هديل؟' },
    ]
    : [
      { label: 'Services Offered', query: 'What services does Hadeel offer?' },
      { label: 'EduHub Architecture', query: 'How was EduHub Gaza engineered?' },
      { label: 'Work Process', query: 'How does the work process start?' },
      { label: 'Verified Credentials', query: 'What are Hadeel’s certifications?' },
    ];
};

const INTENTS: ScoredIntent[] = [
  {
    id: 'switch_english',
    priority: 12,
    keywords: [
      'انجليزي',
      'انجلش',
      'switch to english',
      'english mode',
      'lang en',
      'change language',
    ],
    build: () => ({
      text: `بكل سرور! يمكنك التبديل إلى الواجهة الإنجليزية من الزر أدناه.`,
      actionIds: ['switch_lang_en'],
      followUps: [{ label: 'Explore Projects', query: 'Tell me about all three live projects' }],
    }),
  },
  {
    id: 'switch_arabic',
    priority: 12,
    keywords: ['حول للعربي', 'بالعربي', 'عربي', 'switch to arabic', 'arabic mode', 'lang ar'],
    build: () => ({
      text: `Sure! You can switch the entire portfolio to Arabic (RTL) right below.`,
      actionIds: ['switch_lang_ar'],
      followUps: [{ label: 'استعراض المشاريع', query: 'أخبرني عن جميع المشاريع' }],
    }),
  },
  {
    id: 'greeting',
    priority: 5,
    keywords: [
      'مرحبا',
      'اهلا',
      'السلام عليكم',
      'سلام',
      'هلا',
      'صباح',
      'مساء',
      'hello',
      'hey',
      'hi',
    ],
    build: isAr => ({
      text: isAr
        ? `أهلاً بك! يسعدني مساعدتك. عن ماذا تود أن تسأل اليوم؟`
        : `Hello! Happy to help. What would you like to explore today?`,
      actionIds: ['navigate_projects', 'navigate_contact'],
      followUps: getQuickQuestions(isAr).slice(0, 3),
    }),
  },
  {
    id: 'thanks',
    priority: 5,
    keywords: ['شكرا', 'يسلمو', 'ممتاز', 'رائع', 'thanks', 'thank you', 'awesome', 'great'],
    build: isAr => ({
      text: isAr
        ? `العفو! إذا كنت جاهزاً لمناقشة مشروعك أو لديك سؤال إضافي، أنا هنا دائماً.`
        : `You’re very welcome! Reach out anytime when you’re ready to start your project.`,
      actionIds: ['open_whatsapp', 'navigate_contact'],
      followUps: isAr
        ? [{ label: 'تخطيط مشروع', query: 'ساعدني في تخطيط مشروعي الجديد' }]
        : [{ label: 'Scope a Project', query: 'Help me plan my new project' }],
    }),
  },
  {
    id: 'certifications',
    priority: 11,
    keywords: [
      'شهاده',
      'شهادات',
      'اعتماد',
      'اعتمادات',
      'ازهر',
      'جامعه',
      'بكالوريوس',
      'anthropic',
      'codemap',
      'icdl',
      'step',
      'cert',
      'certificate',
      'certification',
      'credential',
      'degree',
      'university',
      'education',
    ],
    build: (isAr, profile) => ({
      text: isAr
        ? `**الخلفية الأكاديمية والاعتمادات الموثّقة (+320 ساعة):**

• **الدرجة العلمية:** ${profile.education.degree.ar} — **${profile.education.university.ar}**.
• **أبرز الشهادات المعتمدة:**
  1. 3 شهادات دولية في الذكاء الاصطناعي من **Anthropic** (Claude Code 101, Claude API, AI Fluency).
  2. زمالة **كود ماب 2026 (CodeMap)** في معمارية البرمجيات (144 ساعة — موثقة برابط رسمي).
  3. برنامج **تطوير الواجهات CODE TECH** (120 ساعة عملية).
  4. برنامج **STEP في بايثون وهياكل البيانات** (30 ساعة).
  5. 4 شهادات متقدمة في JavaScript من **Almdrasa** + شهادة **ICDL**.`
        : `**Academic Background & Verified Credentials (320+ hours):**

• **Degree:** ${profile.education.degree.en} — **${profile.education.university.en}**.
• **Accredited Programs:**
  1. 3 official AI certifications from **Anthropic** (Claude Code 101, Claude API, AI Fluency).
  2. **CodeMap 2026 Software Architecture** Fellowship at TAQAT (144h — officially verifiable).
  3. **CODE TECH Professional Frontend** Program (120h).
  4. **STEP Python & Data Algorithms** (30h).
  5. 4 advanced JavaScript certifications (Almdrasa) + international **ICDL**.`,
      actionIds: ['navigate_certificates'],
      followUps: isAr
        ? [
          { label: 'معمارية EduHub', query: 'كيف تم بناء منصة EduHub Gaza؟' },
          { label: 'تواصل مع هديل', query: 'كيف أتواصل مع هديل؟' },
        ]
        : [
          { label: 'EduHub Architecture', query: 'How was EduHub Gaza engineered?' },
          { label: 'Contact Hadeel', query: 'How can I hire Hadeel?' },
        ],
    }),
  },
  {
    id: 'eduhub',
    priority: 10,
    keywords: ['eduhub', 'اديوهب', 'اديهوب', 'غزه', 'حجز', 'مقاعد', 'طاقه', 'شمسي', 'gazaeduhub'],
    build: isAr => ({
      text: isAr
        ? `**منصة EduHub Gaza** — نظام إدارة مساحة عمل وتدريب تقني ([gazaeduhub.com](https://gazaeduhub.com)):

• **المعمارية:** \`Next.js 16\` + \`React 19\` مع بروكسي عكسي آمن وخادم \`Laravel 11 REST API\` و\`PostgreSQL\`.
• **منع تضارب الحجوزات:** قفل تشاؤمي (\`lockForUpdate\`) لضمان عدم حجز المقعد مرتين.
• **حماية الطاقة الشمسية:** تدقيق قدرة شواحن اللابتوب (<65W) وإرسال الإشعارات عبر **Brevo API**.`
        : `**EduHub Gaza** — live co-working & training management system ([gazaeduhub.com](https://gazaeduhub.com)):

• **Architecture:** \`Next.js 16\` + \`React 19\`, resilient reverse proxy, \`Laravel 11 REST API\`, and \`PostgreSQL\`.
• **Concurrency Safety:** Pessimistic locking (\`lockForUpdate\`) eliminates double-booked seats.
• **Solar Protection:** Automated charger wattage screening (<65W) plus **Brevo API** alerts.`,
      actionIds: ['open_eduhub', 'navigate_projects'],
      followUps: isAr
        ? [
          { label: 'Coach Space', query: 'أخبرني عن مشروع Coach Space' },
          { label: 'تخطيط نظام مشابه', query: 'أريد تخطيط مشروع جديد' },
        ]
        : [
          { label: 'Coach Space', query: 'Tell me about Coach Space' },
          { label: 'Build Something Similar', query: 'Help me plan a new project' },
        ],
    }),
  },
  {
    id: 'coachspace',
    priority: 10,
    keywords: ['coach', 'كوتش', 'lms', 'تعليم', 'دورات', 'كورسات', 'pdf'],
    build: isAr => ({
      text: isAr
        ? `**منصة Coach Space** — منصة تعليمية متعددة الأدوار ([coachspace-five.vercel.app](https://coachspace-five.vercel.app)):

• **3 بوابات:** للطلاب، المدربين، والإدارة.
• **أبرز المزايا:** مسارات تعلم (\`My Path\`)، سلة مشتريات، توليد شهادات \`PDF\` فورياً، ولوحة CMS مدعومة بالذكاء الاصطناعي.
• **التقنيات:** \`Next.js 15\`, \`React 19\`, \`Redux Toolkit\`, \`Firebase Admin\`, \`Cloudinary\`, \`next-intl\`, \`Zod\`.`
        : `**Coach Space** — multi-role LMS & EdTech platform ([coachspace-five.vercel.app](https://coachspace-five.vercel.app)):

• **3 Role Portals:** Students, Instructors, and Administrators.
• **Highlights:** Learning paths (\`My Path\`), cart & checkout, instant client-side \`PDF\` certificates, and AI-assisted CMS.
• **Stack:** \`Next.js 15\`, \`React 19\`, \`Redux Toolkit\`, \`Firebase Admin\`, \`Cloudinary\`, \`next-intl\`, \`Zod\`.`,
      actionIds: ['open_coachspace', 'navigate_projects'],
      followUps: isAr
        ? [
          { label: 'تطبيق TO-Do', query: 'أخبرني عن تطبيق TO-Do' },
          { label: 'التقنيات المستخدمة', query: 'ما هي التقنيات التي تستخدمها هديل؟' },
        ]
        : [
          { label: 'TO-Do App', query: 'Tell me about the TO-Do app' },
          { label: 'Core Tech Stack', query: 'What technologies does Hadeel use?' },
        ],
    }),
  },
  {
    id: 'todo',
    priority: 10,
    keywords: ['todo', 'to do', 'مهام', 'قائمه', 'انتاجيه', 'localstorage', 'task'],
    build: isAr => ({
      text: isAr
        ? `**تطبيق TO-Do Task Manager** — مدير مهام سريع وخفيف ([to-do-rho-rouge.vercel.app](https://to-do-rho-rouge.vercel.app)):

• مبني بدون اعتماديات ثقيلة باستخدام \`JavaScript ES6+\`, \`Tailwind CSS v4\`, و\`HTML5/CSS3\`.
• عدّادات لحظية (الإجمالي، المكتملة، المتبقية)، حفظ محلي عبر \`LocalStorage\`، ووضع ليلي/نهاري.`
        : `**TO-Do Task Manager** — lightweight task manager ([to-do-rho-rouge.vercel.app](https://to-do-rho-rouge.vercel.app)):

• Zero bloat: \`JavaScript ES6+\`, \`Tailwind CSS v4\`, and \`HTML5/CSS3\`.
• Real-time counters, persistent \`LocalStorage\`, and dark/light theme toggle.`,
      actionIds: ['open_todo', 'open_github'],
      followUps: isAr
        ? [{ label: 'بقية المشاريع', query: 'أخبرني عن جميع المشاريع' }]
        : [{ label: 'All Projects', query: 'Tell me about all three live projects' }],
    }),
  },
  {
    id: 'services',
    priority: 9,
    keywords: ['خدمه', 'خدمات', 'ماذا تقدم', 'تقدمين', 'تعملين', 'service', 'services', 'offer'],
    build: isAr => ({
      text: isAr
        ? `**الخدمات التي تقدمها م. هديل بارود:**

• **تطوير واجهات الويب (Frontend):** بناء واجهات سريعة، متجاوبة، ودقيقة التفاصيل (\`React 19\`, \`Next.js 16\`, \`Tailwind CSS\`).
• **أنظمة وتطبيقات الويب (Web Systems):** تطبيقات متكاملة، ربط APIs وقواعد بيانات، ودعم أصيل للعربية RTL والإنجليزية LTR.
• **تحسين الأداء والـ SEO:** رفع سرعة التحميل، مؤشرات Core Web Vitals، وإمكانية الوصول WCAG.`
        : `**Services Offered by Eng. Hadeel:**

• **Front-End Development:** Fast, responsive, pixel-perfect UIs (\`React 19\`, \`Next.js 16\`, \`Tailwind CSS\`).
• **Web Systems & Applications:** Full-stack builds, API & database integration, and native RTL/LTR bilingual support.
• **Performance & SEO:** Load speed tuning, Core Web Vitals, semantic SEO, and WCAG accessibility.`,
      actionIds: ['navigate_services', 'navigate_process', 'navigate_contact'],
      followUps: isAr
        ? [
          { label: 'كيف يبدأ العمل؟', query: 'ما هي آلية وخطوات العمل؟' },
          { label: 'تخطيط مشروع', query: 'أريد تخطيط مشروع جديد' },
        ]
        : [
          { label: 'How We Start', query: 'How does the work process start?' },
          { label: 'Scope a Project', query: 'Help me plan my new project' },
        ],
    }),
  },
  {
    id: 'process',
    priority: 9,
    keywords: [
      'اليه العمل',
      'كيف يبدا',
      'خطوات',
      'مراحل',
      'طريقه العمل',
      'process',
      'workflow',
      'steps',
      'how does it work',
    ],
    build: isAr => ({
      text: isAr
        ? `**آلية العمل في 4 خطوات واضحة:**

• **01 الاستشارة واللقاء الأول:** مناقشة فكرة المشروع وأهدافه ومتطلباته الأساسية.
• **02 التحليل والتخطيط التقني:** اختيار التقنيات المناسبة وتحديد النطاق والجدول الزمني.
• **03 التطوير والبرمجة:** بناء الواجهات والأنظمة مع مشاركة التقدم دورياً عبر رابط تجريبي.
• **04 الاختبار والإطلاق:** فحص الأداء والتوافقية، الإطلاق الرسمي، والمتابعة والدعم.`
        : `**How We Work in 4 Structured Steps:**

• **01 Discovery & Kickoff:** Aligning on your idea, goals, and core requirements.
• **02 Technical Planning:** Selecting the ideal stack, scope, and timeline.
• **03 Design & Engineering:** Building with regular live preview updates.
• **04 Testing & Launch:** Cross-device QA, smooth launch, and post-launch support.`,
      actionIds: ['navigate_process', 'navigate_contact'],
      followUps: isAr
        ? [{ label: 'تواصل الآن', query: 'كيف أتواصل مع هديل؟' }]
        : [{ label: 'Get in Touch', query: 'How can I contact Hadeel?' }],
    }),
  },
  {
    id: 'projects',
    priority: 8,
    keywords: ['مشاريع', 'اعمال', 'بورتفوليو', 'جميع', 'ثلاثه', 'projects', 'portfolio', 'work'],
    build: isAr => ({
      text: isAr
        ? `**المشاريع الرئيسية المنفّذة والمنشورة حياً:**

1. **Coach Space** — منصة LMS متعددة الأدوار بـ \`Next.js 15\` و\`Firebase Admin\`.
2. **EduHub Gaza** — نظام حجوزات ومساحة عمل بـ \`Next.js 16\`, \`Laravel 11\`, و\`PostgreSQL\`.
3. **TO-Do Task Manager** — تطبيق مهام فائق الخفة بـ \`ES6+\` و\`Tailwind CSS v4\`.`
        : `**Featured Live Production Systems:**

1. **Coach Space** — Multi-role LMS (\`Next.js 15\` & \`Firebase Admin\`).
2. **EduHub Gaza** — Co-working & booking engine (\`Next.js 16\`, \`Laravel 11\`, \`PostgreSQL\`).
3. **TO-Do Task Manager** — Zero-bloat task manager (\`ES6+\` & \`Tailwind CSS v4\`).`,
      actionIds: ['navigate_projects', 'open_eduhub', 'open_coachspace'],
      followUps: isAr
        ? [
          { label: 'تفاصيل EduHub', query: 'معمارية EduHub Gaza' },
          { label: 'تفاصيل Coach Space', query: 'معمارية Coach Space' },
        ]
        : [
          { label: 'EduHub Details', query: 'EduHub Gaza architecture' },
          { label: 'Coach Space Details', query: 'Coach Space architecture' },
        ],
    }),
  },
  {
    id: 'ai',
    priority: 8,
    keywords: ['ذكاء', 'اصطناعي', 'ai', 'prompt', 'agent', 'وكيل', 'claude', 'llm', 'groq'],
    build: isAr => ({
      text: isAr
        ? `**خبرات هديل في الذكاء الاصطناعي والوكلاء (AI & Agentic Engineering):**

• حاصلة على **3 شهادات دولية من Anthropic** (Claude Code 101, Claude API, AI Fluency).
• بناء وكلاء أذكياء يستدعون أدوات برمجية مهيّكلة (**Tool Calling**) مع تحقق صارم عبر \`Zod\`.
• دمج نماذج المحادثة داخل واجهات React 19 — مثل هذا المساعد نفسه المربوط بـ \`/api/chat\`!`
        : `**AI & Agentic Engineering Expertise:**

• Holds **3 official Anthropic certifications** (Claude Code 101, Claude API, AI Fluency).
• Designs structured tool-calling agents validated strictly with \`Zod\` schemas.
• Integrates streaming & structured LLMs into React 19 — just like this portfolio agent backed by \`/api/chat\`!`,
      actionIds: ['navigate_skills', 'navigate_certificates'],
      followUps: isAr
        ? [{ label: 'التقنيات الأساسية', query: 'ما هي التقنيات التي تستخدمها هديل؟' }]
        : [{ label: 'Tech Stack', query: 'What technologies does Hadeel use?' }],
    }),
  },
  {
    id: 'stack',
    priority: 7,
    keywords: [
      'react',
      'next',
      'frontend',
      'backend',
      'laravel',
      'supabase',
      'postgres',
      'typescript',
      'tailwind',
      'redux',
      'node',
      'git',
      'واجهات',
      'باك',
      'بيانات',
      'مهارات',
      'تقنيات',
      'ادوات',
      'stack',
      'skills',
      'tech',
      'technologies',
    ],
    build: isAr => ({
      text: isAr
        ? `**التقنيات الأساسية التي تستخدمها م. هديل:**

• **الواجهات:** \`React 19\`, \`Next.js 16\`, \`TypeScript\`, \`JavaScript\`, \`Tailwind CSS\`, \`Redux Toolkit\`.
• **الخادم والبيانات:** \`Node.js\`, \`Laravel 11 REST API\`, \`PostgreSQL\`, \`Supabase\`.
• **أدوات العمل:** \`Git\`, \`GitHub\`, \`Zod\`, \`Vitest\`, ودعم كامل لـ RTL / LTR.`
        : `**Core Engineering Stack:**

• **Frontend:** \`React 19\`, \`Next.js 16\`, \`TypeScript\`, \`JavaScript\`, \`Tailwind CSS\`, \`Redux Toolkit\`.
• **Backend & Data:** \`Node.js\`, \`Laravel 11 REST API\`, \`PostgreSQL\`, \`Supabase\`.
• **Tooling:** \`Git\`, \`GitHub\`, \`Zod\`, \`Vitest\`, and native RTL/LTR engineering.`,
      actionIds: ['navigate_tech_stack', 'navigate_skills'],
      followUps: isAr
        ? [{ label: 'استعراض الخدمات', query: 'ماذا تقدم هديل؟' }]
        : [{ label: 'View Services', query: 'What services does Hadeel offer?' }],
    }),
  },
  {
    id: 'why_me',
    priority: 7,
    keywords: [
      'من هي',
      'من انا',
      'عن هديل',
      'لماذا العمل',
      'لماذا اختار',
      'لماذا',
      'سيره',
      'تعريف',
      'خبره',
      'who is',
      'why work',
      'why hire',
      'why me',
      'about',
      'bio',
      'cv',
      'resume',
      'why',
    ],
    build: (isAr, profile) => ({
      text: isAr
        ? `**${profile.name.ar}** — ${profile.title.ar}.

${profile.subtitle.ar}

• **التعليم:** ${profile.education.degree.ar}، ${profile.education.university.ar}.
• **لماذا العمل معها؟** أداء سريع وتجاوب كامل، كود نظيف قابل للتوسع، ودقة \`pixel-perfect\` في كل تفصيلة.`
        : `**${profile.name.en}** — ${profile.title.en}.

${profile.subtitle.en}

• **Education:** ${profile.education.degree.en}, ${profile.education.university.en}.
• **Why work with her?** Fast responsive builds, clean scalable code, and \`pixel-perfect\` execution.`,
      actionIds: ['navigate_why_me', 'navigate_projects'],
      followUps: isAr
        ? [{ label: 'الخدمات المتاحة', query: 'ماذا تقدم هديل؟' }]
        : [{ label: 'Services', query: 'What services does Hadeel offer?' }],
    }),
  },
  {
    id: 'contact',
    priority: 9,
    keywords: [
      'تواصل',
      'واتس',
      'ايميل',
      'بريد',
      'رقم',
      'توظيف',
      'متاحه',
      'عمل حر',
      'فريلانس',
      'سعر',
      'تكلفه',
      'contact',
      'hire',
      'email',
      'phone',
      'whatsapp',
      'freelance',
      'available',
      'price',
      'cost',
      'rate',
    ],
    build: (isAr, profile) => ({
      text: isAr
        ? `**م. هديل متاحة للمشاريع الحرة والعمل عن بُعد:**

• **واتساب / هاتف:** \`${profile.contact.phone}\`
• **البريد:** \`${profile.contact.email}\`
• **لينكد إن:** [LinkedIn](${profile.contact.linkedin})
• **جيت هاب:** [GitHub](${profile.contact.github})

التسعير والمدة الزمنية يتحددان بعد فهم نطاق المشروع.`
        : `**Eng. Hadeel is available for freelance builds and remote roles:**

• **WhatsApp / Phone:** \`${profile.contact.phone}\`
• **Email:** \`${profile.contact.email}\`
• **LinkedIn:** [LinkedIn](${profile.contact.linkedin})
• **GitHub:** [GitHub](${profile.contact.github})

Scope, pricing, and timeline are tailored to each project.`,
      actionIds: ['open_whatsapp', 'navigate_contact', 'open_linkedin'],
      followUps: isAr
        ? [{ label: 'آلية العمل', query: 'كيف يبدأ العمل؟' }]
        : [{ label: 'Work Process', query: 'How does the work process start?' }],
    }),
  },
  {
    id: 'planning',
    priority: 8,
    keywords: [
      'مشروع',
      'تخطيط',
      'خطه',
      'مده',
      'فكره',
      'معماريه',
      'plan',
      'scope',
      'timeline',
      'architect',
      'build',
    ],
    build: isAr => ({
      text: isAr
        ? `**تخطيط أولي لمشروعك القادم:**

• **الواجهة:** \`Next.js 16\` + \`React 19\` + \`Tailwind CSS\` (ثنائي اللغة RTL/LTR).
• **الخادم والبيانات:** \`Laravel 11 REST API\` أو خدمات سحابية مع \`PostgreSQL\`.
• **الذكاء الاصطناعي (اختياري):** وكلاء ذكاء اصطناعي وأتمتة مهام.
• **المدة التقديرية:** من **2 إلى 4 أسابيع** للنموذج الإنتاجي الأول حسب النطاق.`
        : `**Quick Architecture Blueprint for Your Project:**

• **Frontend:** \`Next.js 16\` + \`React 19\` + \`Tailwind CSS\` (bilingual RTL/LTR).
• **Backend & DB:** \`Laravel 11 REST API\` or cloud services backed by \`PostgreSQL\`.
• **AI Layer (optional):** Structured tool-calling workflows.
• **Estimated Timeline:** **2 to 4 weeks** for an initial production release depending on scope.`,
      actionIds: ['open_scoper', 'navigate_contact', 'open_whatsapp'],
      followUps: isAr
        ? [{ label: 'الخدمات المتاحة', query: 'ماذا تقدم هديل؟' }]
        : [{ label: 'View Services', query: 'What services does Hadeel offer?' }],
    }),
  },
];

export const generateAIResponse = (
  userQuery: string,
  isAr: boolean,
  profile: ProfileData
): BotResponseResult => {
  const q = normalizeQuery(userQuery);

  let best: ScoredIntent | null = null;
  let bestScore = 0;

  for (const intent of INTENTS) {
    const kwScore = scoreKeywords(q, intent.keywords);
    if (kwScore > 0) {
      const total = kwScore * 10 + intent.priority;
      if (total > bestScore) {
        bestScore = total;
        best = intent;
      }
    }
  }

  if (best) {
    const trace = INTENT_TRACES[best.id];
    return {
      ...best.build(isAr, profile),
      traceSteps: trace ? (isAr ? trace.ar : trace.en) : [],
    };
  }

  return {
    text: isAr
      ? `سؤال رائع! لم أجد إجابة دقيقة داخل قاعدة بيانات ملف **م. هديل بارود** لهذا الاستفسار.

يمكنك استعراض المشاريع والخدمات أدناه أو مراسلة هديل مباشرة عبر واتساب لتفاصيل مخصصة.`
      : `Great question! I don’t have a specific verified entry for that in **Eng. Hadeel Baroud’s** portfolio database.

Explore her live work below or message her directly on WhatsApp for tailored answers.`,
    actionIds: ['navigate_projects', 'open_scoper', 'open_whatsapp'],
    followUps: getQuickQuestions(isAr).slice(0, 3),
    traceSteps: isAr
      ? ['البحث في قاعدة بيانات البورتفوليو', 'اقتراح بدائل وتخطيط تفاعلي']
      : ['Searched verified portfolio knowledge base', 'Surfaced helpful actions & scoper'],
  };
};
