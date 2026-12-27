'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  CheckCircle,
  AlertCircle,
  Lock,
  ChevronDown,
} from 'lucide-react';
import { EditorialSectionHeader } from '@/components/common/EditorialSectionHeader';
import { SparkleStar } from '@/components/common/BrandMonogram';
import { WhatsAppIcon } from '@/components/common/SocialIcons';
import { SpotlightCard } from '@/components/common/SpotlightCard';
import { ContactFormSchema, ContactFormData, Dictionary, ProfileData } from '@/lib/schemas';
import { ContactInfoCard } from './ContactInfoCard';

interface ContactSectionProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  profile: ProfileData;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ lang, dict, profile }) => {
  const isAr = lang === 'ar';
  const cleanPhone = (profile.contact.phoneIntl || '970598642728').replace(/[^0-9]/g, '');

  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    projectType: 'web-app',
    message: '',
    botField: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [sentVia, setSentVia] = useState<'api' | 'whatsapp' | 'email' | null>(null);

  const formatMessageText = () => {
    const projectLabels: Record<string, { ar: string; en: string }> = {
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

    const typeLabel =
      projectLabels[formData.projectType]?.[isAr ? 'ar' : 'en'] || formData.projectType;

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
      validation.error.issues.forEach((issue) => {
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
    const win = window.open(gmailUrl, '_blank');
    if (!win) {
      window.location.href = mailtoUrl;
    }
  };

  const handleDirectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);
    setApiError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(formData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const result = await response.json();

      if (response.ok && result.success) {
        setSubmitSuccess(true);
        setSentVia('api');
      } else {
        if (response.status === 429) {
          setApiError(dict.contact.rateLimitError);
        } else if (result.error) {
          setApiError(
            typeof result.error === 'string' ? result.error : dict.contact.genericError
          );
        } else {
          setSentVia('email');
          setSubmitSuccess(true);
          openGmailFallback();
        }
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

  const handleSendViaWhatsApp = () => {
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitSuccess(true);
    setSentVia('whatsapp');
    const text = encodeURIComponent(formatMessageText());
    window.location.href = `https://wa.me/${cleanPhone}?text=${text}`;
    setIsSubmitting(false);
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-28 relative overflow-hidden bg-canvas text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Editorial Chapter 04 Header */}
        <EditorialSectionHeader
          index="04"
          eyebrow={dict.contact.badge}
          titleLead={isAr ? 'لنبدأ' : "Let's build"}
          titleAccent={isAr ? 'العمل معاً.' : 'together.'}
          subtitle={dict.contact.subtitle}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Direct Channels Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-5 flex"
          >
            <ContactInfoCard profile={profile} dict={dict} isAr={isAr} />
          </motion.div>

          {/* Contact Form Column */}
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
                <div
                  role="status"
                  className="p-7 sm:p-9 rounded-2xl bg-lime-soft border border-lime-border text-center space-y-4"
                >
                  <div className="w-12 h-12 rounded-full bg-lime/60 text-ink flex items-center justify-center mx-auto shadow-2xs">
                    <CheckCircle className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-base sm:text-lg font-bold text-ink font-display">
                      {isAr ? 'تم إرسال رسالتك بنجاح!' : 'Message Sent Successfully!'}
                    </h4>
                    <p className="text-xs sm:text-sm text-ink-secondary font-sans max-w-md mx-auto leading-relaxed">
                      {sentVia === 'api'
                        ? isAr
                          ? `تم إرسال بيانات مشروعك تلقائياً إلى البريد الإلكتروني للمهندسة هديل (${profile.contact.email}). ستقوم بمراجعة طلبك والرد عليك في أقرب وقت.`
                          : `Your inquiry has been delivered directly to Eng. Hadeel’s inbox (${profile.contact.email}). She will get back to you shortly.`
                        : sentVia === 'whatsapp'
                          ? isAr
                            ? 'تم فتح محادثة واتساب المباشرة مع المهندسة هديل وبها كافة تفاصيل مشروعك. اضغط "إرسال" داخل واتساب لتصلها الرسالة فوراً على هاتفها.'
                            : 'WhatsApp has been opened with your inquiry pre-filled. Press "Send" to reach Eng. Hadeel instantly.'
                          : isAr
                            ? `تم فتح بريد Gmail في نافذة جديدة بمسودة مكتملة وموجهة إلى ${profile.contact.email}. اضغط "إرسال" ليصلها إشعار بريدي مباشر.`
                            : `Gmail composer has opened with your inquiry pre-filled. Press "Send" to deliver directly to ${profile.contact.email}.`}
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={`https://wa.me/${cleanPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-bold transition-colors shadow-xs font-sans"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>{dict.contact.fastTrackWhatsApp}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmitSuccess(false);
                        setFormData({
                          name: '',
                          email: '',
                          projectType: 'web-app',
                          message: '',
                        });
                      }}
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-border-strong text-xs font-bold text-ink hover:bg-surface-subtle transition-colors cursor-pointer shadow-2xs font-sans"
                    >
                      <span>{dict.contact.sendAnother}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleDirectSubmit} className="space-y-5 pt-1 font-sans" noValidate>
                  {/* Invisible Honeypot Field */}
                  <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
                    <label htmlFor="botField">Do not fill this field</label>
                    <input
                      type="text"
                      id="botField"
                      name="botField"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.botField || ''}
                      onChange={(e) => setFormData({ ...formData, botField: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    {/* Name Input */}
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-ink-secondary"
                      >
                        {dict.contact.form.nameLabel}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        aria-required="true"
                        aria-invalid={errors.name ? 'true' : 'false'}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={dict.contact.form.namePlaceholder}
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-canvas border border-border-hairline text-ink placeholder:text-ink-muted/70 focus:outline-none focus:bg-surface focus:border-accent focus:ring-2 focus:ring-accent/15 text-xs sm:text-sm transition-colors"
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="text-xs text-danger flex items-center gap-1.5 mt-1 font-medium"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    {/* Email Input */}
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-ink-secondary"
                      >
                        {dict.contact.form.emailLabel}
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        aria-required="true"
                        aria-invalid={errors.email ? 'true' : 'false'}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder={dict.contact.form.emailPlaceholder}
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-canvas border border-border-hairline text-ink placeholder:text-ink-muted/70 focus:outline-none focus:bg-surface focus:border-accent focus:ring-2 focus:ring-accent/15 text-xs sm:text-sm transition-colors"
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="text-xs text-danger flex items-center gap-1.5 mt-1 font-medium"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Custom-styled Accessible Project Type Select */}
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-project-type"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      {dict.contact.form.projectTypeLabel}
                    </label>
                    <div className="relative">
                      <select
                        id="contact-project-type"
                        name="projectType"
                        value={formData.projectType}
                        onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                        className="w-full min-h-[48px] appearance-none ps-4 pe-10 py-3 rounded-xl bg-canvas border border-border-hairline text-ink focus:outline-none focus:bg-surface focus:border-accent focus:ring-2 focus:ring-accent/15 text-xs sm:text-sm transition-colors cursor-pointer"
                      >
                        <option value="web-app">
                          {isAr
                            ? 'تطبيق ويب متكامل (Next.js / Full-Stack)'
                            : 'Full-Stack Web App (Next.js)'}
                        </option>
                        <option value="saas">
                          {isAr
                            ? 'منصة سحابية أو تعليمية (LMS / SaaS)'
                            : 'SaaS / Educational Platform'}
                        </option>
                        <option value="ai-agent">
                          {isAr
                            ? 'تكامل ذكاء اصطناعي وأتمتة (AI & LLMs)'
                            : 'AI Integration & Automation'}
                        </option>
                        <option value="consulting">
                          {isAr
                            ? 'استشارة هندسية أو مراجعة كود'
                            : 'Architecture Consulting / Code Review'}
                        </option>
                      </select>
                      <ChevronDown
                        className="w-4 h-4 text-ink-muted pointer-events-none absolute top-1/2 -translate-y-1/2 end-3.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Message Input */}
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      {dict.contact.form.messageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      aria-required="true"
                      aria-invalid={errors.message ? 'true' : 'false'}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={dict.contact.form.messagePlaceholder}
                      className="w-full px-4 py-3.5 rounded-xl bg-canvas border border-border-hairline text-ink placeholder:text-ink-muted/70 focus:outline-none focus:bg-surface focus:border-accent focus:ring-2 focus:ring-accent/15 text-xs sm:text-sm transition-colors leading-relaxed resize-y"
                    ></textarea>
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="text-xs text-danger flex items-center gap-1.5 mt-1 font-medium"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  {/* API Error Feedback Banner */}
                  {apiError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2 modal-panel-enter"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0 text-danger mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="flex-1 font-sans leading-relaxed">{apiError}</div>
                    </div>
                  )}

                  {/* Balanced Action Buttons Row */}
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="min-h-[48px] w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-ink bg-lime hover:bg-lime-hover transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50 font-sans hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isSubmitting ? dict.contact.delivering : dict.contact.sendToEmail}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendViaWhatsApp}
                      disabled={isSubmitting}
                      className="min-h-[48px] w-full py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm text-ink bg-canvas hover:bg-lime-soft border border-border-hairline hover:border-lime-border transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs disabled:opacity-50 font-sans hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <WhatsAppIcon className="w-4 h-4 text-live" />
                      <span>{dict.contact.directWhatsApp}</span>
                    </button>
                  </div>

                  <p className="text-xs text-ink-muted text-center font-sans pt-1 flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-ink-muted shrink-0" aria-hidden="true" />
                    <span>{dict.contact.secureNote}</span>
                  </p>
                </form>
              )}
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
