'use client';

import React from 'react';
import { Send, AlertCircle, Lock, ChevronDown } from 'lucide-react';
import { WhatsAppIcon } from '@/components/common/SocialIcons';
import type { ContactFormData, Dictionary } from '@/lib/schemas';

interface ContactFormProps {
  isAr: boolean;
  dict: Dictionary;
  formData: ContactFormData;
  errors: Record<string, string>;
  apiError: string | null;
  isSubmitting: boolean;
  onChange: (next: ContactFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  onWhatsApp: () => void;
}

export const ContactForm: React.FC<ContactFormProps> = ({
  isAr,
  dict,
  formData,
  errors,
  apiError,
  isSubmitting,
  onChange,
  onSubmit,
  onWhatsApp,
}) => (
  <form onSubmit={onSubmit} className="space-y-5 pt-1 font-sans" noValidate>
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
        onChange={(e) => onChange({ ...formData, botField: e.target.value })}
      />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
      <div className="space-y-2">
        <label htmlFor="contact-name" className="block text-xs font-semibold text-ink-secondary">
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
          onChange={(e) => onChange({ ...formData, name: e.target.value })}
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

      <div className="space-y-2">
        <label htmlFor="contact-email" className="block text-xs font-semibold text-ink-secondary">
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
          onChange={(e) => onChange({ ...formData, email: e.target.value })}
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
          onChange={(e) => onChange({ ...formData, projectType: e.target.value })}
          className="w-full min-h-[48px] appearance-none ps-4 pe-10 py-3 rounded-xl bg-canvas border border-border-hairline text-ink focus:outline-none focus:bg-surface focus:border-accent focus:ring-2 focus:ring-accent/15 text-xs sm:text-sm transition-colors cursor-pointer"
        >
          <option value="web-app">
            {isAr
              ? 'تطبيق ويب متكامل (Next.js / Full-Stack)'
              : 'Full-Stack Web App (Next.js)'}
          </option>
          <option value="saas">
            {isAr ? 'منصة سحابية أو تعليمية (LMS / SaaS)' : 'SaaS / Educational Platform'}
          </option>
          <option value="ai-agent">
            {isAr ? 'تكامل ذكاء اصطناعي وأتمتة (AI & LLMs)' : 'AI Integration & Automation'}
          </option>
          <option value="consulting">
            {isAr ? 'استشارة هندسية أو مراجعة كود' : 'Architecture Consulting / Code Review'}
          </option>
        </select>
        <ChevronDown
          className="w-4 h-4 text-ink-muted pointer-events-none absolute top-1/2 -translate-y-1/2 end-3.5"
          aria-hidden="true"
        />
      </div>
    </div>

    <div className="space-y-2">
      <label htmlFor="contact-message" className="block text-xs font-semibold text-ink-secondary">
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
        onChange={(e) => onChange({ ...formData, message: e.target.value })}
        placeholder={dict.contact.form.messagePlaceholder}
        className="w-full px-4 py-3.5 rounded-xl bg-canvas border border-border-hairline text-ink placeholder:text-ink-muted/70 focus:outline-none focus:bg-surface focus:border-accent focus:ring-2 focus:ring-accent/15 text-xs sm:text-sm transition-colors leading-relaxed resize-y"
      />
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

    {apiError && (
      <div
        role="alert"
        className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2 modal-panel-enter"
      >
        <AlertCircle className="w-4 h-4 shrink-0 text-danger mt-0.5" aria-hidden="true" />
        <div className="flex-1 font-sans leading-relaxed">{apiError}</div>
      </div>
    )}

    <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
      <button
        type="submit"
        disabled={isSubmitting}
        className="min-h-[48px] w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-ink bg-lime hover:bg-lime-hover transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50 font-sans hover:-translate-y-0.5 active:translate-y-0"
      >
        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{isSubmitting ? dict.contact.delivering : dict.contact.sendToEmail}</span>
      </button>

      <button
        type="button"
        onClick={onWhatsApp}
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
);
