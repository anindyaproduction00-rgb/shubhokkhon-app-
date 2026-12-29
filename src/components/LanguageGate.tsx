import React, { useState } from 'react';
import { BRAND_NAMES, getBrandTagline } from '../i18n/translations';
import type { AppSettings, Language } from '../types';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface LanguageGateProps {
  logoUrl?: string;
  settings?: Partial<AppSettings>;
  onSelectLanguage: (lang: Language) => void;
}

const LANG_OPTIONS: { code: Language; native: string; sub: string; desc: string }[] = [
  {
    code: 'bn',
    native: 'বাংলা',
    sub: 'Bengali',
    desc: 'কলকাতার সম্পূর্ণ বিয়েবাড়ি ও উৎসবের গ্যালারি',
  },
  {
    code: 'hi',
    native: 'हिन्दी',
    sub: 'Hindi',
    desc: 'कोलकाता की संपूर्ण बंगाली शादी और उत्सव सेवाएँ',
  },
  {
    code: 'en',
    native: 'English',
    sub: 'English',
    desc: "Kolkata's single-banner wedding & event platform",
  },
];

export function LanguageGate({
  logoUrl,
  settings,
  onSelectLanguage,
}: LanguageGateProps) {
  const [previewLang, setPreviewLang] = useState<Language>('bn');
  const brandName = BRAND_NAMES[previewLang];
  const tagline = getBrandTagline(previewLang, settings);

  return (
    <div className="min-h-dvh bg-[#FFF9F2] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-3xl bg-white border-2 border-[#C89B3C] p-6 sm:p-8 wedding-shadow-lg alpana-border text-center space-y-6 animate-slide-up">
        <div className="flex flex-col items-center">
          {/* Horizontal lockup: Circular Logo side-by-side next to large brand name */}
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <ShubhokkhonLogo
              size={58}
              variant="badge"
              logoUrl={logoUrl || settings?.Logo_URL}
              lang={previewLang}
              alt={brandName}
              className="drop-shadow-sm"
            />
            <h1
              className={`text-3xl sm:text-4xl font-bold text-[#8B1E2D] leading-relaxed py-1 ${
                previewLang === 'bn'
                  ? 'font-serif-bn'
                  : previewLang === 'hi'
                  ? 'font-sans-hi'
                  : 'font-display-en'
              }`}
            >
              {brandName}
            </h1>
          </div>

          {/* Slender antique-gold ornamental divider */}
          <div
            className="mt-2 flex items-center justify-center gap-2 w-24"
            aria-hidden="true"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C89B3C]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#C89B3C] shrink-0" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C89B3C]" />
          </div>

          <p className="mt-2 text-[14px] sm:text-[15px] font-medium text-[#6E5D57] leading-relaxed">
            {tagline}
          </p>

          <p className="mt-3 text-[14.5px] text-[#0D254C] font-medium">
            আপনার পছন্দের ভাষা বেছে নিন / भाषा चुनें / Choose Language
          </p>
        </div>

        <div className="space-y-3">
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onMouseEnter={() => setPreviewLang(opt.code)}
              onFocus={() => setPreviewLang(opt.code)}
              onClick={() => onSelectLanguage(opt.code)}
              className="w-full min-h-[68px] px-5 py-3.5 rounded-2xl bg-[#FFF9F2] hover:bg-[#FBF1E4] border-2 border-[#E5C99E] hover:border-[#8B1E2D] text-left flex items-center justify-between gap-3 active:scale-[0.98] transition-all wedding-shadow"
            >
              <div>
                <p className="text-[22px] font-bold text-[#8B1E2D] leading-tight">
                  {opt.native}
                </p>
                <p className="mt-0.5 text-[13.5px] text-[#6E5D57]">
                  {opt.desc}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#8B1E2D] text-[#FFF9F2] text-[13px] font-bold shrink-0">
                {opt.sub}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
