import { ProfileData } from '@/lib/schemas';

export interface BotAction {
  label: string;
  action: () => void;
  variant?: 'primary' | 'secondary';
}

export interface BotFollowUp {
  label: string;
  query: string;
}

export interface BotResponseResult {
  text: string;
  actions?: BotAction[];
  followUps?: BotFollowUp[];
}

/**
 * Normalizes Arabic and English queries so spelling variants (أ/إ/آ, ة/ه, ى/ي, diacritics)
 * match reliably without fragile exact string checks.
 */
function normalizeQuery(raw: string): string {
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

function hasAny(q: string, keywords: string[]): boolean {
  return keywords.some((kw) => q.includes(kw));
}

export const getInitialBotGreeting = (isAr: boolean): string => {
  return isAr
    ? `أهلاً بك! أنا المساعد الذكي للمهندسة **هديل بارود** — مهندسة أنظمة حاسوب ومطورة ويب متكاملة.

يمكنني إعطاؤك إجابات دقيقة ومباشرة عن معمارية مشاريعها الحية، مهاراتها، شهاداتها المعتمدة، أو مساعدتك في التخطيط لمشروعك القادم.`
    : `Hello! I’m the AI assistant for **Eng. Hadeel Baroud** — Computer Systems Engineer & Full-Stack Developer.

Ask me anything about her live systems architecture, engineering stack, verified credentials, or scoping your next project.`;
};

export const getQuickQuestions = (isAr: boolean): BotFollowUp[] => {
  return isAr
    ? [
      { label: 'معمارية EduHub Gaza', query: 'كيف تم بناء منصة EduHub Gaza وما هي معماريتها؟' },
      { label: 'مشاريع الويب الثلاثة', query: 'أخبرني عن جميع مشاريع هديل المنفذة' },
      { label: 'الشهادات والاعتمادات', query: 'ما هي شهادات واعتمادات هديل البرمجية؟' },
      { label: 'تخطيط مشروع وتواصل', query: 'أريد تخطيط مشروع جديد أو التوظيف' },
    ]
    : [
      { label: 'EduHub Architecture', query: 'How was EduHub Gaza engineered and architected?' },
      { label: 'All Live Projects', query: 'Tell me about all three live projects' },
      { label: 'Verified Credentials', query: 'What are Hadeel’s verified certifications?' },
      { label: 'Scope a Project', query: 'Help me plan a project or hire Hadeel' },
    ];
};

export const generateAIResponse = (
  userQuery: string,
  isAr: boolean,
  profile: ProfileData,
  closeBotAndScroll: (sectionId: string) => void
): BotResponseResult => {
  const q = normalizeQuery(userQuery);
  const cleanPhone = (profile.contact.phoneIntl || '970598642728').replace(/[^0-9]/g, '');

  const openExternal = (url: string) => () =>
    window.open(url, '_blank', 'noopener,noreferrer');

  // 1. Certifications & Academics (checked BEFORE Coach Space so "شهادة" never misroutes)
  if (
    hasAny(q, [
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
      'credential',
      'degree',
      'university',
      'education',
    ])
  ) {
    return {
      text: isAr
        ? `**الخلفية الأكاديمية والاعتمادات الموثقة (+320 ساعة تدريب):**

• **الدرجة العلمية:** ${profile.education.degree.ar} — **${profile.education.university.ar}**.
• **أبرز الشهادات المعتمدة:**
  1. 3 شهادات دولية في الذكاء الاصطناعي من **Anthropic** (Claude Code 101, Claude API, AI Fluency).
  2. زمالة **كود ماب 2026 (CodeMap)** في معمارية البرمجيات (144 ساعة).
  3. برنامج **تطوير الواجهات CODE TECH** (120 ساعة عملية).
  4. برنامج **STEP في بايثون وهياكل البيانات** (30 ساعة).
  5. 4 شهادات تخصصية متقدمة في JavaScript الحديثة و **ICDL**.`
        : `**Academic Background & Verified Credentials (320+ training hours):**

• **Degree:** ${profile.education.degree.en} — **${profile.education.university.en}**.
• **Accredited Programs:**
  1. 3 official AI certifications from **Anthropic** (Claude Code 101, Claude API, AI Fluency).
  2. **CodeMap 2026 Software Architecture** Fellowship (144 hours).
  3. **CODE TECH Professional Frontend** Program (120 hands-on hours).
  4. **STEP Python & Data Algorithms** (30 hours).
  5. 4 advanced JavaScript certifications plus international **ICDL**.`,
      actions: [
        {
          label: isAr ? 'فتح كتاب الشهادات' : 'Open Certificates Book',
          action: () => closeBotAndScroll('certificates'),
          variant: 'primary',
        },
      ],
      followUps: isAr
        ? [
          { label: 'معمارية EduHub', query: 'كيف تم بناء منصة EduHub Gaza؟' },
          { label: 'التوظيف والتواصل', query: 'كيف أتواصل مع هديل؟' },
        ]
        : [
          { label: 'EduHub Architecture', query: 'How was EduHub Gaza built?' },
          { label: 'Contact Hadeel', query: 'How can I hire Hadeel?' },
        ],
    };
  }

  // 2. EduHub Gaza
  if (hasAny(q, ['eduhub', 'اديوهب', 'اديهوب', 'غزه', 'حجز', 'مقاعد', 'طاقه', 'شمسي'])) {
    return {
      text: isAr
        ? `**منصة EduHub Gaza** — نظام إدارة مساحة عمل وتدريب تقني ([gazaeduhub.com](https://gazaeduhub.com)):

• **المعمارية:** واجهة بـ \`Next.js 16\` و \`React 19\` متصلة بخادم \`Laravel 11 REST API\` وقاعدة بيانات \`PostgreSQL\` مع بروكسي عكسي آمن.
• **منع تضارب الحجوزات:** استخدام القفل التشاؤمي (\`lockForUpdate\`) لحجز المقاعد بشكل متزامن وآمن.
• **حماية الطاقة الشمسية:** التحقق التلقائي من قدرة شواحن اللابتوب وبث الإشعارات عبر **Brevo API**.
• **دعم ثنائي اللغة:** عربي RTL وإنجليزي LTR.`
        : `**EduHub Gaza** — live co-working & training management platform ([gazaeduhub.com](https://gazaeduhub.com)):

• **Architecture:** \`Next.js 16\` + \`React 19\` front-end connected via a resilient reverse proxy to \`Laravel 11 REST API\` and \`PostgreSQL\`.
• **Concurrency Safety:** Pessimistic database locking (\`lockForUpdate\`) prevents double-booked seats under concurrent load.
• **Solar Protection & Alerts:** Automated charger wattage screening plus email/SMS broadcasts via **Brevo API**.`,
      actions: [
        {
          label: isAr ? 'زيارة EduHub الحي' : 'Visit Live EduHub',
          action: openExternal('https://gazaeduhub.com'),
          variant: 'primary',
        },
        {
          label: isAr ? 'قسم المشاريع' : 'View Projects',
          action: () => closeBotAndScroll('projects'),
        },
      ],
      followUps: isAr
        ? [
          { label: 'Coach Space', query: 'أخبرني عن مشروع Coach Space' },
          { label: 'تخطيط نظام مشابه', query: 'أريد تخطيط مشروع جديد' },
        ]
        : [
          { label: 'Coach Space', query: 'Tell me about Coach Space' },
          { label: 'Plan a Similar System', query: 'Help me plan a new project' },
        ],
    };
  }

  // 3. Coach Space
  if (hasAny(q, ['coach', 'كوتش', 'lms', 'تعليم', 'دورات', 'كورسات', 'pdf'])) {
    return {
      text: isAr
        ? `**منصة Coach Space** — منصة تعليمية وتدريبية متعددة الأدوار ([coachspace-five.vercel.app](https://coachspace-five.vercel.app)):

• **ثلاث بوابات متكاملة:** للطلاب، المدربين، والإدارة.
• **أبرز المزايا:** مسارات تعلم (\`My Path\`)، سلة مشتريات ودفع، توليد شهادات إتمام بصيغة \`PDF\` فورياً، ولوحة CMS مدعومة بالذكاء الاصطناعي.
• **التقنيات:** \`Next.js 15\`, \`React 19\`, \`Redux Toolkit\`, \`Firebase Admin\`, \`Cloudinary\`, \`next-intl\`, \`Zod\`.`
        : `**Coach Space** — multi-role LMS & EdTech platform ([coachspace-five.vercel.app](https://coachspace-five.vercel.app)):

• **Role-Based Portals:** Dedicated dashboards for Students, Instructors, and Admins.
• **Engineering Highlights:** Learning paths (\`My Path\`), cart & checkout, instant client-side \`PDF\` certification, and an AI-assisted CMS.
• **Stack:** \`Next.js 15\`, \`React 19\`, \`Redux Toolkit\`, \`Firebase Admin\`, \`Cloudinary\`, \`next-intl\`, \`Zod\`.`,
      actions: [
        {
          label: isAr ? 'زيارة Coach Space' : 'Visit Coach Space',
          action: openExternal('https://coachspace-five.vercel.app'),
          variant: 'primary',
        },
        {
          label: isAr ? 'قسم المشاريع' : 'View Projects',
          action: () => closeBotAndScroll('projects'),
        },
      ],
      followUps: isAr
        ? [
          { label: 'تطبيق المهام TO-Do', query: 'أخبرني عن تطبيق TO-Do' },
          { label: 'مهارات Next.js', query: 'ما هي خبرات هديل في Next.js و React؟' },
        ]
        : [
          { label: 'TO-Do App', query: 'Tell me about the TO-Do app' },
          { label: 'Next.js Expertise', query: 'What is Hadeel’s expertise in Next.js?' },
        ],
    };
  }

  // 4. TO-Do Task Manager
  if (hasAny(q, ['todo', 'to do', 'مهام', 'قائمه', 'انتاجيه', 'localstorage', 'task'])) {
    return {
      text: isAr
        ? `**تطبيق TO-Do Task Manager** — مدير مهام سريع وخفيف ([to-do-rho-rouge.vercel.app](https://to-do-rho-rouge.vercel.app)):

• **بدون اعتماديات ثقيلة:** مبني بـ \`JavaScript ES6+\`, \`Tailwind CSS v4\`, و \`HTML5/CSS3\`.
• **المزايا:** عدّادات إنتاجية لحظية (الإجمالي، المكتملة، المتبقية)، حفظ دائم في \`LocalStorage API\`، وتبديل سلس بين الوضع الليلي والنهاري.`
        : `**TO-Do Task Manager** — lightweight interactive productivity app ([to-do-rho-rouge.vercel.app](https://to-do-rho-rouge.vercel.app)):

• **Zero Bloat:** Engineered with \`JavaScript ES6+\`, \`Tailwind CSS v4\`, and \`HTML5/CSS3\`.
• **Features:** Real-time counters (total, completed, pending), persistent \`LocalStorage API\`, and dark/light theme switching.`,
      actions: [
        {
          label: isAr ? 'تجربة التطبيق الحي' : 'Try Live App',
          action: openExternal('https://to-do-rho-rouge.vercel.app'),
          variant: 'primary',
        },
        {
          label: isAr ? 'كود GitHub' : 'GitHub Repo',
          action: openExternal('https://github.com/baroudhadeel9/TO-Do'),
        },
      ],
    };
  }

  // 5. All Projects Overview
  if (hasAny(q, ['مشاريع', 'اعمال', 'بورتفوليو', 'جميع', 'ثلاثه', 'projects', 'portfolio', 'all'])) {
    return {
      text: isAr
        ? `**المشاريع الرئيسية الثلاثة المنفّذة والمنشورة حياً:**

1. **Coach Space** — منصة LMS متعددة الأدوار بـ \`Next.js 15\` و \`Firebase Admin\`.
2. **EduHub Gaza** — نظام حجوزات ومساحة عمل بـ \`Next.js 16\` و \`Laravel 11\` و \`PostgreSQL\`.
3. **TO-Do Task Manager** — تطبيق مهام فائق الخفة بـ \`ES6+\` و \`Tailwind CSS v4\`.

اضغط على أي مشروع لاستعراض دراسة الحالة الكاملة والمعمارية.`
        : `**Three Featured Live Production Systems:**

1. **Coach Space** — Multi-role LMS built with \`Next.js 15\` & \`Firebase Admin\`.
2. **EduHub Gaza** — Co-working & booking engine with \`Next.js 16\`, \`Laravel 11\`, & \`PostgreSQL\`.
3. **TO-Do Task Manager** — Zero-bloat task manager in \`ES6+\` & \`Tailwind CSS v4\`.`,
      actions: [
        {
          label: isAr ? 'الانتقال لقسم الأعمال' : 'Explore Projects',
          action: () => closeBotAndScroll('projects'),
          variant: 'primary',
        },
      ],
      followUps: isAr
        ? [
          { label: 'تفاصيل EduHub', query: 'معمارية EduHub Gaza' },
          { label: 'تفاصيل Coach Space', query: 'معمارية Coach Space' },
          { label: 'تفاصيل TO-Do', query: 'تطبيق TO-Do' },
        ]
        : [
          { label: 'EduHub Details', query: 'EduHub Gaza architecture' },
          { label: 'Coach Space Details', query: 'Coach Space architecture' },
          { label: 'TO-Do Details', query: 'TO-Do app details' },
        ],
    };
  }

  // 6. AI & Agentic Engineering
  if (hasAny(q, ['ذكاء', 'ai', 'prompt', 'agent', 'وكيل', 'claude', 'llm', 'اصطناعي'])) {
    return {
      text: isAr
        ? `**خبرات هديل في الذكاء الاصطناعي (AI & Agentic Engineering):**

• **اعتماد رسمي من Anthropic:** حاصلة على 3 شهادات (Claude Code 101, Claude API, AI Fluency).
• **بناء الوكلاء (Agents):** استدعاء دوال برمجية مهيكل (**Tool Calling**) مع تحقق صارم عبر \`Zod\`.
• **هندسة المطالبات:** تصميم مخرجات JSON موثوقة وواجهات محادثة وتدفق بيانات مباشر.`
        : `**AI & Agentic Engineering Expertise:**

• **Anthropic-Certified:** Holds 3 official certifications (Claude Code 101, Claude API, AI Fluency).
• **Agentic Tool Use:** Structured function/tool calling validated strictly via \`Zod\` schemas.
• **Prompt Engineering:** Reliable JSON contracts, guardrails, and streaming UI integration.`,
      actions: [
        {
          label: isAr ? 'مصفوفة المهارات' : 'Skills Matrix',
          action: () => closeBotAndScroll('skills'),
          variant: 'primary',
        },
      ],
    };
  }

  // 7. Frontend & Next.js / React / Backend / Skills
  if (
    hasAny(q, [
      'react',
      'next',
      'frontend',
      'backend',
      'laravel',
      'supabase',
      'postgres',
      'typescript',
      'tailwind',
      'واجهات',
      'باك',
      'بيانات',
      'مهارات',
      'تقنيات',
      'stack',
      'skills',
    ])
  ) {
    return {
      text: isAr
        ? `**حزمة التقنيات الأساسية للمهندسة هديل:**

• **الواجهات الأمامية:** \`Next.js 16\`, \`React 19\`, \`TypeScript\`, \`Tailwind CSS 4\`, \`Framer Motion\`, ودعم ثنائي اللغة (RTL / LTR).
• **الخادم وقواعد البيانات:** \`Laravel 11 REST API\`, \`Sanctum\`, \`PostgreSQL\`, \`Firebase Admin\`, و \`Zod\`.
• **الأداء والجودة:** اختبارات \`Vitest\`, أمان الأنواع الصارم، وتحسين إمكانية الوصول (WCAG 2.2 AA).`
        : `**Core Engineering Stack:**

• **Frontend:** \`Next.js 16\`, \`React 19\`, \`TypeScript\`, \`Tailwind CSS 4\`, \`Framer Motion\`, native bilingual RTL/LTR.
• **Backend & Data:** \`Laravel 11 REST API\`, \`Sanctum\`, \`PostgreSQL\`, \`Firebase Admin\`, \`Zod\`.
• **Quality & Testing:** \`Vitest\`, strict type safety, and WCAG 2.2 AA accessibility.`,
      actions: [
        {
          label: isAr ? 'استعراض المهارات' : 'Inspect Skills',
          action: () => closeBotAndScroll('skills'),
          variant: 'primary',
        },
      ],
    };
  }

  // 8. Bio / Profile / About / CV
  if (
    hasAny(q, [
      'من هي',
      'عن هديل',
      'سيره',
      'تعريف',
      'خبره',
      'بروفايل',
      'who is',
      'about',
      'bio',
      'cv',
      'resume',
      'profile',
    ])
  ) {
    return {
      text: isAr
        ? `**${profile.name.ar}** — ${profile.title.ar}.

${profile.subtitle.ar}

• **التعليم:** ${profile.education.degree.ar}، ${profile.education.university.ar}.
• **الموقع:** ${profile.contact.location.ar} (متاحة للعمل عن بُعد دولياً).`
        : `**${profile.name.en}** — ${profile.title.en}.

${profile.subtitle.en}

• **Education:** ${profile.education.degree.en}, ${profile.education.university.en}.
• **Location:** ${profile.contact.location.en} (available for remote engagements worldwide).`,
      actions: [
        {
          label: isAr ? 'تواصل مباشر' : 'Contact Directly',
          action: () => closeBotAndScroll('contact'),
          variant: 'primary',
        },
        {
          label: isAr ? 'استعراض المشاريع' : 'View Projects',
          action: () => closeBotAndScroll('projects'),
        },
      ],
    };
  }

  // 9. Contact, Availability, Pricing & Hiring
  if (
    hasAny(q, [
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
    ])
  ) {
    return {
      text: isAr
        ? `**المهندسة هديل متاحة للمشاريع الحرة والتطوير المتكامل والعمل عن بُعد:**

• **واتساب / هاتف:** \`${profile.contact.phone}\`
• **البريد:** \`${profile.contact.email}\`
• **لينكد إن:** [LinkedIn](${profile.contact.linkedin})
• **جيت هاب:** [GitHub](${profile.contact.github})

التسعير والمدة الزمنية يتحددان حسب نطاق المشروع ومميزاته.`
        : `**Eng. Hadeel is available for freelance builds, full-stack contracts, and remote roles:**

• **WhatsApp / Phone:** \`${profile.contact.phone}\`
• **Email:** \`${profile.contact.email}\`
• **LinkedIn:** [LinkedIn](${profile.contact.linkedin})
• **GitHub:** [GitHub](${profile.contact.github})

Scope, pricing, and timeline are tailored to your project requirements.`,
      actions: [
        {
          label: isAr ? 'محادثة واتساب' : 'WhatsApp Chat',
          action: openExternal(`https://wa.me/${cleanPhone}`),
          variant: 'primary',
        },
        {
          label: isAr ? 'نموذج التواصل' : 'Contact Form',
          action: () => closeBotAndScroll('contact'),
        },
      ],
    };
  }

  // 10. Project Planning / Architecture Consultation
  if (
    hasAny(q, [
      'مشروع',
      'تخطيط',
      'خطه',
      'مده',
      'فكره',
      'معمارية',
      'معماريه',
      'plan',
      'scope',
      'timeline',
      'architect',
      'build',
    ])
  ) {
    return {
      text: isAr
        ? `**تخطيط سريع لمشروعك القادم:**

• **الواجهة الأمامية:** \`Next.js 16\` + \`React 19\` + \`Tailwind CSS\` لتجربة سريعة وثنائية اللغة (RTL / LTR).
• **الخادم والبيانات:** \`Laravel 11 REST API\` أو خدمات سحابية مع \`PostgreSQL\` وحماية صلاحيات دقيقة.
• **الذكاء الاصطناعي (اختياري):** دمج وكلاء ذكاء اصطناعي وأتمتة تدفقات العمل.
• **المدة التقديرية:** من **2 إلى 4 أسابيع** للنموذج الإنتاجي الأول حسب التعقيد.`
        : `**Quick Blueprint for Your Next Project:**

• **Frontend:** \`Next.js 16\` + \`React 19\` + \`Tailwind CSS\` with fast bilingual RTL/LTR UX.
• **Backend & DB:** \`Laravel 11 REST API\` or cloud functions backed by \`PostgreSQL\`.
• **AI Layer (optional):** Structured tool-calling workflows and smart automation.
• **Estimated Delivery:** **2 to 4 weeks** for an initial production release depending on scope.`,
      actions: [
        {
          label: isAr ? 'أرسل تفاصيل مشروعك' : 'Send Project Brief',
          action: () => closeBotAndScroll('contact'),
          variant: 'primary',
        },
        {
          label: isAr ? 'محادثة واتساب' : 'WhatsApp Chat',
          action: openExternal(`https://wa.me/${cleanPhone}`),
        },
      ],
    };
  }

  // Friendly Fallback with Helpful Actions (never a dead end)
  return {
    text: isAr
      ? `سؤال رائع! هذا المساعد يجيب مباشرة من بيانات ملف **م. هديل بارود** الموثقة.

يمكنك استعراض أعمالها أو شهاداتها أو التواصل معها مباشرة لتفاصيل مخصصة حول طلبك.`
      : `Great question! This assistant answers strictly from **Eng. Hadeel Baroud’s** verified portfolio data.

Explore her live work below or reach out directly for tailored details.`,
    actions: [
      {
        label: isAr ? 'استعراض المشاريع' : 'View Projects',
        action: () => closeBotAndScroll('projects'),
        variant: 'primary',
      },
      {
        label: isAr ? 'تواصل واتساب' : 'WhatsApp',
        action: openExternal(`https://wa.me/${cleanPhone}`),
      },
    ],
    followUps: getQuickQuestions(isAr).slice(0, 3),
  };
};
