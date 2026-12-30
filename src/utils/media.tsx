import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  Cake,
  Camera,
  Crown,
  Gift,
  Music,
  ScrollText,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type { CategoryKey, DepartmentIconKey, Language } from '../types';
import { CATEGORY_TITLES, CATEGORY_SUBTITLES } from '../i18n/translations';

export const CATEGORY_ORDER: CategoryKey[] = [
  'Food_Dining',
  'Venue_Decor',
  'Rituals',
  'Beauty_Memory',
  'Others',
  'Packages',
];

export const CATEGORY_STYLE: Record<
  CategoryKey,
  {
    accentBg: string;
    accentText: string;
    accentBorder: string;
    motifBg: string;
    subFilters: Record<Language, string[]>;
  }
> = {
  Food_Dining: {
    accentBg: 'bg-[#FBF1E4]',
    accentText: 'text-[#8B1E2D]',
    accentBorder: 'border-[#E4C99E]',
    motifBg: 'from-[#7A232D] via-[#913038] to-[#5C1820]',
    subFilters: {
      bn: ['সব', 'ক্যাটারিং মেনু', 'মিষ্টি', 'পান ও পানীয়'],
      hi: ['सभी', 'कैटरिंग मेनू', 'मिठाइयाँ', 'पान व पेय'],
      en: ['All', 'Catering Menu', 'Sweets', 'Paan & Drinks'],
    },
  },
  Venue_Decor: {
    accentBg: 'bg-[#FDEEE7]',
    accentText: 'text-[#8B1E2D]',
    accentBorder: 'border-[#E6C9A8]',
    motifBg: 'from-[#8B1E2D] via-[#A02837] to-[#6E1622]',
    subFilters: {
      bn: ['সব', 'বিয়েবাড়ি', 'প্যান্ডেল', 'ফুল ও সাজ', 'আলো ও সাউন্ড'],
      hi: ['सभी', 'वेन्यू', 'पंडाल', 'फूल व सजावट', 'लाइट व साउंड'],
      en: ['All', 'Venue', 'Pandal', 'Floral', 'Light & Sound'],
    },
  },
  Rituals: {
    accentBg: 'bg-[#FDF4E1]',
    accentText: 'text-[#8A5A12]',
    accentBorder: 'border-[#E5C98E]',
    motifBg: 'from-[#7B3E19] via-[#964F20] to-[#592B10]',
    subFilters: {
      bn: ['সব', 'পুরোহিত', 'সামগ্রী', 'তত্ত্ব', 'সানাই'],
      hi: ['सभी', 'पुरोहित', 'सामग्री', 'तत्व', 'शहनाई'],
      en: ['All', 'Priest', 'Essentials', 'Tatta', 'Shehnai'],
    },
  },
  Beauty_Memory: {
    accentBg: 'bg-[#FBECEF]',
    accentText: 'text-[#8B1E2D]',
    accentBorder: 'border-[#E6C3CA]',
    motifBg: 'from-[#6C1D30] via-[#8B1E2D] to-[#4E1422]',
    subFilters: {
      bn: ['সব', 'মেকআপ', 'মেহেন্দি', 'ফটো ও ভিডিও'],
      hi: ['सभी', 'मेकअप', 'मेहँदी', 'फोटो व वीडियो'],
      en: ['All', 'Makeup', 'Mehendi', 'Photo & Video'],
    },
  },
  Others: {
    accentBg: 'bg-[#F3EFEA]',
    accentText: 'text-[#5A443C]',
    accentBorder: 'border-[#D9CBBF]',
    motifBg: 'from-[#5B3A32] via-[#734A40] to-[#422822]',
    subFilters: {
      bn: ['সব', 'নিমন্ত্রণ কার্ড', 'গাড়ি', 'আপ্যায়ন কর্মী'],
      hi: ['सभी', 'कार्ड', 'गाड़ी', 'स्टाफ'],
      en: ['All', 'Cards', 'Cars', 'Hospitality Staff'],
    },
  },
  Packages: {
    accentBg: 'bg-[#FBF0DA]',
    accentText: 'text-[#7D5012]',
    accentBorder: 'border-[#DFC07D]',
    motifBg: 'from-[#5D1720] via-[#8B1E2D] to-[#714A17]',
    subFilters: {
      bn: ['সব', 'সাবেকি', 'মিডিয়াম', 'গ্র্যান্ড'],
      hi: ['सभी', 'साधारण', 'मध्यम', 'भव्य'],
      en: ['All', 'Classic', 'Medium', 'Grand'],
    },
  },
};

export function getCategoryTitle(cat: CategoryKey, lang: Language): string {
  return CATEGORY_TITLES[cat][lang];
}

export function getCategorySubtitle(cat: CategoryKey, lang: Language): string {
  return CATEGORY_SUBTITLES[cat][lang];
}

export function CategoryIcon({
  category,
  className = 'w-6 h-6',
}: {
  category: CategoryKey;
  className?: string;
}) {
  switch (category) {
    case 'Food_Dining':
      return <UtensilsCrossed className={className} strokeWidth={1.8} />;
    case 'Venue_Decor':
      return <Building2 className={className} strokeWidth={1.8} />;
    case 'Rituals':
      return <ScrollText className={className} strokeWidth={1.8} />;
    case 'Beauty_Memory':
      return <Sparkles className={className} strokeWidth={1.8} />;
    case 'Others':
      return <Briefcase className={className} strokeWidth={1.8} />;
    case 'Packages':
      return <Crown className={className} strokeWidth={1.8} />;
  }
}

export function DepartmentIcon({
  icon,
  className = 'w-6 h-6',
}: {
  icon: DepartmentIconKey;
  className?: string;
}) {
  switch (icon) {
    case 'utensils':
      return <UtensilsCrossed className={className} strokeWidth={1.8} />;
    case 'building':
      return <Building2 className={className} strokeWidth={1.8} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.8} />;
    case 'camera':
      return <Camera className={className} strokeWidth={1.8} />;
    case 'scroll':
      return <ScrollText className={className} strokeWidth={1.8} />;
    case 'crown':
      return <Crown className={className} strokeWidth={1.8} />;
    case 'gift':
      return <Gift className={className} strokeWidth={1.8} />;
    case 'music':
      return <Music className={className} strokeWidth={1.8} />;
    case 'cake':
      return <Cake className={className} strokeWidth={1.8} />;
    case 'briefcase':
    default:
      return <Briefcase className={className} strokeWidth={1.8} />;
  }
}

export function mapDepartmentToCategory(deptId: string): CategoryKey {
  switch (deptId) {
    case 'food':
      return 'Food_Dining';
    case 'decor':
      return 'Venue_Decor';
    case 'makeup':
    case 'photo':
      return 'Beauty_Memory';
    case 'rituals':
      return 'Rituals';
    case 'cake_balloon':
    case 'others':
    default:
      return 'Others';
  }
}

/**
 * Official FSSAI-style square dietary symbol (Green dot = Veg, Red dot = Non-Veg).
 */
export function DietaryDot({
  type,
  size = 16,
}: {
  type: 'veg' | 'nonveg';
  size?: number;
}) {
  const color = type === 'veg' ? '#1F8E4D' : '#B3261E';
  return (
    <span
      className="inline-flex items-center justify-center rounded-[3px] shrink-0 bg-white"
      style={{
        width: size,
        height: size,
        border: `1.5px solid ${color}`,
      }}
      aria-label={type === 'veg' ? 'Veg' : 'Non-Veg'}
    >
      <span
        className="rounded-full"
        style={{
          width: Math.max(6, Math.round(size * 0.5)),
          height: Math.max(6, Math.round(size * 0.5)),
          backgroundColor: color,
        }}
      />
    </span>
  );
}

export function normalizeDriveImageUrl(rawUrl: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w1000`;
  }
  if (/drive\.google\.com/i.test(url)) {
    const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
    if (idMatch?.[1]) {
      return `https://drive.google.com/thumbnail?id=${idMatch[1]}&sz=w1000`;
    }
  }
  return url;
}

export function parseImageUrls(raw: string): string[] {
  if (!raw) return [];
  return raw.split(',').map((u) => normalizeDriveImageUrl(u)).filter(Boolean);
}

export function normalizeYouTubeEmbedUrl(rawUrl: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  let videoId = '';
  const patterns = [
    /youtu\.be\/([a-zA-Z0-9_-]{6,})/i,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{6,})/i,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/i,
    /youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{6,})/i,
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m?.[1]) {
      videoId = m[1];
      break;
    }
  }
  if (!videoId) return '';
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
}

export function AlpanaMotifCard({
  category,
  label,
  code,
  className = '',
  compact = false,
}: {
  category: CategoryKey;
  label?: string;
  code?: string;
  className?: string;
  compact?: boolean;
}) {
  const style = CATEGORY_STYLE[category];
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${style.motifBg} text-[#FFF9F2] flex flex-col items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 240 180"
        fill="none"
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="120" cy="90" r="68" stroke="#C89B3C" strokeWidth="1.2" />
        <circle
          cx="120"
          cy="90"
          r="56"
          stroke="#C89B3C"
          strokeWidth="0.9"
          strokeDasharray="4 4"
        />
        <circle cx="120" cy="90" r="42" stroke="#FBF1E4" strokeWidth="0.7" />
        <path
          d="M120 12 L128 28 L120 24 L112 28 Z M120 168 L128 152 L120 156 L112 152 Z M42 90 L58 82 L54 90 L58 98 Z M198 90 L182 82 L186 90 L182 98 Z"
          fill="#C89B3C"
        />
        <path
          d="M8 8 H32 M8 8 V32 M232 8 H208 M232 8 V32 M8 172 H32 M8 172 V148 M232 172 H208 M232 172 V148"
          stroke="#C89B3C"
          strokeWidth="1.5"
        />
      </svg>

      <div className={`relative z-10 flex flex-col items-center text-center ${compact ? 'p-2' : 'px-4 py-5'}`}>
        <div
          className={`${compact ? 'w-9 h-9' : 'w-14 h-14'} rounded-full bg-[#FFF9F2]/12 border border-[#C89B3C]/70 flex items-center justify-center text-[#F5D996]`}
        >
          <CategoryIcon category={category} className={compact ? 'w-4 h-4' : 'w-7 h-7'} />
        </div>
        {!compact && (
          <>
            <p className="mt-2.5 text-[15px] font-semibold tracking-wide text-[#FFF6E5] font-serif-bn leading-snug">
              {label || 'শুভক্ষণ'}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="w-5 h-px bg-[#C89B3C]/70" />
              <span className="text-[11px] font-semibold tracking-wider text-[#F3D48B] uppercase">
                {code || 'SHUBHOKKHON'}
              </span>
              <span className="w-5 h-px bg-[#C89B3C]/70" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function CatalogImage({
  url,
  alt,
  category,
  code,
  className = '',
  compact = false,
  label,
}: {
  url?: string;
  alt: string;
  category: CategoryKey;
  code?: string;
  className?: string;
  compact?: boolean;
  label?: string;
}) {
  const [failed, setFailed] = useState(false);
  const normalized = normalizeDriveImageUrl(url || '');
  if (!normalized || failed) {
    return (
      <AlpanaMotifCard
        category={category}
        label={label}
        code={code}
        className={className}
        compact={compact}
      />
    );
  }
  return (
    <img
      src={normalized}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

/**
 * Draws a live IST watermark stamp onto an uploaded proof image (Vendor or Customer complaint proof).
 */
export async function stampImageWithISTTimestamp(
  file: File,
  timestampIST: string,
  tagLabel: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        // Bottom timestamp ribbon
        const barH = Math.max(40, Math.round(h * 0.085));
        ctx.fillStyle = 'rgba(43, 33, 30, 0.78)';
        ctx.fillRect(0, h - barH, w, barH);
        ctx.fillStyle = '#F5D996';
        ctx.font = `bold ${Math.max(13, Math.round(barH * 0.36))}px sans-serif`;
        ctx.fillText(`SHUBHOKKHON • ${tagLabel} • ${timestampIST}`, 14, h - barH / 2 + 5);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Image read error'));
    reader.readAsDataURL(file);
  });
}

/**
 * Creates a clean illustrative SVG proof image data URL for seeded demo bookings so Vendor & Admin Dispute views look realistic offline.
 */
export function buildSampleProofSvg(title: string, timestampIST: string, tone: 'vendor' | 'complaint'): string {
  const bg = tone === 'vendor' ? '#3B2823' : '#572222';
  const accent = tone === 'vendor' ? '#C89B3C' : '#F2A09B';
  const badge = tone === 'vendor' ? 'VERIFIED WORK PROOF' : 'CUSTOMER COMPLAINT PROOF';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <rect width="640" height="400" fill="${bg}"/>
    <rect x="20" y="20" width="600" height="360" rx="18" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="6 6"/>
    <circle cx="320" cy="155" r="54" fill="${accent}" opacity="0.2"/>
    <text x="320" y="162" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="24" font-weight="bold">${badge}</text>
    <text x="320" y="220" text-anchor="middle" fill="#FFF9F2" font-family="sans-serif" font-size="20" font-weight="600">${title}</text>
    <rect x="0" y="346" width="640" height="54" fill="rgba(0,0,0,0.65)"/>
    <text x="24" y="380" fill="#F5D996" font-family="sans-serif" font-size="16" font-weight="bold">SHUBHOKKHON • ${timestampIST}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
