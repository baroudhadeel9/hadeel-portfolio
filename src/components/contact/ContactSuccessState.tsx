'use client';

import React from 'react';
import { CheckCircle } from 'lucide-react';
import { WhatsAppIcon } from '@/components/common/SocialIcons';
import type { Dictionary } from '@/lib/schemas';

interface ContactSuccessStateProps {
  isAr: boolean;
  dict: Dictionary;
  email: string;
  cleanPhone: string;
  sentVia: 'api' | 'whatsapp' | 'email' | null;
  onReset: () => void;
}

export const ContactSuccessState: React.FC<ContactSuccessStateProps> = ({
  isAr,
  dict,
  email,
  cleanPhone,
  sentVia,
  onReset,
}) => (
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
            ? `تم إرسال بيانات مشروعك تلقائياً إلى البريد الإلكتروني للمهندسة هديل (${email}). ستقوم بمراجعة طلبك والرد عليك في أقرب وقت.`
            : `Your inquiry has been delivered directly to Eng. Hadeel’s inbox (${email}). She will get back to you shortly.`
          : sentVia === 'whatsapp'
            ? isAr
              ? 'تم فتح محادثة واتساب المباشرة مع المهندسة هديل وبها كافة تفاصيل مشروعك. اضغط "إرسال" داخل واتساب لتصلها الرسالة فوراً على هاتفها.'
              : 'WhatsApp has been opened with your inquiry pre-filled. Press "Send" to reach Eng. Hadeel instantly.'
            : isAr
              ? `تم فتح بريد Gmail في نافذة جديدة بمسودة مكتملة وموجهة إلى ${email}. اضغط "إرسال" ليصلها إشعار بريدي مباشر.`
              : `Gmail composer has opened with your inquiry pre-filled. Press "Send" to deliver directly to ${email}.`}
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
        onClick={onReset}
        className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-border-strong text-xs font-bold text-ink hover:bg-surface-subtle transition-colors cursor-pointer shadow-2xs font-sans"
      >
        <span>{dict.contact.sendAnother}</span>
      </button>
    </div>
  </div>
);
