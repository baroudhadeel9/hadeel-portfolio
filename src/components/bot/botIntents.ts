import type { BotFollowUp } from '@/lib/botActions';
import { matchJobRequirementsAgainstPortfolio } from '@/core/ai/job-matcher';
import type { ScoredIntent } from './botNormalizer';

export const getInitialBotGreeting = (isAr: boolean): string => {
  return isAr
    ? `أهلاً بك! أنا الوكيل الذكي للمهندسة **هديل عماد بارود**.

اسألني عن المشاريع والخدمات والشهادات، الصق **وصف وظيفة** لأقارنه بمهاراتها بصراحة، أو اطلب تخطيط مشروعك القادم!`
    : `Welcome! I’m the intelligent assistant for **Eng. Hadeel Emad Baroud**.

Ask about her projects, services, credentials, paste a **job description** for an honest skills-and-gaps comparison, or scope your next product!`;
};

export const getQuickQuestions = (isAr: boolean): BotFollowUp[] => {
  return isAr
    ? [
        { label: 'شو خدمات هديل؟', query: 'ما هي الخدمات التي تقدمها هديل؟' },
        { label: 'معمارية EduHub', query: 'كيف تم بناء منصة EduHub Gaza؟' },
        { label: 'مطابقة وظيفة', query: 'هل تناسب هديل وظيفة Next.js و TypeScript و Docker؟' },
        { label: 'الشهادات المعتمدة', query: 'ما هي شهادات واعتمادات هديل؟' },
      ]
    : [
        { label: 'Services Offered', query: 'What services does Hadeel offer?' },
        { label: 'EduHub Architecture', query: 'How was EduHub Gaza engineered?' },
        { label: 'Job Fit Check', query: 'Is Hadeel a fit for Next.js, TypeScript, and Docker?' },
        { label: 'Verified Credentials', query: 'What are Hadeel’s certifications?' },
      ];
};

function formatJobFitReply(rawQuery: string, isAr: boolean): string {
  const report = matchJobRequirementsAgainstPortfolio(rawQuery);
  if (report.matched.length === 0 && report.gaps.length === 0) {
    return isAr
      ? `يسعدني تقييم ملاءمة **م. هديل** لأي وظيفة! الصق المهارات المطلوبة (مثل: React، Next.js، TypeScript، Laravel، PostgreSQL، Docker...) وسأعطيك مقارنة دقيقة مع **الفجوات بصراحة**.`
      : `Happy to evaluate **Eng. Hadeel’s** fit for any role! Paste the required skills (e.g., React, Next.js, TypeScript, Laravel, PostgreSQL, Docker...) and I’ll return verified matches plus **honest gaps**.`;
  }

  const matchedLines = report.matched
    .slice(0, 6)
    .map(m => `• **${m.requirement}** — ${m.evidence}`)
    .join('\n');
  const gapLines = report.gaps
    .slice(0, 5)
    .map(g => `• ${g}`)
    .join('\n');

  if (isAr) {
    return `**تحليل ملاءمة الوظيفة (نسبة التوافق: ${report.coveragePercent ?? 0}%):**

${matchedLines ? `**توافق موثّق:**\n${matchedLines}` : '**توافق موثّق:** لا توجد تقنيات مطابقة في النص المرسل.'}

${gapLines ? `**فجوات بصراحة (غير مدرجة حالياً):**\n${gapLines}` : '**الفجوات:** لا توجد فجوات ظاهرة ضمن المتطلبات المكتشفة!'}

${report.supportingProjects.length > 0 ? `**مشاريع داعمة:** ${report.supportingProjects.map(p => p.title).join('، ')}` : ''}`.trim();
  }

  return `**Role Fit Breakdown (Coverage: ${report.coveragePercent ?? 0}%):**

${matchedLines ? `**Verified Matches:**\n${matchedLines}` : '**Verified Matches:** None detected from the pasted text.'}

${gapLines ? `**Honest Gaps (not currently verified):**\n${gapLines}` : '**Honest Gaps:** None detected among matched requirements.'}

${report.supportingProjects.length > 0 ? `**Supporting Projects:** ${report.supportingProjects.map(p => p.title).join(', ')}` : ''}`.trim();
}

export const BOT_INTENTS: ScoredIntent[] = [
  {
    id: 'switch_english',
    priority: 12,
    keywords: [
      'انجليزي',
      'انجلش',
      'حول انجليزي',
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
      'هلو',
      'هاي',
      'كيفك',
      'كيف حالك',
      'شو اخبارك',
      'شو الاخبار',
      'شلونك',
      'ازيك',
      'صباح',
      'مساء',
      'يسعد',
      'marhaba',
      'salam',
      'kifak',
      'hello',
      'hey',
      'hi',
      'good morning',
      'good evening',
    ],
    build: isAr => ({
      text: isAr
        ? `أهلاً وسهلاً بك! نورت موقع **م. هديل بارود**.

شو حابب تستكشف اليوم؟ مشاريعها الحيّة، خدماتها، مطابقة وظيفة، ولا نخطّط لمشروعك؟`
        : `Hello and welcome to **Eng. Hadeel Baroud’s** portfolio!

What would you like to explore — live projects, services, a quick job-fit check, or scoping your idea?`,
      actionIds: ['navigate_projects', 'open_scoper'],
      followUps: getQuickQuestions(isAr).slice(0, 3),
    }),
  },
  {
    id: 'thanks',
    priority: 5,
    keywords: [
      'شكرا',
      'يسلمو',
      'يعطيك العافيه',
      'ممتاز',
      'رائع',
      'حلو',
      'تمام',
      'مشكور',
      'الله يسعدك',
      'thanks',
      'thank you',
      'awesome',
      'great',
      'nice',
      'cool',
      'perfect',
    ],
    build: isAr => ({
      text: isAr
        ? `العفو ويسعدني دائماً أساعدك! متى ما جهزت لمناقشة مشروعك أو عندك أي استفسار، تواصل مع هديل مباشرة.`
        : `You’re very welcome! Reach out anytime when you’re ready to collaborate or have more questions.`,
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
      'دورات',
      'كورس',
      'كورسات',
      'تدريب',
      'ازهر',
      'جامعه',
      'بكالوريوس',
      'دراسه',
      'دارسه',
      'تخرج',
      'anthropic',
      'codemap',
      'taqat',
      'طاقات',
      'almdrasa',
      'مدرسه',
      'icdl',
      'step',
      'cert',
      'certificate',
      'certification',
      'credential',
      'degree',
      'university',
      'education',
      'course',
      'training',
    ],
    build: (isAr, profile) => ({
      text: isAr
        ? `**الخلفية الأكاديمية والاعتمادات الموثّقة (+320 ساعة):**

• **الدرجة العلمية:** ${profile.education.degree.ar} — **${profile.education.university.ar}**.
• **أبرز الشهادات المعتمدة:**
  1. 3 شهادات دولية في الذكاء الاصطناعي من **Anthropic** (Claude Code 101, Claude API, AI Fluency).
  2. زمالة **كود ماب 2026 (CodeMap)** في معمارية البرمجيات — طاقات (144 ساعة — موثّقة برابط رسمي).
  3. برنامج **تطوير الواجهات CODE TECH** (120 ساعة عملية).
  4. برنامج **STEP في بايثون وهياكل البيانات** (30 ساعة).
  5. 4 شهادات متقدمة في JavaScript من **Almdrasa** + شهادة **ICDL** الدولية.`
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
    priority: 11,
    keywords: [
      'eduhub',
      'اديوهب',
      'اديهوب',
      'ايديوهب',
      'غزه',
      'حجز',
      'حجوزات',
      'مقاعد',
      'طاقه',
      'شمسي',
      'شمسيه',
      'شاحن',
      'watt',
      'lockforupdate',
      'gazaeduhub',
      'brevo',
    ],
    build: isAr => ({
      text: isAr
        ? `**منصة EduHub Gaza** — نظام إدارة مساحة عمل وتدريب تقني ([gazaeduhub.com](https://gazaeduhub.com)):

• **المعمارية:** \`Next.js 16\` + \`React 19\` مع بروكسي عكسي آمن وخادم \`Laravel 11 REST API\` و\`PostgreSQL\`.
• **منع تضارب الحجوزات:** قفل تشاؤمي (\`lockForUpdate\`) يمنع حجز المقعد مرتين بنفس اللحظة.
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
    priority: 11,
    keywords: [
      'coach',
      'كوتش',
      'سبيس',
      'lms',
      'تعليم',
      'تعليميه',
      'منصه تعليميه',
      'مدرب',
      'طلاب',
      'jspdf',
      'cloudinary',
      'firebase',
    ],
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
    priority: 11,
    keywords: ['todo', 'to do', 'مهام', 'قائمه', 'تودو', 'انتاجيه', 'localstorage', 'task'],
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
    id: 'job_fit',
    priority: 12,
    keywords: [
      'وظيفه',
      'توظيف',
      'مقابله',
      'تناسب',
      'مناسبه',
      'متطلبات',
      'شركتنا',
      'فريقنا',
      'دوام كامل',
      'مطابقه',
      'وصف وظيفه',
      'مرشح',
      'docker',
      'kubernetes',
      'graphql',
      'vue',
      'angular',
      'flutter',
      'react native',
      'job',
      'role',
      'position',
      'hiring',
      'fit',
      'match',
      'interview',
      'candidate',
      'requirement',
      'qualification',
      'senior',
    ],
    build: (isAr, _profile, rawQuery) => ({
      text: formatJobFitReply(rawQuery, isAr),
      actionIds: ['navigate_skills', 'open_linkedin', 'navigate_contact'],
      followUps: isAr
        ? [
            { label: 'الشهادات المعتمدة', query: 'ما هي شهادات واعتمادات هديل؟' },
            { label: 'تواصل مع هديل', query: 'كيف أتواصل مع هديل؟' },
          ]
        : [
            { label: 'Credentials', query: 'What are Hadeel’s certifications?' },
            { label: 'Contact Hadeel', query: 'How can I contact Hadeel?' },
          ],
    }),
  },
  {
    id: 'pricing',
    priority: 11,
    keywords: [
      'سعر',
      'اسعار',
      'بكم',
      'قديش',
      'كم يكلف',
      'تكلفه',
      'ميزانيه',
      'دفع',
      'باقات',
      'عروض',
      'كم ياخذ',
      'كم الوقت',
      'كم المده',
      'مده',
      'وقت',
      'متي يخلص',
      'how much',
      'price',
      'pricing',
      'cost',
      'budget',
      'quote',
      'rate',
      'how long',
      'timeline',
      'deadline',
    ],
    build: isAr => ({
      text: isAr
        ? `**التسعير والمدة الزمنية:**

• **التسعير:** يعتمد على حجم المشروع والميزات والتكاملات — لا يوجد سعر ثابت مسبق، ويتم تحديد عرض واضح بعد فهم فكرتك.
• **المدة المعتادة:** عادةً **2 إلى 4 أسابيع** للنسخة الإنتاجية الأولى حسب النطاق.
• **أسرع طريقة:** افتح **مخطّط المشروع التفاعلي** بالأسفل لتجهيز ملخصك خلال ثوانٍ أو راسل هديل عبر واتساب.`
        : `**Pricing & Delivery Timeline:**

• **Pricing:** Tailored to scope, integrations, and complexity — no rigid flat price is quoted automatically.
• **Typical Timeline:** **2 to 4 weeks** for an initial production release depending on scope.
• **Fastest Next Step:** Use the **Interactive Project Scoper** below to draft a clear brief or message Hadeel on WhatsApp.`,
      actionIds: ['open_scoper', 'open_whatsapp', 'navigate_contact'],
      followUps: isAr
        ? [{ label: 'كيف يبدأ العمل؟', query: 'ما هي خطوات وآلية العمل؟' }]
        : [{ label: 'Work Process', query: 'How does the work process start?' }],
    }),
  },
  {
    id: 'services',
    priority: 9,
    keywords: [
      'خدمه',
      'خدمات',
      'ماذا تقدم',
      'شو بتقدم',
      'شو بتعمل',
      'ايش بتعمل',
      'بتعمل موقع',
      'بتعملي',
      'بتسوي',
      'بدي موقع',
      'بدي نظام',
      'ابني موقع',
      'متجر',
      'متاجر',
      'تصميم موقع',
      'صفحه هبوط',
      'لوحه تحكم',
      'تقدمين',
      'تعملين',
      'service',
      'services',
      'offer',
      'what can you build',
      'ecommerce',
      'landing page',
      'dashboard',
      'saas',
    ],
    build: isAr => ({
      text: isAr
        ? `**الخدمات التي تقدمها م. هديل بارود:**

• **تطوير واجهات الويب (Frontend):** مواقع وصفحات هبوط سريعة، متجاوبة، ودقيقة التفاصيل (\`React 19\`, \`Next.js 16\`, \`Tailwind CSS\`).
• **أنظمة وتطبيقات الويب (Web Systems):** منصات متكاملة، لوحات تحكم، ربط APIs وقواعد بيانات، ودعم أصيل للعربية RTL والإنجليزية LTR.
• **دمج الذكاء الاصطناعي وتحسين الأداء:** وكلاء محادثة أذكياء، رفع سرعة التحميل Core Web Vitals، الـ SEO وإمكانية الوصول WCAG.`
        : `**Services Offered by Eng. Hadeel:**

• **Front-End Development:** Fast, responsive, pixel-perfect sites & landing pages (\`React 19\`, \`Next.js 16\`, \`Tailwind CSS\`).
• **Web Systems & Dashboards:** Full-stack platforms, API & database integration, and native RTL/LTR bilingual UX.
• **AI Integration & Performance/SEO:** Tool-calling AI agents, Core Web Vitals tuning, semantic SEO, and WCAG accessibility.`,
      actionIds: ['navigate_services', 'open_scoper', 'navigate_contact'],
      followUps: isAr
        ? [
            { label: 'المدة والسعر', query: 'كم مدة وسعر تنفيذ المشروع؟' },
            { label: 'كيف يبدأ العمل؟', query: 'ما هي آلية وخطوات العمل؟' },
          ]
        : [
            { label: 'Pricing & Timeline', query: 'How much and how long does a project take?' },
            { label: 'How We Start', query: 'How does the work process start?' },
          ],
    }),
  },
  {
    id: 'process',
    priority: 9,
    keywords: [
      'اليه العمل',
      'كيف يبدا',
      'كيف نبدا',
      'خطوات',
      'مراحل',
      'طريقه العمل',
      'طريقه الشغل',
      'كيف الشغل',
      'process',
      'workflow',
      'steps',
      'how does it work',
      'kickoff',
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
    priority: 9,
    keywords: [
      'مشاريع',
      'مشاريعك',
      'اعمال',
      'اعمالك',
      'شغلك',
      'شغل',
      'شو عملت',
      'ايش عملت',
      'شو بنيت',
      'ورجيني',
      'فرجيني',
      'مواقعك',
      'برامجك',
      'بورتفوليو',
      'جميع',
      'ثلاثه',
      'projects',
      'portfolio',
      'show me',
      'case studies',
      'live apps',
      'work',
      'built',
    ],
    build: isAr => ({
      text: isAr
        ? `**أبرز المشاريع المنفّذة والمنشورة حياً:**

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
    priority: 9,
    keywords: [
      'ذكاء',
      'اصطناعي',
      'ذكاء اصطناعي',
      'بوت',
      'شات',
      'وكيل',
      'ايجنت',
      'انثروبيك',
      'كلود',
      'جيميني',
      'تضمينات',
      'اتمته',
      'ai',
      'prompt',
      'agent',
      'agentic',
      'claude',
      'gemini',
      'llm',
      'groq',
      'rag',
      'pgvector',
      'chatbot',
      'embedding',
      'automation',
      'tool calling',
    ],
    build: isAr => ({
      text: isAr
        ? `**خبرات هديل في الذكاء الاصطناعي والوكلاء (AI & Agentic Engineering):**

• حاصلة على **3 شهادات دولية من Anthropic** (Claude Code 101, Claude API, AI Fluency).
• بناء وكلاء **RAG + Tool Calling** بـ \`Vercel AI SDK v7\` و\`Gemini\` و\`pgvector\` مع تحقق صارم عبر \`Zod\`.
• دمج نماذج المحادثة المتدفقة داخل واجهات React 19 — مثل صفحة \`/chat\` المربوطة بمحرك \`ToolLoopAgent\`!`
        : `**AI & Agentic Engineering Expertise:**

• Holds **3 official Anthropic certifications** (Claude Code 101, Claude API, AI Fluency).
• Builds **RAG + Tool Calling** agents with \`Vercel AI SDK v7\`, \`Gemini\`, and \`pgvector\` validated strictly via \`Zod\`.
• Integrates streaming AI into React 19 — including the dedicated \`/chat\` workspace powered by \`ToolLoopAgent\`!`,
      actionIds: ['navigate_skills', 'navigate_certificates'],
      followUps: isAr
        ? [{ label: 'التقنيات الأساسية', query: 'ما هي التقنيات التي تستخدمها هديل؟' }]
        : [{ label: 'Tech Stack', query: 'What technologies does Hadeel use?' }],
    }),
  },
  {
    id: 'stack',
    priority: 8,
    keywords: [
      'react',
      'next',
      'nextjs',
      'frontend',
      'backend',
      'fullstack',
      'laravel',
      'php',
      'supabase',
      'postgres',
      'postgresql',
      'sql',
      'typescript',
      'javascript',
      'tailwind',
      'redux',
      'node',
      'python',
      'git',
      'github',
      'zod',
      'html',
      'css',
      'api',
      'rest',
      'لغات البرمجه',
      'بتعرفي رياكت',
      'شو بتستخدمي',
      'واجهات',
      'باك',
      'فرونت',
      'فل ستاك',
      'فول ستاك',
      'بيانات',
      'قواعد بيانات',
      'مهارات',
      'تقنيات',
      'ادوات',
      'لغات',
      'stack',
      'skills',
      'tech',
      'technologies',
      'languages',
      'frameworks',
    ],
    build: isAr => ({
      text: isAr
        ? `**التقنيات الأساسية التي تتقنها م. هديل:**

• **الواجهات:** \`React 19\`, \`Next.js 16\`, \`TypeScript\`, \`JavaScript (ES6+)\`, \`Tailwind CSS\`, \`Redux Toolkit\`.
• **الخادم والبيانات:** \`Node.js\`, \`Laravel 11 REST API\`, \`PostgreSQL\`, \`Supabase\`, \`Python\`.
• **أدوات الجودة والذكاء:** \`Git\`, \`GitHub\`, \`Zod\`, \`Vitest\`, \`AI SDK\`, ودعم أصيل لـ RTL / LTR.`
        : `**Core Engineering Stack:**

• **Frontend:** \`React 19\`, \`Next.js 16\`, \`TypeScript\`, \`JavaScript (ES6+)\`, \`Tailwind CSS\`, \`Redux Toolkit\`.
• **Backend & Data:** \`Node.js\`, \`Laravel 11 REST API\`, \`PostgreSQL\`, \`Supabase\`, \`Python\`.
• **Quality & AI:** \`Git\`, \`GitHub\`, \`Zod\`, \`Vitest\`, \`AI SDK\`, and native RTL/LTR engineering.`,
      actionIds: ['navigate_tech_stack', 'navigate_skills'],
      followUps: isAr
        ? [{ label: 'استعراض الخدمات', query: 'ماذا تقدم هديل؟' }]
        : [{ label: 'View Services', query: 'What services does Hadeel offer?' }],
    }),
  },
  {
    id: 'why_me',
    priority: 8,
    keywords: [
      'من هي',
      'من انت',
      'انت مين',
      'مين انت',
      'مين هديل',
      'شو اسمك',
      'احكيلي عنك',
      'عرفيني',
      'عن هديل',
      'من انا',
      'لماذا العمل',
      'لماذا اختار',
      'ليش اختارك',
      'ليش',
      'لماذا',
      'تخصصك',
      'تخصصها',
      'خبره',
      'خبرتك',
      'خبرتها',
      'سيره',
      'تعريف',
      'who is',
      'who are you',
      'why work',
      'why hire',
      'why me',
      'about',
      'bio',
      'cv',
      'resume',
      'experience',
      'why',
    ],
    build: (isAr, profile) => ({
      text: isAr
        ? `**${profile.name.ar}** — ${profile.title.ar}.

${profile.subtitle.ar}

• **التعليم:** ${profile.education.degree.ar}، ${profile.education.university.ar}.
• **لماذا العمل معها؟** أداء سريع وتجاوب كامل، كود نظيف قابل للتوسع، ودقة \`pixel-perfect\` في كل تفصيلة.
• *(ملاحظة: أنا ممثّلها الرقمي بالذكاء الاصطناعي ولستُ هديل شخصياً.)*`
        : `**${profile.name.en}** — ${profile.title.en}.

${profile.subtitle.en}

• **Education:** ${profile.education.degree.en}, ${profile.education.university.en}.
• **Why work with her?** Fast responsive builds, clean scalable code, and \`pixel-perfect\` execution.
• *(Note: I am her AI digital representative, not Hadeel personally.)*`,
      actionIds: ['navigate_why_me', 'navigate_projects'],
      followUps: isAr
        ? [{ label: 'الخدمات المتاحة', query: 'ماذا تقدم هديل؟' }]
        : [{ label: 'Services', query: 'What services does Hadeel offer?' }],
    }),
  },
  {
    id: 'contact',
    priority: 10,
    keywords: [
      'تواصل',
      'اتواصل',
      'اوصل',
      'اكلمك',
      'ابعتلك',
      'احكي معك',
      'واتس',
      'واتساب',
      'ايميل',
      'بريد',
      'رقم',
      'موبايل',
      'فون',
      'حساباتك',
      'سوشيال',
      'لينكدان',
      'جيتهاب',
      'متاحه',
      'متفرغه',
      'فاضيه',
      'عن بعد',
      'عمل حر',
      'فريلانس',
      'contact',
      'hire',
      'email',
      'phone',
      'whatsapp',
      'linkedin',
      'github',
      'reach',
      'dm',
      'freelance',
      'available',
      'availability',
      'remote',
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
    priority: 9,
    keywords: [
      'مشروع',
      'تخطيط',
      'خطه',
      'فكره',
      'معماريه',
      'ابني',
      'نعمل',
      'نطلق',
      'plan',
      'scope',
      'architect',
      'build',
      'idea',
      'proposal',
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
