import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  KOLKATA_AREA_GROUPS,
  isCakeItem,
  isDayMealCode,
} from '../data/demoCatalog';
import { BRAND_NAMES, UI_TEXT, getBrandTagline, pickText } from '../i18n/translations';
import type {
  AppSettings,
  DynamicCatalogState,
  Language,
  OccasionKey,
  ShortlistItem,
} from '../types';
import { toLocalDigits } from '../utils/dateIST';
import { mapDepartmentToCategory, normalizeDriveImageUrl } from '../utils/media';

interface HomeScreenProps {
  lang: Language;
  settings: AppSettings;
  dynamicCatalog: DynamicCatalogState;
  shortlist: ShortlistItem[];
  occasion: OccasionKey;
  onSelectOccasion: (occ: OccasionKey) => void;
  selectedArea: string;
  onSelectArea: (area: string) => void;
  nearestLocation: string;
  onChangeNearestLocation: (loc: string) => void;
  onSelectLanguage: (lang: Language) => void;
  onOpenDepartment: (deptId: string) => void;
  onOpenSelectionSheet: () => void;
  onOpenStaffPortal: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  onInstallApp: () => void;
}

const PRIMARY_OCCASIONS: OccasionKey[] = [
  'বিয়ে',
  'জন্মদিন',
  'অন্নপ্রাশন',
  'শ্রাদ্ধ',
  'গৃহপ্রবেশ',
];

const OCCASION_LABELS: Record<OccasionKey, { bn: string; hi: string; en: string }> = {
  বিয়ে: { bn: 'বিয়ে', hi: 'शादी', en: 'Wedding' },
  জন্মদিন: { bn: 'জন্মদিন', hi: 'जन्मदिन', en: 'Birthday' },
  অন্নপ্রাশন: { bn: 'অন্নপ্রাশন', hi: 'अन्नप्राशन', en: 'Annaprashan' },
  বিবাহবার্ষিকী: { bn: 'বিবাহবার্ষিকী', hi: 'सालगिरह', en: 'Anniversary' },
  শ্রাদ্ধ: { bn: 'শ্রাদ্ধ', hi: 'श्राद्ध', en: 'Shraddha' },
  গৃহপ্রবেশ: { bn: 'গৃহপ্রবেশ', hi: 'गृहप्रवेश', en: 'Grihapravesh' },
  'ঘরোয়া অনুষ্ঠান': { bn: 'ঘরোয়া অনুষ্ঠান', hi: 'घरेलू कार्यक्रम', en: 'Home Party' },
};

const QUICK_MAJOR_ZONES = [
  'উত্তর কলকাতা',
  'মধ্য কলকাতা',
  'দক্ষিণ কলকাতা',
  'হাওড়া',
  'সল্টলেক/রাজারহাট',
  'বারুইপুর',
  'বেহালা',
  'দমদম/সল্টলেক',
];

const CELEBRATION_OCCASIONS = new Set<OccasionKey>([
  'জন্মদিন',
  'অন্নপ্রাশন',
  'বিবাহবার্ষিকী',
  'গৃহপ্রবেশ',
  'ঘরোয়া অনুষ্ঠান',
]);

const LAUNCHER_CARDS: { id: string; title: { bn: string; hi: string; en: string } }[] = [
  { id: 'food', title: { bn: 'খাওয়াদাওয়া', hi: 'खान-पान', en: 'Food & Dining' } },
  { id: 'decor', title: { bn: 'ডেকোরেশন', hi: 'डेकोरेशन', en: 'Decoration' } },
  { id: 'makeup', title: { bn: 'মেকআপ', hi: 'मेकअप', en: 'Makeup' } },
  { id: 'photo', title: { bn: 'ফটো ও ভিডিও', hi: 'फोटो और वीडियो', en: 'Photo & Video' } },
  { id: 'rituals', title: { bn: 'আচার-অনুষ্ঠান', hi: 'रीति-रिवाज', en: 'Rituals' } },
  { id: 'cake_balloon', title: { bn: 'কেক ও বেলুন', hi: 'केक और बैलून', en: 'Cake & Balloon' } },
];

/** Authentic WhatsApp speech-bubble phone glyph */
function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 3a9 9 0 0 0-7.79 13.5L3 21l4.65-1.2A9 9 0 1 0 12 3Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9.15 8.5c.2-.45.4-.46.6-.47h.5c.18 0 .4.07.52.35l.7 1.7c.08.18.06.4-.08.56l-.4.45c-.12.12-.15.27-.05.45.28.5.78 1.07 1.38 1.54.62.48 1.24.75 1.7.92.18.06.34.02.45-.1l.52-.6c.14-.16.36-.22.56-.14l1.62.76c.22.1.32.28.3.5-.04.45-.3 1.1-.8 1.46-.47.34-1.1.48-1.95.25-.92-.25-2.08-.8-3.36-1.85-1.27-1.05-2.16-2.25-2.55-3.25-.36-.92-.26-1.66.12-2.22.16-.25.35-.44.52-.56Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Ornate Bengali Royal 'শু' Circular Filigree Emblem matching the reference header */
function RoyalShuEmblem({
  logoUrl,
  alt,
}: {
  logoUrl?: string;
  alt: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const customSrc = useMemo(() => normalizeDriveImageUrl(logoUrl || ''), [logoUrl]);
  const showCustom = Boolean(customSrc && !imgFailed);

  return (
    <span
      className="relative w-[60px] h-[60px] sm:w-[66px] sm:h-[66px] shrink-0 rounded-full flex items-center justify-center drop-shadow-[0_5px_12px_rgba(0,0,0,0.34)] select-none"
      role="img"
      aria-label={alt}
    >
      <svg viewBox="0 0 140 140" className="w-full h-full block" aria-hidden="true">
        <defs>
          <radialGradient id="home-shu-bg" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#7A1322" />
            <stop offset="72%" stopColor="#5E0B17" />
            <stop offset="100%" stopColor="#4A0711" />
          </radialGradient>
          <linearGradient id="home-gold-ring" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F4CE72" />
            <stop offset="50%" stopColor="#D6A445" />
            <stop offset="100%" stopColor="#F2CA6B" />
          </linearGradient>
        </defs>

        {/* Deep maroon circular seal */}
        <circle cx="70" cy="70" r="66" fill="url(#home-shu-bg)" />

        {/* Outer bold gold border */}
        <circle cx="70" cy="70" r="64.5" fill="none" stroke="url(#home-gold-ring)" strokeWidth="2.4" />
        {/* Secondary inner hairline */}
        <circle cx="70" cy="70" r="61.5" fill="none" stroke="#E5B95A" strokeWidth="0.9" opacity="0.9" />
        {/* Inner frame line */}
        <circle cx="70" cy="70" r="52" fill="none" stroke="#E5B95A" strokeWidth="1.2" opacity="0.92" />
        <circle cx="70" cy="70" r="49" fill="none" stroke="#D9AA4C" strokeWidth="0.7" opacity="0.6" />

        {/* Continuous ornate swirling gold filigree band between r=52 and r=61.5 */}
        {Array.from({ length: 12 }).map((_, idx) => (
          <g key={idx} transform={`rotate(${idx * 30} 70 70)`} stroke="#ECC56A" fill="none">
            <path
              d="M60 13.8c3.2-3.4 6.8-3.4 10 0 3.2 3.4 6.8 3.4 10 0"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="64" cy="14.2" r="1.4" strokeWidth="0.9" />
            <circle cx="76" cy="13.2" r="1.4" strokeWidth="0.9" />
            <circle cx="70" cy="10.2" r="1.05" fill="#F2CB6B" stroke="none" />
          </g>
        ))}

        {/* Prominent bright warm-gold 'শু' glyph */}
        {!showCustom && (
          <text
            x="70"
            y="84"
            textAnchor="middle"
            fill="#F2CB6B"
            fontFamily="'Noto Serif Bengali', Georgia, serif"
            fontWeight="700"
            fontSize="54"
          >
            শু
          </text>
        )}
      </svg>

      {showCustom && (
        <span className="absolute w-[66%] h-[66%] rounded-full overflow-hidden flex items-center justify-center bg-[#5E0B17]">
          <img
            src={customSrc}
            alt={alt}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
            draggable={false}
          />
        </span>
      )}
    </span>
  );
}

/** Intricate traditional Bengali corner alpana mandala filigree */
function AlpanaCorner({ className = '', flipX = false }: { className?: string; flipX?: boolean }) {
  return (
    <svg
      viewBox="0 0 180 180"
      className={`${className} ${flipX ? '-scale-x-100' : ''}`}
      fill="none"
      aria-hidden="true"
    >
      <g stroke="#F2CD72" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        {/* Concentric base arcs */}
        <circle cx="0" cy="0" r="36" />
        <circle cx="0" cy="0" r="56" stroke="#EFC76A" opacity="0.92" />
        <circle cx="0" cy="0" r="78" />
        <circle cx="0" cy="0" r="102" stroke="#EFC76A" opacity="0.82" />
        <circle cx="0" cy="0" r="126" stroke="#F5D37C" opacity="0.68" />

        {/* Scalloped lotus petals radiating out */}
        {[8, 22, 36, 50, 64, 78].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 0 0)`}>
            <path d="M56 0c10-9 18-9 22 0-4 9-12 9-22 0Z" fill="#F5D37C" fillOpacity="0.22" />
            <path d="M78 0c14-12 24-12 34 0-10 12-20 12-34 0Z" fill="#EFC76A" fillOpacity="0.08" />
            <path d="M112 0c10-7 18-5 24 0-6 5-14 7-24 0Z" />
            <circle cx="94" cy="0" r="2.5" fill="#F5D37C" stroke="none" />
            <circle cx="139" cy="0" r="2.1" fill="#F5D37C" stroke="none" />
            <circle cx="67" cy="0" r="1.7" fill="#F5D37C" stroke="none" />
          </g>
        ))}

        {/* Decorative inner paisley/teardrop ticks */}
        {[15, 29, 43, 57, 71].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 0 0)`}>
            <path d="M36 0c8-6 14-6 20 0-6 6-12 6-20 0Z" fill="#F5D37C" fillOpacity="0.14" />
            <circle cx="118" cy="0" r="1.9" fill="#F5D37C" stroke="none" opacity="0.92" />
            <path d="M128 -6c5 3 12 3 18 0" opacity="0.82" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Rich custom SVG duotone illustrated icons matching the 6 reference launcher cards */
function DuotoneLauncherIcon({ id }: { id: string }) {
  switch (id) {
    case 'food':
      // Covered royal food cloche/thali with steam lines, small katori bowl & platter
      return (
        <svg viewBox="0 0 64 64" className="w-[36px] h-[36px]" fill="none" aria-hidden="true">
          {/* Platter base */}
          <ellipse cx="32" cy="46" rx="23" ry="7.5" fill="#E8C684" stroke="#640E1A" strokeWidth="1.9" />
          <ellipse cx="32" cy="45" rx="19" ry="5.5" fill="#FFF7E6" stroke="#640E1A" strokeWidth="1.2" opacity="0.7" />
          {/* Covered dome cloche */}
          <path d="M16 36a11 11 0 0 1 22 0v2H16v-2Z" fill="#E0B153" stroke="#640E1A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M20 33.5c1.5-4 4.5-6.2 7.5-6.5" stroke="#FFF4D9" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          {/* Cloche knob */}
          <circle cx="27" cy="23.5" r="2.2" fill="#E0B153" stroke="#640E1A" strokeWidth="1.7" />
          <rect x="14" y="36.8" width="26" height="3.2" rx="1.6" fill="#C99239" stroke="#640E1A" strokeWidth="1.7" />
          {/* Steam wisps */}
          <path d="M36 22c-1.5-2.5 1.5-4.5 0-7" stroke="#8C2634" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M40.5 23.5c-1.5-2.5 1.5-4.5 0-7" stroke="#8C2634" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M45 25c-1.5-2.2 1.5-4 0-6.2" stroke="#8C2634" strokeWidth="1.4" strokeLinecap="round" />
          {/* Small katori bowl */}
          <path d="M37 37h13c0 5-2.6 8-6.5 8S37 42 37 37Z" fill="#FFF4DE" stroke="#640E1A" strokeWidth="1.7" strokeLinejoin="round" />
          <ellipse cx="43.5" cy="37" rx="6.5" ry="2.2" fill="#D9985A" stroke="#640E1A" strokeWidth="1.4" />
          {/* Small bread/roti dish in foreground left */}
          <ellipse cx="23" cy="45" rx="7.5" ry="3.6" fill="#F2CB85" stroke="#640E1A" strokeWidth="1.5" />
          <path d="M29.5 47.2l8-1.6" stroke="#640E1A" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M18 44c2.5-1.2 5.5-1.2 7.5 0" stroke="#A65E2E" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );

    case 'decor':
      // Draped festive wedding pandal/pavilion with hanging curtains & top finials
      return (
        <svg viewBox="0 0 64 64" className="w-[36px] h-[36px]" fill="none" aria-hidden="true">
          {/* Top center finial */}
          <path d="M32 10l2.2 5h-4.4L32 10Z" fill="#E0B153" stroke="#640E1A" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Side finials */}
          <path d="M13 24l1.5 3.5h-3L13 24Z" fill="#E0B153" stroke="#640E1A" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M51 24l1.5 3.5h-3L51 24Z" fill="#E0B153" stroke="#640E1A" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Tent canopy */}
          <path d="M32 14L12 27h40L32 14Z" fill="#E6BC68" stroke="#640E1A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M32 14l-7 13M32 14l7 13" stroke="#9B6620" strokeWidth="1.1" opacity="0.7" />
          {/* Inner cream backdrop */}
          <rect x="16" y="28" width="32" height="21" fill="#FFF7E8" stroke="#640E1A" strokeWidth="1.4" />
          {/* Hanging left & right maroon curtains */}
          <path d="M15 27h14c-1 8-5.5 14-14 17V27Z" fill="#A82D3B" stroke="#640E1A" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M49 27H35c1 8 5.5 14 14 17V27Z" fill="#A82D3B" stroke="#640E1A" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Draped swags across top */}
          <path d="M14 27c4.5 5 11.5 5 18 0 6.5 5 13.5 5 18 0" fill="#C94B56" stroke="#640E1A" strokeWidth="1.7" strokeLinecap="round" />
          {/* Curtain fold lines */}
          <path d="M19 30c-1 5-2 9-4 12M45 30c1 5 2 9 4 12" stroke="#F0B980" strokeWidth="1" opacity="0.65" />
          {/* Wooden gold pillars */}
          <rect x="13" y="27" width="3.5" height="22.5" rx="1" fill="#E0B153" stroke="#640E1A" strokeWidth="1.6" />
          <rect x="47.5" y="27" width="3.5" height="22.5" rx="1" fill="#E0B153" stroke="#640E1A" strokeWidth="1.6" />
          {/* Cute hanging star/bell accents inside arch */}
          <path d="M29 33v4M35 33v4" stroke="#C89B3C" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="29" cy="38" r="1.4" fill="#E0B153" />
          <circle cx="35" cy="38" r="1.4" fill="#E0B153" />
          {/* Base sill */}
          <path d="M11 49.5h42" stroke="#640E1A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'makeup':
      // Vanity oval mirror with open lipstick tube & compact jar
      return (
        <svg viewBox="0 0 64 64" className="w-[36px] h-[36px]" fill="none" aria-hidden="true">
          {/* Mirror stand */}
          <path d="M39 41v7M32 48h14" stroke="#640E1A" strokeWidth="2" strokeLinecap="round" />
          <path d="M28 45c0-6 2.5-10 4-11M50 45c0-6-2.5-10-4-11" stroke="#640E1A" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          {/* Oval mirror frame */}
          <ellipse cx="39" cy="27" rx="11" ry="14" fill="#E5BE6B" stroke="#640E1A" strokeWidth="1.9" />
          <ellipse cx="39" cy="27" rx="8.2" ry="11.2" fill="#FFF9EE" stroke="#640E1A" strokeWidth="1.3" />
          {/* Mirror shine reflection */}
          <path d="M35.5 22l4.5-4.5M34.5 27.5l8-8" stroke="#E8C985" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          {/* Makeup brush leaning */}
          <path d="M21 20v20" stroke="#640E1A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M21 15l3 5h-6l3-5Z" fill="#C94B56" stroke="#640E1A" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Open lipstick tube left */}
          <path d="M13 24l5-3v9h-5v-6Z" fill="#C43B4B" stroke="#640E1A" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="12.2" y="30" width="6.6" height="5.5" rx="0.8" fill="#E0B153" stroke="#640E1A" strokeWidth="1.6" />
          <rect x="11.6" y="35.5" width="7.8" height="12.5" rx="1.2" fill="#640E1A" stroke="#640E1A" strokeWidth="1.4" />
          {/* Compact / cream jar in front */}
          <rect x="20.5" y="40.5" width="13" height="7.5" rx="2.5" fill="#F2D0B8" stroke="#640E1A" strokeWidth="1.7" />
          <rect x="19.5" y="38.5" width="15" height="3.2" rx="1.4" fill="#E0B153" stroke="#640E1A" strokeWidth="1.6" />
          {/* Sparkle */}
          <path d="M28 15v4M26 17h4" stroke="#640E1A" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'photo':
      // Classic camera, film reel & mini flying drone
      return (
        <svg viewBox="0 0 64 64" className="w-[36px] h-[36px]" fill="none" aria-hidden="true">
          {/* Film reel top-left */}
          <circle cx="20.5" cy="24" r="9.5" fill="#E5C073" stroke="#640E1A" strokeWidth="1.8" />
          <circle cx="20.5" cy="24" r="2.2" fill="#FFF7E6" stroke="#640E1A" strokeWidth="1.2" />
          <circle cx="20.5" cy="18.3" r="2" fill="#FFF7E6" stroke="#640E1A" strokeWidth="1.1" />
          <circle cx="20.5" cy="29.7" r="2" fill="#FFF7E6" stroke="#640E1A" strokeWidth="1.1" />
          <circle cx="14.8" cy="24" r="2" fill="#FFF7E6" stroke="#640E1A" strokeWidth="1.1" />
          <circle cx="26.2" cy="24" r="2" fill="#FFF7E6" stroke="#640E1A" strokeWidth="1.1" />
          {/* Mini drone top-right */}
          <path d="M35 16h16M37 16l-2 4M49 16l2 4" stroke="#640E1A" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M32 14h6M48 14h6" stroke="#640E1A" strokeWidth="1.7" strokeLinecap="round" />
          <rect x="40" y="15" width="6" height="4.5" rx="1.8" fill="#E0B153" stroke="#640E1A" strokeWidth="1.5" />
          <circle cx="43" cy="20.5" r="1.4" fill="#640E1A" />
          <path d="M39 22.5h8" stroke="#640E1A" strokeWidth="1.3" strokeLinecap="round" />
          {/* Camera body */}
          <path d="M24 31h5l2-4h10l2 4h5a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3V34a3 3 0 0 1 3-3Z" fill="#E5B65A" stroke="#640E1A" strokeWidth="1.9" strokeLinejoin="round" />
          {/* Accent grip stripe */}
          <rect x="21" y="34" width="30" height="4.5" fill="#C94B56" stroke="#640E1A" strokeWidth="1.2" opacity="0.88" />
          {/* Camera flash */}
          <rect x="44" y="33.5" width="4" height="2.4" rx="0.6" fill="#FFF7E6" stroke="#640E1A" strokeWidth="1" />
          {/* Camera lens */}
          <circle cx="36" cy="40.5" r="7" fill="#FFF7E6" stroke="#640E1A" strokeWidth="1.9" />
          <circle cx="36" cy="40.5" r="4.4" fill="#640E1A" />
          <circle cx="34.4" cy="39" r="1.4" fill="#FFF7E6" opacity="0.9" />
        </svg>
      );

    case 'rituals':
      // Mangal kalash with swastika, mango leaves & lit brass pradip
      return (
        <svg viewBox="0 0 64 64" className="w-[36px] h-[36px]" fill="none" aria-hidden="true">
          {/* Mango leaves behind coconut */}
          <path d="M24 25c-6-2-9-6-10-10 5 1 9 4 10 10Z" fill="#7D9A4E" stroke="#640E1A" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M32 25c6-2 9-6 10-10-5 1-9 4-10 10Z" fill="#7D9A4E" stroke="#640E1A" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M26 24c-2-7-1-11 2-14 3 3 4 7 2 14" fill="#9BB362" stroke="#640E1A" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Sacred red/gold lotus coconut crown */}
          <path d="M28 15c2.8 3.2 4.5 6.5 4.5 9.5h-9c0-3 1.7-6.3 4.5-9.5Z" fill="#C94B56" stroke="#640E1A" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M28 16c-1.5 2-2.2 4-2.2 6.5M28 16c1.5 2 2.2 4 2.2 6.5" stroke="#F4CE72" strokeWidth="1" opacity="0.8" />
          {/* Kalash rim */}
          <path d="M21 25h14l-1.5 4h-11L21 25Z" fill="#E6BC68" stroke="#640E1A" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Kalash pot body */}
          <path d="M22.5 29h11c5 2.8 7.2 8.2 5.2 14.5-1.3 4.2-5 6.5-10.7 6.5s-9.4-2.3-10.7-6.5C15.3 37.2 17.5 31.8 22.5 29Z" fill="#DFAD4C" stroke="#640E1A" strokeWidth="1.9" strokeLinejoin="round" />
          {/* Sacred swastika glyph on kalash */}
          <g stroke="#640E1A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M28 34.5v8M24 38.5h8" />
            <path d="M28 34.5h3.5M28 42.5h-3.5M24 38.5v-3.5M32 38.5v3.5" />
          </g>
          {/* Lit Brass Pradip (Diya) right */}
          <path d="M46 28.5c2.2 2.8 2.8 5.8 0 8.2-2.8-2.4-2.2-5.4 0-8.2Z" fill="#F29E38" stroke="#640E1A" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M46 31.5c.9 1.2 1 2.4 0 3.4-1-1-.9-2.2 0-3.4Z" fill="#FFF2B8" />
          <path d="M36 41c4 1.6 14 1.6 18 0-1 5.5-4.5 9-9 9s-8-3.5-9-9Z" fill="#C99239" stroke="#640E1A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M41.5 49.5h7" stroke="#640E1A" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'cake_balloon':
    default:
      // Festive tiered birthday cake with candles & floating balloons
      return (
        <svg viewBox="0 0 64 64" className="w-[36px] h-[36px]" fill="none" aria-hidden="true">
          {/* Left balloons */}
          <path d="M18 29v10M24 26v12" stroke="#640E1A" strokeWidth="1.2" opacity="0.7" />
          <ellipse cx="16.5" cy="22" rx="5.2" ry="6.6" fill="#E0B153" stroke="#640E1A" strokeWidth="1.6" />
          <ellipse cx="23.5" cy="18.5" rx="4.6" ry="5.8" fill="#FFF2D6" stroke="#640E1A" strokeWidth="1.5" />
          {/* Right balloon */}
          <path d="M46 27v11" stroke="#640E1A" strokeWidth="1.2" opacity="0.7" />
          <ellipse cx="46.5" cy="20" rx="5.8" ry="7.2" fill="#B83B48" stroke="#640E1A" strokeWidth="1.6" />
          <path d="M44.5 16.5c.8-1 1.8-1.4 2.8-1.2" stroke="#FFD6D6" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
          {/* 3 lit candles */}
          <rect x="27" y="23" width="2.4" height="6" rx="0.5" fill="#FFF4DE" stroke="#640E1A" strokeWidth="1.2" />
          <rect x="31" y="21.5" width="2.4" height="7.5" rx="0.5" fill="#FFF4DE" stroke="#640E1A" strokeWidth="1.2" />
          <rect x="35" y="23" width="2.4" height="6" rx="0.5" fill="#FFF4DE" stroke="#640E1A" strokeWidth="1.2" />
          <circle cx="28.2" cy="21" r="1.4" fill="#F29E38" />
          <circle cx="32.2" cy="19.5" r="1.5" fill="#F29E38" />
          <circle cx="36.2" cy="21" r="1.4" fill="#F29E38" />
          {/* Upper tier */}
          <rect x="22.5" y="29" width="19" height="8" rx="1.8" fill="#E8BF73" stroke="#640E1A" strokeWidth="1.7" />
          <path d="M22.5 32.5c2 2 4-2 6 0s4-2 6 0 4-2 7 0" stroke="#FFF7E6" strokeWidth="1.8" strokeLinecap="round" />
          {/* Lower tier */}
          <rect x="17" y="37" width="30" height="10" rx="2.2" fill="#FFF2DC" stroke="#640E1A" strokeWidth="1.8" />
          <path d="M17.5 41c2.5 2.2 5-2.2 7.5 0s5-2.2 7.5 0 5-2.2 7.5 0 4.5-2.2 6.5 0" stroke="#C94B56" strokeWidth="1.9" strokeLinecap="round" />
          {/* Cake plate */}
          <path d="M13 47.5h38" stroke="#640E1A" strokeWidth="2.1" strokeLinecap="round" />
          {/* Cute tiny sparkles */}
          <path d="M13 33v3M11.5 34.5h3M51 34v3M49.5 35.5h3" stroke="#C99239" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
  }
}

export function HomeScreen({
  lang,
  settings,
  dynamicCatalog,
  shortlist,
  occasion,
  onSelectOccasion,
  selectedArea,
  onSelectArea,
  nearestLocation,
  onChangeNearestLocation,
  onSelectLanguage,
  onOpenDepartment,
  onOpenSelectionSheet,
  isInstallable,
  isInstalled,
  onInstallApp,
}: HomeScreenProps) {
  const t = UI_TEXT[lang];
  const tagline = getBrandTagline(lang, settings);
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [areaQuery, setAreaQuery] = useState('');

  const waUrl = `https://wa.me/${String(settings.WhatsApp_Number ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(
    `${BRAND_NAMES[lang]} — ${occasion}${selectedArea ? ` (${selectedArea})` : ''} inquiry`
  )}`;

  const countShortlistForDept = (deptId: string) => {
    const legacyCat = mapDepartmentToCategory(deptId);
    if (deptId === 'cake_balloon') {
      const codes = new Set(
        dynamicCatalog.items
          .filter((i) => i.department_id === 'cake_balloon' || i.department_id === 'others')
          .map((i) => (isCakeItem(i) ? i.id : i.code))
      );
      return shortlist.filter(
        (s) =>
          s.departmentId === 'cake_balloon' ||
          s.departmentId === 'others' ||
          codes.has(s.code)
      ).length;
    }
    const deptCodes = new Set(
      dynamicCatalog.items.filter((i) => i.department_id === deptId).map((i) => i.code)
    );
    return shortlist.filter(
      (s) =>
        s.departmentId === deptId ||
        deptCodes.has(s.code) ||
        (deptId === 'food' &&
          (s.code === 'FD-MENU' ||
            Boolean(s.fishName) ||
            Boolean(s.isDayMeal) ||
            isDayMealCode(s.code))) ||
        (deptCodes.size === 0 && s.category === legacyCat)
    ).length;
  };

  const filteredGroups = useMemo(() => {
    const q = areaQuery.trim().toLowerCase();
    if (!q) return KOLKATA_AREA_GROUPS;
    return KOLKATA_AREA_GROUPS.map((g) => ({
      ...g,
      areas: g.areas.filter(
        (a) => a.toLowerCase().includes(q) || g.label_bn.toLowerCase().includes(q)
      ),
    })).filter((g) => g.areas.length > 0);
  }, [areaQuery]);

  const isShraddha = occasion === 'শ্রাদ্ধ';
  const isCelebration = CELEBRATION_OCCASIONS.has(occasion);

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-[#FFF9F2] pb-[56px]">
      {/* TRUE ARCHED-BOTTOM ROYAL MAROON HEADER (Centered Symmetrical Vertical Stack) */}
      <header className="relative w-full overflow-visible">
        <div
          className="relative w-full overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #680E1B 0%, #560A15 100%)',
          }}
        >
          {/* Prominent Gold Bengali Alpana / Mandala Filigree Corner Motifs */}
          <AlpanaCorner className="pointer-events-none absolute -top-3 -left-3 w-[138px] h-[138px] opacity-[0.48]" />
          <AlpanaCorner flipX className="pointer-events-none absolute -top-3 -right-3 w-[138px] h-[138px] opacity-[0.48]" />

          {/* Row 1 — Balanced 3-Column Grid: Lang | Exact-Center 'শু' | WhatsApp Icon */}
          <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center px-3 pt-2.5">
            {/* Left cell: enlarged crisp gold text with feathered shade (NO pill/box) */}
            <div
              className="justify-self-start inline-flex items-center gap-1.5 px-1.5 py-1 drop-shadow-[0_1px_2px_rgba(40,4,10,0.9)]"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(64,6,15,0.62) 0%, transparent 72%)',
              }}
              role="group"
              aria-label="Language"
            >
              {(
                [
                  ['bn', 'বাং'],
                  ['hi', 'हिं'],
                  ['en', 'EN'],
                ] as [Language, string][]
              ).map(([code, label], idx) => (
                <React.Fragment key={code}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="text-[#E0BE6B]/65 text-[12px] font-light select-none"
                    >
                      |
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectLanguage(code)}
                    className={`text-[13px] leading-none pb-0.5 transition-colors whitespace-nowrap ${
                      lang === code
                        ? 'text-[#FCE494] font-bold border-b-[1.5px] border-[#FCE494]'
                        : 'text-[#E0BE6B]/90 font-semibold border-b-[1.5px] border-transparent hover:text-[#FCE494]'
                    }`}
                  >
                    {label}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {/* Center cell: ornate circular gold Royal 'শু' emblem */}
            <div className="justify-self-center">
              <RoyalShuEmblem logoUrl={settings.Logo_URL} alt={BRAND_NAMES[lang]} />
            </div>

            {/* Right cell: larger sleek circular green WhatsApp icon-only button */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="সরাসরি কথা"
              title="সরাসরি কথা"
              className="justify-self-end w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#22A847] hover:bg-[#1C913D] text-white shadow-md flex items-center justify-center shrink-0 transition-colors"
            >
              <WhatsAppIcon className="w-[20px] h-[20px] sm:w-[22px] sm:h-[22px]" />
            </a>
          </div>

          {/* Row 2 — Centered Luminous Gold Wordmark */}
          <h1
            className={`relative z-10 mt-1 text-center text-[32px] sm:text-[36px] font-bold leading-none tracking-normal text-[#F4CD6C] drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)] ${
              lang === 'bn'
                ? 'font-serif-bn'
                : lang === 'hi'
                ? 'font-sans-hi'
                : 'font-display-en'
            }`}
          >
            {BRAND_NAMES[lang]}
          </h1>

          {/* Row 3 — Centered Gold Diamond Divider */}
          <div
            className="relative z-10 w-full max-w-[215px] mx-auto my-1.5 flex items-center justify-center gap-2"
            aria-hidden="true"
          >
            <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#E5B853]" />
            <span className="w-[7px] h-[7px] rotate-45 bg-[#E5B853] shrink-0" />
            <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#E5B853]" />
          </div>

          {/* Row 4 — Centered 3-Dot Tagline */}
          <p className="relative z-10 text-center pb-1.5 text-[12.5px] sm:text-[13.5px] font-medium text-[#FFF6E5] leading-snug whitespace-nowrap px-3">
            {tagline}
          </p>

          {/* Deeper Graceful Downward Arch SVG with Bright Gold Ribbon Band + Inner Hairline */}
          <svg
            viewBox="0 0 460 68"
            preserveAspectRatio="none"
            className="block w-full h-[34px] sm:h-[38px] -mb-[1px]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="arch-gold-band" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C6922C" />
                <stop offset="50%" stopColor="#F7D77F" />
                <stop offset="100%" stopColor="#C6922C" />
              </linearGradient>
            </defs>
            {/* Fill cream below the arch curve */}
            <path d="M0,0 Q230,120 460,0 L460,68 L0,68 Z" fill="#FFF9F2" />
            {/* Bold luminous warm-gold curved ribbon band (8px thick) */}
            <path
              d="M-6,-2 Q230,122 466,-2"
              fill="none"
              stroke="url(#arch-gold-band)"
              strokeWidth="8.5"
            />
            {/* Crisp inner hairline highlight tracing inside the maroon edge */}
            <path
              d="M-4,-6 Q230,110 464,-6"
              fill="none"
              stroke="#FFE9A6"
              strokeWidth="1.2"
              opacity="0.72"
            />
          </svg>
        </div>

        {/* Location Pill strictly BELOW the gold arch (zero overlap) */}
        <div className="mt-0.5 flex justify-center px-4">
          <button
            type="button"
            onClick={() => setAreaModalOpen(true)}
            className="px-3.5 py-1 rounded-full bg-[#FFFDF8] border border-[#D4AF5A] shadow-sm hover:border-[#640E1A] flex items-center gap-1.5 text-[12px] font-semibold text-[#4A0C16] max-w-[92%] active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <MapPin className="w-3.5 h-3.5 text-[#C99A3B] fill-[#E8C56E]/35 shrink-0" />
            <span className="truncate">
              {selectedArea
                ? `${selectedArea}${nearestLocation ? ` • ${nearestLocation}` : ''}`
                : lang === 'bn'
                ? 'কলকাতা এলাকা বেছে নিন'
                : lang === 'hi'
                ? 'कोलकाता क्षेत्र चुनें'
                : 'Select Kolkata Area'}
            </span>
            <ChevronDown className="w-3 h-3 text-[#640E1A] shrink-0" />
          </button>
        </div>
      </header>

      {/* BODY: Tightly balanced so all 6 cards + full CTA fit above 52px bottom bar */}
      <div className="flex-1 flex flex-col justify-between pt-0 pb-0">
        {/* Compact Horizontal Occasion Filter Pills */}
        <div className="px-3 mt-1">
          <div
            className="flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar"
            role="tablist"
            aria-label="অনুষ্ঠানের ধরন"
          >
            {PRIMARY_OCCASIONS.map((occ) => {
              const active = occasion === occ;
              return (
                <button
                  key={occ}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectOccasion(occ)}
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 border transition-all active:scale-[0.97] ${
                    active
                      ? 'bg-[#640E1A] text-white border-[#640E1A] font-bold shadow-sm'
                      : 'bg-[#FFFDF9] border-[#CFA951] text-[#0D254C] hover:border-[#640E1A]'
                  }`}
                >
                  {OCCASION_LABELS[occ][lang]}
                </button>
              );
            })}
          </div>

          {isShraddha && (
            <div className="mt-1 mx-1 rounded-xl bg-white border border-[#D4AF5A] px-2.5 py-0.5 flex items-center justify-center gap-1.5 text-[10.5px] font-semibold text-[#0D254C]">
              <Sparkles className="w-3 h-3 text-[#C89B3C] shrink-0" />
              <span className="truncate">
                শ্রাদ্ধানুষ্ঠান: শুক্তো, নিরামিষ মেনু ও সাদা প্যান্ডেল সাজ প্রস্তুত
              </span>
            </div>
          )}

          {isCelebration && (
            <div className="mt-1 mx-1 rounded-xl bg-[#FBF1E4] border border-[#E5CFA3] px-2.5 py-0.5 flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#0D254C]">
              <span className="truncate">
                {OCCASION_LABELS[occasion][lang]}-এর জন্য কেক, বেলুন ও ব্যাচ মেনু প্রস্তুত
              </span>
              <button
                type="button"
                onClick={() => onOpenDepartment('cake_balloon')}
                className="shrink-0 text-[#640E1A] font-bold underline underline-offset-2 whitespace-nowrap"
              >
                কেক ও বেলুন →
              </button>
            </div>
          )}
        </div>

        {/* Clean 2×3 Launcher Grid (Duotone Illustrated Icons, NO extra subtitles) */}
        <section
          aria-label="Departments"
          className="grid grid-cols-2 gap-1.5 px-4 mt-1.5"
        >
          {LAUNCHER_CARDS.map((card) => {
            const deptFromCatalog = dynamicCatalog.departments.find((d) => d.id === card.id);
            const selectedCount = countShortlistForDept(card.id);
            const isHighlighted =
              (isShraddha && (card.id === 'food' || card.id === 'decor')) ||
              (isCelebration && card.id === 'cake_balloon');

            const displayTitle =
              card.id === 'food' && deptFromCatalog
                ? pickText(lang, deptFromCatalog.title_bn, deptFromCatalog.title_hi, deptFromCatalog.title_en)
                : card.title[lang];

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onOpenDepartment(card.id)}
                className={`group relative bg-white rounded-[15px] border py-1.5 px-2 flex flex-col items-center justify-center gap-1 shadow-[0_3px_10px_rgba(100,14,26,0.06)] active:scale-[0.98] transition-all ${
                  isHighlighted
                    ? 'border-[#C89B3C] ring-1 ring-[#C89B3C]/45 bg-[#FFFDF8]'
                    : 'border-[#E5CFA3] hover:border-[#C89B3C]'
                }`}
              >
                {selectedCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#1F8E4D] text-white text-[10px] font-bold leading-none tabular-nums">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    {toLocalDigits(selectedCount, lang)}
                  </span>
                )}

                <span className="w-[42px] h-[42px] rounded-full bg-[#F5E7C9] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <DuotoneLauncherIcon id={card.id} />
                </span>

                <h2 className="text-[13.5px] sm:text-[14px] font-bold leading-tight text-[#0D254C]">
                  {displayTitle}
                </h2>
              </button>
            );
          })}
        </section>

        {/* Full-Width Gold-Bordered Maroon Primary CTA */}
        <div className="px-4 mt-1.5 mb-2 space-y-1">
          <button
            type="button"
            onClick={onOpenSelectionSheet}
            className="w-full py-2 px-4 rounded-[12px] bg-gradient-to-b from-[#72111F] to-[#5B0C17] hover:from-[#7D1423] hover:to-[#630E1A] border border-[#CFA951] shadow-[0_4px_12px_rgba(100,14,26,0.22)] text-white text-[15px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <span>
              {lang === 'bn'
                ? 'মেনু কার্ড ও এস্টিমেট শিট'
                : lang === 'hi'
                ? 'मेनू कार्ड और एस्टिमेट शीट'
                : 'Menu Card & Estimate Sheet'}
            </span>
            {shortlist.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#F1DFBA] text-[#640E1A] text-[11px] font-extrabold leading-none tabular-nums">
                {toLocalDigits(shortlist.length, lang)}
              </span>
            )}
            <ArrowRight className="w-4 h-4 text-white shrink-0" />
          </button>

          {isInstallable && !isInstalled && (
            <button
              type="button"
              onClick={onInstallApp}
              className="w-full py-1 rounded-xl bg-[#FBF1E4] border border-[#C89B3C] text-[11px] font-bold text-[#640E1A]"
            >
              {lang === 'bn' ? 'ফোনে শুভক্ষণ অ্যাপ ইনস্টল করুন' : 'Install Shubhokkhon App'}
            </button>
          )}
        </div>
      </div>

      {/* SEARCHABLE KOLKATA AREA + NEAREST LOCATION MODAL */}
      {areaModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="কলকাতা এলাকা নির্বাচন"
        >
          <div className="w-full max-w-[460px] max-h-[86dvh] bg-[#FFF9F2] rounded-t-3xl sm:rounded-3xl border border-[#C89B3C] shadow-2xl flex flex-col overflow-hidden">
            <div className="sm:hidden bg-[#640E1A] pt-2 pb-0 flex justify-center">
              <span className="w-10 h-1 rounded-full bg-white/35" />
            </div>

            <div className="flex items-center justify-between px-4 py-3 bg-[#640E1A] text-[#FFF9F2]">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#E5B853]" />
                <h2 className="text-[16px] font-bold">
                  {lang === 'bn' ? 'কলকাতা ও সংলগ্ন এলাকা বেছে নিন' : 'Select Kolkata Area'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAreaModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5 bg-white border-b border-[#E5C99E]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#0D254C]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={areaQuery}
                  onChange={(e) => setAreaQuery(e.target.value)}
                  placeholder="এলাকা খুঁজুন (যেমন: বালিগঞ্জ, সল্টলেক, দমদম...)"
                  className="w-full h-[40px] pl-9 pr-3 rounded-xl border border-[#E5C99E] bg-[#FFFDF9] text-[14px] text-[#0D254C] focus:outline-none focus:border-[#640E1A]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#0D254C] mb-1">
                  নিকটবর্তী পরিচিত স্থান / Nearest Location
                </label>
                <input
                  type="text"
                  value={nearestLocation}
                  onChange={(e) => onChangeNearestLocation(e.target.value)}
                  placeholder="যেমন: মেট্রো গেট ২ / কালীমন্দিরের পাশে / প্রধান স্কুল..."
                  className="w-full h-[40px] px-3 rounded-xl border border-[#E5C99E] bg-[#FFFDF9] text-[13.5px] text-[#0D254C] focus:outline-none focus:border-[#640E1A]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
              {!areaQuery.trim() && (
                <div>
                  <h3 className="text-[12.5px] font-bold text-[#640E1A] mb-2 border-b border-[#E5C99E]/70 pb-1">
                    প্রধান জোন (Quick Select)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_MAJOR_ZONES.map((zone) => {
                      const active = selectedArea === zone;
                      return (
                        <button
                          key={zone}
                          type="button"
                          onClick={() => onSelectArea(zone)}
                          className={`px-3 py-1.5 rounded-full text-[13px] font-bold border transition-colors ${
                            active
                              ? 'bg-[#640E1A] text-white border-[#640E1A]'
                              : 'bg-[#FBF1E4] text-[#0D254C] border-[#C89B3C]/70 hover:border-[#640E1A]'
                          }`}
                        >
                          {zone}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredGroups.map((group) => (
                <div key={group.label_bn}>
                  <h3 className="text-[12.5px] font-bold text-[#640E1A] mb-2 border-b border-[#E5C99E]/70 pb-1">
                    {group.label_bn}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.areas.map((area) => {
                      const active = selectedArea === area;
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => onSelectArea(area)}
                          className={`px-3 py-1.5 rounded-full text-[13px] font-semibold border transition-colors ${
                            active
                              ? 'bg-[#640E1A] text-white border-[#640E1A]'
                              : 'bg-white text-[#0D254C] border-[#E5C99E] hover:border-[#C89B3C]'
                          }`}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {filteredGroups.length === 0 && (
                <p className="text-center text-[13px] text-[#0D254C]/60 py-6">
                  এই নামে কোনো এলাকা পাওয়া যায়নি। উপরে নিকটবর্তী স্থানের নাম লিখুন।
                </p>
              )}
            </div>

            <div className="p-3 bg-white border-t border-[#E5C99E] flex items-center justify-between gap-2">
              {selectedArea ? (
                <button
                  type="button"
                  onClick={() => {
                    onSelectArea('');
                    onChangeNearestLocation('');
                  }}
                  className="px-3 h-[42px] rounded-xl border border-[#E5C99E] text-[13px] font-bold text-[#0D254C]"
                >
                  রিসেট
                </button>
              ) : (
                <span className="text-[12px] text-[#0D254C]/65 truncate pl-1">
                  এলাকা বেছে নিয়ে নিশ্চিত করুন
                </span>
              )}
              <button
                type="button"
                onClick={() => setAreaModalOpen(false)}
                className="px-5 h-[42px] rounded-xl bg-[#640E1A] text-white text-[14px] font-bold shrink-0"
              >
                নিশ্চিত করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
