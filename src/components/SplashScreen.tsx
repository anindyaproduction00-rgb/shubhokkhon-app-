import React, { useEffect, useRef, useState } from 'react';
import { BRAND_NAMES, BRAND_TAGLINES } from '../i18n/translations';
import type { Language } from '../types';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface SplashScreenProps {
  lang: Language;
  logoUrl?: string;
  taglineOverride?: string;
  onFinish: () => void;
}

const RIBBON_PILLS: Record<Language, string[]> = {
  bn: ['ভোজ', 'সাজগোজ', 'মেকআপ', 'ফটো ও ভিডিও', 'সব এক ছাতায়'],
  hi: ['दावत', 'सजावट', 'मेकअप', 'फोटो व वीडियो', 'एक ही छत नीचे'],
  en: ['Feast', 'Decor', 'Makeup', 'Photo & Video', 'All Under One Roof'],
};

const SUBTITLE_LINE: Record<Language, string> = {
  bn: 'কলকাতার নিজস্ব বিয়েবাড়ি ও উৎসবের আয়োজন',
  hi: 'कोलकाता का अपना विवाह व उत्सव आयोजन',
  en: "Kolkata's Own Wedding & Festive Planner",
};

const SKIP_HINT: Record<Language, string> = {
  bn: 'এগিয়ে যেতে ট্যাপ করুন',
  hi: 'आगे बढ़ने के लिए टैप करें',
  en: 'Tap to continue',
};

/**
 * Pure CSS + inline SVG 8-beat opening splash overlay (~5.4s total).
 * Individual motion beats stay crisp and fluid (0.5s–0.75s, cubic-bezier(0.22,1,0.36,1)).
 * Plays once per fresh session (parent-controlled via sessionStorage) and can be replayed from Admin.
 * Tap anywhere immediately skips with a crisp 200ms fade-out. Respects prefers-reduced-motion.
 */
export function SplashScreen({
  lang,
  logoUrl,
  taglineOverride,
  onFinish,
}: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);
  const [fastSkip, setFastSkip] = useState(false);
  const finishedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const brandName = BRAND_NAMES[lang];
  const tagline = taglineOverride?.trim() || BRAND_TAGLINES[lang];
  const pills = RIBBON_PILLS[lang];
  const subtitle = SUBTITLE_LINE[lang];
  const skipHint = SKIP_HINT[lang];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const exitDelay = reducedMotion ? 1200 : 4900;
    const finishDelay = reducedMotion ? 1500 : 5400;

    const finishOnce = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish();
    };

    const exitTimer = window.setTimeout(() => setExiting(true), exitDelay);
    const doneTimer = window.setTimeout(finishOnce, finishDelay);
    timersRef.current = [exitTimer, doneTimer];

    return () => {
      document.body.style.overflow = prevOverflow;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [onFinish]);

  const handleSkip = () => {
    if (finishedRef.current || exiting) return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setFastSkip(true);
    setExiting(true);
    const skipTimer = window.setTimeout(() => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish();
    }, 200);
    timersRef.current.push(skipTimer);
  };

  return (
    <div
      role="dialog"
      aria-label={brandName}
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 sm:p-6 cursor-pointer select-none overflow-hidden transition-all ${
        fastSkip ? 'duration-200 ease-out' : 'duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
      } ${exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'}`}
      style={{
        backgroundColor: '#FFF9F2',
        backgroundImage:
          'radial-gradient(circle at 50% 46%, #FBF1E4 0%, #FFF9F2 56%, #F6E9D8 100%)',
      }}
    >
      {/* Beat 1: Soft golden radial glow waking gently behind center */}
      <div
        aria-hidden="true"
        className="shk-glow-wake pointer-events-none absolute w-[360px] h-[360px] sm:w-[480px] sm:h-[480px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(200,155,60,0.22) 0%, rgba(251,241,228,0.16) 42%, rgba(255,249,242,0) 72%)',
        }}
      />

      {/* Beat 1: Slender antique-gold inset frame with drawing corner alpana lines */}
      <div
        className="pointer-events-none absolute inset-3.5 sm:inset-7 rounded-2xl border border-[#C89B3C]/30"
        aria-hidden="true"
      >
        {/* Top-left */}
        <svg viewBox="0 0 36 36" className="absolute -top-px -left-px w-8 h-8 sm:w-10 sm:h-10" fill="none">
          <path d="M1 34V10C1 4.5 4.5 1 10 1H34" stroke="#C89B3C" strokeWidth="1.9" className="shk-corner-line" />
          <path d="M7 22V11C7 8.5 8.5 7 11 7H22" stroke="#C89B3C" strokeWidth="0.9" opacity="0.7" className="shk-corner-line" />
          <circle cx="11" cy="11" r="1.5" fill="#C89B3C" className="shk-rim-dots" />
        </svg>
        {/* Top-right */}
        <svg viewBox="0 0 36 36" className="absolute -top-px -right-px w-8 h-8 sm:w-10 sm:h-10" fill="none">
          <path d="M35 34V10C35 4.5 31.5 1 26 1H2" stroke="#C89B3C" strokeWidth="1.9" className="shk-corner-line" />
          <path d="M29 22V11C29 8.5 27.5 7 25 7H14" stroke="#C89B3C" strokeWidth="0.9" opacity="0.7" className="shk-corner-line" />
          <circle cx="25" cy="11" r="1.5" fill="#C89B3C" className="shk-rim-dots" />
        </svg>
        {/* Bottom-left */}
        <svg viewBox="0 0 36 36" className="absolute -bottom-px -left-px w-8 h-8 sm:w-10 sm:h-10" fill="none">
          <path d="M1 2V26C1 31.5 4.5 35 10 35H34" stroke="#C89B3C" strokeWidth="1.9" className="shk-corner-line" />
          <path d="M7 14V25C7 27.5 8.5 29 11 29H22" stroke="#C89B3C" strokeWidth="0.9" opacity="0.7" className="shk-corner-line" />
          <circle cx="11" cy="25" r="1.5" fill="#C89B3C" className="shk-rim-dots" />
        </svg>
        {/* Bottom-right */}
        <svg viewBox="0 0 36 36" className="absolute -bottom-px -right-px w-8 h-8 sm:w-10 sm:h-10" fill="none">
          <path d="M35 2V26C35 31.5 31.5 35 26 35H2" stroke="#C89B3C" strokeWidth="1.9" className="shk-corner-line" />
          <path d="M29 14V25C29 27.5 27.5 29 25 29H14" stroke="#C89B3C" strokeWidth="0.9" opacity="0.7" className="shk-corner-line" />
          <circle cx="25" cy="25" r="1.5" fill="#C89B3C" className="shk-rim-dots" />
        </svg>
      </div>

      {/* Centered Brand Lockup */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-lg w-full px-1">
        {/* Beats 2, 3, 4: Horizontal Row — Royal 'শু' Circular Seal + Large Brand Title */}
        <div className="flex items-center justify-center gap-3 sm:gap-5 w-full max-w-full">
          {/* Seal with sweeping outer gold ring, subtle rim dots, sheen pass, and 4 twinkling sparkles */}
          <div className="relative shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 120 120"
              fill="none"
              className="absolute -inset-2.5 sm:-inset-3 w-[calc(100%+20px)] h-[calc(100%+20px)] sm:w-[calc(100%+24px)] sm:h-[calc(100%+24px)] pointer-events-none"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="54.5"
                stroke="#C89B3C"
                strokeWidth="1.5"
                className="shk-ring-draw"
              />
              {/* Subtle rim dots settling in after sweep */}
              <g className="shk-rim-dots">
                <circle cx="98.5" cy="21.5" r="1.5" fill="#C89B3C" opacity="0.7" />
                <circle cx="98.5" cy="98.5" r="1.5" fill="#C89B3C" opacity="0.7" />
                <circle cx="21.5" cy="98.5" r="1.5" fill="#C89B3C" opacity="0.7" />
                <circle cx="21.5" cy="21.5" r="1.5" fill="#C89B3C" opacity="0.7" />
              </g>
              {/* Beat 3: 4 tiny antique-gold sparkle dots twinkling briefly around the ring */}
              <circle cx="60" cy="5.5" r="2.7" fill="#E5C169" className="shk-sparkle" style={{ animationDelay: '1.15s' }} />
              <circle cx="114.5" cy="60" r="2.7" fill="#E5C169" className="shk-sparkle" style={{ animationDelay: '1.32s' }} />
              <circle cx="60" cy="114.5" r="2.7" fill="#E5C169" className="shk-sparkle" style={{ animationDelay: '1.48s' }} />
              <circle cx="5.5" cy="60" r="2.7" fill="#E5C169" className="shk-sparkle" style={{ animationDelay: '1.62s' }} />
            </svg>

            <div className="shk-logo-bloom relative rounded-full overflow-hidden">
              <div className="sm:hidden">
                <ShubhokkhonLogo
                  size={62}
                  variant="badge"
                  logoUrl={logoUrl}
                  lang={lang}
                  alt={brandName}
                  className="drop-shadow-sm"
                />
              </div>
              <div className="hidden sm:block">
                <ShubhokkhonLogo
                  size={88}
                  variant="badge"
                  logoUrl={logoUrl}
                  lang={lang}
                  alt={brandName}
                  className="drop-shadow-md"
                />
              </div>

              {/* Beat 3: Quick subtle light sheen sweep passing over the seal */}
              <span
                aria-hidden="true"
                className="shk-seal-sheen pointer-events-none absolute -inset-y-4 w-1/2"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,244,210,0) 0%, rgba(255,244,210,0.42) 50%, rgba(255,244,210,0) 100%)',
                }}
              />
            </div>
          </div>

          {/* Beat 4: Large Brand Title with diagonal gold shimmer sweep & unclipped vertical padding */}
          <div className="shk-title-slide py-2 min-w-0">
            <h1
              className={`shk-title-shimmer text-[34px] sm:text-5xl font-bold tracking-wide leading-relaxed py-1.5 px-1 whitespace-nowrap ${
                lang === 'bn'
                  ? 'font-serif-bn'
                  : lang === 'hi'
                  ? 'font-sans-hi'
                  : 'font-display-en'
              }`}
              style={{
                fontFamily: lang === 'en' ? '"Playfair Display", Georgia, serif' : undefined,
              }}
            >
              {brandName}
            </h1>
          </div>
        </div>

        {/* Beat 5: Ornamental Antique-Gold Divider expanding from center */}
        <div
          className="shk-divider-expand mt-2.5 sm:mt-3.5 flex items-center justify-center gap-2 w-44 sm:w-52"
          aria-hidden="true"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C89B3C]" />
          <span className="w-2 h-2 rotate-45 bg-[#C89B3C] shrink-0" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C89B3C]" />
        </div>

        {/* Beat 5: Localized Catchy Tagline rising into view */}
        <p className="shk-tagline-fade mt-3 text-[15px] sm:text-[17.5px] font-semibold text-[#6E5D57] tracking-wide leading-relaxed px-2">
          {tagline}
        </p>

        {/* Beat 6 (2.9s–4.1s): Lively staggered service-promise ribbon (5 localized pills, ~200ms apart) */}
        <div
          aria-label="Services"
          className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-2 max-w-[340px] sm:max-w-lg"
        >
          {pills.map((label, idx) => (
            <span
              key={label}
              className="shk-ribbon-pill inline-flex items-center px-3 py-1 rounded-full bg-[#FBF1E4] border border-[#C89B3C]/65 text-[#8B1E2D] text-[12.5px] sm:text-[13px] font-semibold leading-normal shadow-[0_1px_2px_rgba(139,30,45,0.06)]"
              style={{ animationDelay: `${2900 + idx * 200}ms` }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Beat 7 (4.1s–4.9s): Delicate Kolkata subtitle during calm hero reading hold */}
        <p className="shk-subtitle-fade mt-5 text-[12.5px] sm:text-[13.5px] font-medium text-[#7A655A] tracking-wide leading-relaxed px-3">
          {subtitle}
        </p>
      </div>

      {/* Beat 7: Bottom antique-gold progress hairline + quiet fading tap-to-skip hint */}
      <div className="pointer-events-none absolute bottom-7 sm:bottom-9 inset-x-0 flex flex-col items-center gap-2.5 px-6">
        <p className="shk-hint-fade text-[11.5px] sm:text-[12px] font-medium text-[#7A655A]/90 tracking-wide">
          {skipHint}
        </p>
        <div
          className="w-44 sm:w-56 h-[2px] rounded-full bg-[#C89B3C]/22 overflow-hidden"
          aria-hidden="true"
        >
          <div className="shk-progress-fill w-full h-full bg-gradient-to-r from-[#8B1E2D] via-[#C89B3C] to-[#E5C169] rounded-full" />
        </div>
      </div>
    </div>
  );
}
