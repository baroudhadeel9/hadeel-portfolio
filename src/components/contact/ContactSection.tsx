'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';
import { EditorialSectionHeader } from '@/components/common/EditorialSectionHeader';
import { SparkleStar } from '@/components/common/BrandMonogram';
import { SpotlightCard } from '@/components/common/SpotlightCard';
import { ContactFormSchema, ContactFormData, Dictionary, ProfileData } from '@/lib/schemas';
import { ContactInfoCard } from './ContactInfoCard';
import { ContactSuccessState } from './ContactSuccessState';
import { ContactForm } from './ContactForm';

interface ContactSectionProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  profile: ProfileData;
}

const INITIAL_FORM_DATA: ContactFormData = {
  name: '',
  email: '',
  projectType: 'web-app',
  message: '',
  botField: '',
};

const PROJECT_TYPE_LABELS: Record<string, { ar: string; en: string }> = {
  'web-app': {
    ar: 'تطبيق ويب متكامل (Next.js / Full-Stack)',
    en: 'Full-Stack Web App (Next.js)',
  },
  saas: { ar: 'منصة سحابية أو تعليمية (LMS / SaaS)', en: 'SaaS / Educational Platform' },
  'ai-agent': {
    ar: 'تكامل ذكاء اصطناعي وأتمتة (AI & LLMs)',
    en: 'AI Integration & Automation',
  },
  consulting: {
    ar: 'استشارة هندسية أو مراجعة كود',
    en: 'Architecture Consulting / Code Review',
  },
};

export const ContactSection: React.FC<ContactSectionProps> = ({ lang, dict, profile }) => {
  const isAr = lang === 'ar';

  const [formData, setFormData] = useState<ContactFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [sentVia, setSentVia] = useState<'api' | 'email' | null>(null);
  const [prefilledByAgent, setPrefilledByAgent] = useState(false);

  // Listen for AI Agent auto-fill events from AgentProjectScoper
  useEffect(() => {
    const handleAgentPrefill = (event: Event) => {
      const custom = event as CustomEvent<{
        projectType?: ContactFormData['projectType'];
        message?: string;
      }>;
      if (!custom.detail) return;
      setSubmitSuccess(false);
      setApiError(null);
      setErrors({});
      setFormData(prev => ({
        ...prev,
        projectType: custom.detail.projectType || prev.projectType,
        message: custom.detail.message || prev.message,
      }));
      setPrefilledByAgent(true);
    };
    window.addEventListener('hadeel:prefill-contact', handleAgentPrefill);
    return () => window.removeEventListener('hadeel:prefill-contact', handleAgentPrefill);
  }, []);

  const formatMessageText = () => {
    const typeLabel =
      PROJECT_TYPE_LABELS[formData.projectType]?.[isAr ? 'ar' : 'en'] || formData.projectType;

    if (isAr) {
      return `مرحباً م. هديل بارود\nلدي طلب استشارة / مشروع جديد عبر بورتفوليو:\n\n• الاسم: ${formData.name}\n• البريد الإلكتروني: ${formData.email}\n• نوع المشروع: ${typeLabel}\n• تفاصيل الرسالة:\n${formData.message}`;
    }
    return `Hello Eng. Hadeel Baroud\nI would like to inquire about a project via your portfolio:\n\n• Name: ${formData.name}\n• Email: ${formData.email}\n• Project Type: ${typeLabel}\n• Project Details:\n${formData.message}`;
  };

  const validate = () => {
    setErrors({});
    const validation = ContactFormSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach(issue => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0].toString()] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return false;
    }
    return true;
  };

  const openGmailFallback = () => {
    const subject = encodeURIComponent(
      isAr
        ? `مشروع جديد: ${formData.projectType} من ${formData.name}`
        : `New Inquiry: ${formData.projectType} from ${formData.name}`
    );
    const body = encodeURIComponent(formatMessageText());
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${profile.contact.email}&su=${subject}&body=${body}`;
    const mailtoUrl = `mailto:${profile.contact.email}?subject=${subject}&body=${body}`;
    const win = window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    if (!win) {
      window.location.href = mailtoUrl;
    }
  };

  const handleDirectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !validate()) return;

    setIsSubmitting(true);
    setApiError(null);

    // Honeypot: a bot that fills the hidden field gets a silent success and nothing is sent.
    if (formData.botField && formData.botField.trim().length > 0) {
      setIsSubmitting(false);
      setSentVia('api');
      setSubmitSuccess(true);
      return;
    }

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;

    if (!accessKey) {
      setApiError(dict.contact.genericError);
      setIsSubmitting(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      // Web3Forms only accepts browser-side submissions on its free plan,
      // so the form posts straight to their API with the public access key.
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.name,
          email: formData.email,
          project_type: formData.projectType,
          message: formData.message,
          subject: `New Portfolio Inquiry: ${formData.projectType} from ${formData.name}`,
          from_name: `${formData.name} (Hadeel Baroud Portfolio)`,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const result = await response.json();

      if (response.ok && result.success) {
        setSentVia('api');
        setSubmitSuccess(true);
      } else if (response.status === 429) {
        setApiError(dict.contact.rateLimitError);
      } else {
        setApiError(dict.contact.genericError);
      }
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      if (err instanceof DOMException && err.name === 'AbortError') {
        setApiError(dict.contact.timeoutError);
      } else {
        setSentVia('email');
        setSubmitSuccess(true);
        openGmailFallback();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitSuccess(false);
    setPrefilledByAgent(false);
    setFormData(INITIAL_FORM_DATA);
  };

  return (
    <section
      id="contact"
      className="py-16 sm:py-24 relative overflow-hidden bg-canvas text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <EditorialSectionHeader
          index="04"
          eyebrow={dict.contact.badge}
          titleLead={isAr ? 'لنبدأ' : "Let's build"}
          titleAccent={isAr ? 'العمل معاً.' : 'together.'}
          subtitle={dict.contact.subtitle}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-5 flex"
          >
            <ContactInfoCard profile={profile} dict={dict} isAr={isAr} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="lg:col-span-7 flex"
          >
            <SpotlightCard className="w-full h-full p-6 sm:p-8 lg:p-9 rounded-[1.75rem] border border-border-hairline bg-surface shadow-[0_14px_38px_-22px_rgba(35,24,41,0.14)] hover:border-accent/35 transition-colors">
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-border-hairline">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SparkleStar className="w-3.5 h-3.5 shrink-0" />
                    <h3 className="text-base sm:text-lg font-bold text-ink font-display truncate">
                      {dict.contact.quickFormTitle}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-sans text-ink-secondary font-medium px-2.5 py-1 rounded-full bg-canvas border border-border-hairline shrink-0">
                    <Lock className="w-3 h-3 text-live" aria-hidden="true" />
                    <span>{isAr ? 'اتصال آمن' : 'Encrypted'}</span>
                  </span>
                </div>

                {submitSuccess ? (
                  <ContactSuccessState
                    isAr={isAr}
                    dict={dict}
                    email={profile.contact.email}
                    sentVia={sentVia}
                    onReset={handleReset}
                  />
                ) : (
                  <>
                    {prefilledByAgent && (
                      <div
                        role="status"
                        className="p-3 rounded-xl bg-lime-soft border border-lime-border text-ink text-xs flex items-center gap-2 font-medium"
                      >
                        <Sparkles className="w-4 h-4 text-live shrink-0" aria-hidden="true" />
                        <span>
                          {isAr
                            ? 'تمت تعبئة تفاصيل المشروع من الوكيل الذكي — أضف اسمك وبريدك ثم اضغط إرسال.'
                            : 'Pre-filled by the AI Agent — add your name & email, then hit Send.'}
                        </span>
                      </div>
                    )}
                    <ContactForm
                      isAr={isAr}
                      dict={dict}
                      formData={formData}
                      errors={errors}
                      apiError={apiError}
                      isSubmitting={isSubmitting}
                      onChange={setFormData}
                      onSubmit={e => void handleDirectSubmit(e)}
                    />
                  </>
                )}
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
