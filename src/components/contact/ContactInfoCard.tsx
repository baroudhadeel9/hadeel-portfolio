'use client';

import React from 'react';
import Image from 'next/image';
import { Phone, Mail, Copy, CheckCircle, MapPin } from 'lucide-react';
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from '@/components/common/SocialIcons';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { getWhatsAppUrl, normalizeWhatsAppPhone } from '@/lib/site';
import type { ProfileData, Dictionary } from '@/types';

interface ContactInfoCardProps {
  profile: ProfileData;
  dict: Dictionary;
  isAr: boolean;
}

export const ContactInfoCard: React.FC<ContactInfoCardProps> = ({ profile, dict, isAr }) => {
  const { isCopied, copy } = useCopyToClipboard();
  const copiedEmail = isCopied('email');
  const cleanPhone = normalizeWhatsAppPhone(profile.contact.phoneIntl);
  const whatsappUrl = getWhatsAppUrl(profile.contact.phoneIntl);

  return (
    <div className="w-full h-full p-6 sm:p-8 rounded-[1.75rem] border border-border-hairline bg-surface shadow-[0_14px_38px_-22px_rgba(35,24,41,0.14)] flex flex-col justify-between gap-6">
      <div className="space-y-6">
        {/* Identity Header featuring real portrait avatar */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-border-hairline">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative w-12 h-12 rounded-2xl overflow-hidden border border-accent-border bg-accent-soft ring-2 ring-canvas shrink-0">
              <Image
                src="/hadeel-profile.jpg"
                alt={isAr ? 'المهندسة هديل بارود' : 'Eng. Hadeel Baroud'}
                fill
                sizes="48px"
                className="object-cover object-[center_30%] scale-[1.28]"
              />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-ink font-display truncate">
                {dict.contact.directContact.title}
              </h3>
              <p className="text-xs text-ink-muted font-sans truncate">
                {isAr ? 'م. هديل عماد بارود' : 'Eng. Hadeel Emad Baroud'}
              </p>
            </div>
          </div>

          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-ink bg-lime-soft px-2.5 py-1 rounded-full border border-lime-border font-sans shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-live shrink-0" aria-hidden="true" />
            <span>{dict.contact.available}</span>
          </span>
        </div>

        <div className="space-y-3.5 font-sans">
          {/* Phone & WhatsApp */}
          <div className="p-4 rounded-2xl bg-canvas border border-border-hairline flex items-center justify-between gap-3 hover:border-accent/35 transition-colors">
            <a
              href={`tel:${profile.contact.phoneIntl || cleanPhone}`}
              className="flex items-center gap-3.5 flex-1 min-w-0 min-h-[44px] cursor-pointer group"
              title={isAr ? 'اضغط للاتصال الهاتفي المباشر' : 'Tap to call directly'}
              aria-label={isAr ? 'اتصال هاتفي مباشر' : 'Direct phone call'}
            >
              <div className="w-10 h-10 rounded-xl bg-surface text-accent border border-border-hairline group-hover:border-accent-border flex items-center justify-center transition-colors shrink-0">
                <Phone className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[11px] text-ink-muted font-medium">
                  {dict.contact.directContact.phone}
                </div>
                <div className="text-xs sm:text-sm font-bold text-ink font-mono mt-0.5">
                  {profile.contact.phone}
                </div>
              </div>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3.5 rounded-xl bg-lime-soft hover:bg-lime/55 border border-lime-border text-ink transition-colors flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
              title="WhatsApp Chat"
              aria-label={isAr ? 'محادثة عبر واتساب' : 'Chat on WhatsApp'}
            >
              <WhatsAppIcon className="w-3.5 h-3.5 text-live" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Email & One-Click Copy */}
          <div className="p-4 rounded-2xl bg-canvas border border-border-hairline flex items-center justify-between gap-3 hover:border-accent/35 transition-colors">
            <a
              href={`mailto:${profile.contact.email}`}
              className="flex items-center gap-3.5 flex-1 min-w-0 min-h-[44px] cursor-pointer group"
              title={isAr ? 'إرسال بريد إلكتروني مباشر' : 'Send direct email'}
              aria-label={isAr ? 'إرسال بريد إلكتروني' : 'Send direct email'}
            >
              <div className="w-10 h-10 rounded-xl bg-surface text-accent border border-border-hairline group-hover:border-accent-border flex items-center justify-center transition-colors shrink-0">
                <Mail className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-ink-muted font-medium">
                  {dict.contact.directContact.email}
                </div>
                <div className="text-xs font-bold text-ink font-mono mt-0.5 truncate">
                  {profile.contact.email}
                </div>
              </div>
            </a>

            <button
              type="button"
              onClick={() => void copy(profile.contact.email, 'email')}
              aria-label={dict.contact.copyEmail}
              className="min-h-[44px] px-3.5 rounded-xl bg-surface hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-ink transition-colors flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
              title={dict.contact.copyEmail}
            >
              {copiedEmail ? (
                <CheckCircle className="w-3.5 h-3.5 text-live" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-ink-secondary" aria-hidden="true" />
              )}
              <span>{copiedEmail ? dict.contact.copied : dict.contact.copy}</span>
            </button>
          </div>

          {/* Remote Availability */}
          <div className="p-4 rounded-2xl bg-canvas border border-border-hairline flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-surface text-accent border border-border-hairline flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-medium text-ink-muted">{dict.contact.remoteWork}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-soft border border-lime-border text-xs font-bold text-ink shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-live shrink-0" aria-hidden="true" />
              <span>{dict.contact.remoteEngagement}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Social Profiles */}
      <div className="pt-4 border-t border-border-hairline flex items-center gap-2.5 font-sans">
        <a
          href={profile.contact.github}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] flex-1 py-2.5 px-3 rounded-xl bg-canvas hover:bg-surface-subtle border border-border-hairline hover:border-border-strong text-xs font-semibold text-ink flex items-center justify-center gap-2 transition-colors shadow-2xs"
        >
          <GithubIcon className="w-4 h-4 text-ink-secondary" />
          <span>GitHub</span>
        </a>
        <a
          href={profile.contact.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] flex-1 py-2.5 px-3 rounded-xl bg-canvas hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-xs font-semibold text-ink flex items-center justify-center gap-2 transition-colors shadow-2xs"
        >
          <LinkedinIcon className="w-4 h-4 text-accent" />
          <span>LinkedIn</span>
        </a>
      </div>
    </div>
  );
};
