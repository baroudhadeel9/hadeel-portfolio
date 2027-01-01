import type { BotFollowUp } from '@/lib/botActions';
import type { ScoredIntent } from '../botNormalizer';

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

export const GENERAL_INTENTS: ScoredIntent[] = [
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
      actionIds: ['navigate_contact', 'open_linkedin'],
      followUps: isAr
        ? [{ label: 'تخطيط مشروع', query: 'ساعدني في تخطيط مشروعي الجديد' }]
        : [{ label: 'Scope a Project', query: 'Help me plan my new project' }],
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

• **البريد:** \`${profile.contact.email}\`
• **لينكد إن:** [LinkedIn](${profile.contact.linkedin})
• **جيت هاب:** [GitHub](${profile.contact.github})

التسعير والمدة الزمنية يتحددان بعد فهم نطاق المشروع.`
        : `**Eng. Hadeel is available for freelance builds and remote roles:**

• **Email:** \`${profile.contact.email}\`
• **LinkedIn:** [LinkedIn](${profile.contact.linkedin})
• **GitHub:** [GitHub](${profile.contact.github})

Scope, pricing, and timeline are tailored to each project.`,
      actionIds: ['navigate_contact', 'open_linkedin', 'open_github'],
      followUps: isAr
        ? [{ label: 'آلية العمل', query: 'كيف يبدأ العمل؟' }]
        : [{ label: 'Work Process', query: 'How does the work process start?' }],
    }),
  },
];
