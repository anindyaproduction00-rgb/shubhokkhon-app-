import type { Language } from '../types';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;
const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'] as const;

const MONTHS_BY_LANG: Record<Language, readonly string[]> = {
  bn: [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ],
  hi: [
    'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
  ],
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
};

export function toLocalDigits(value: string | number, lang: Language = 'en'): string {
  const s = String(value);
  if (lang === 'bn') return s.replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)] ?? d);
  if (lang === 'hi') return s.replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)] ?? d);
  return s;
}

export function formatINR(amount: number, lang: Language = 'en'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = safe.toLocaleString('en-IN');
  if (lang === 'bn') return `₹${toLocalDigits(formatted, 'bn')}`;
  if (lang === 'hi') return `₹${formatted}`;
  return `₹${formatted}`;
}

export function getTodayIST(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function addDaysIST(dateStr: string, days: number): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return getTodayIST();
  }
  const [y, m, d] = parts;
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

export function diffDaysIST(dateA: string, dateB: string): number {
  const a = dateA.split('-').map(Number);
  const b = dateB.split('-').map(Number);
  if (a.length !== 3 || b.length !== 3) return 0;
  return Math.round(
    (Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86_400_000
  );
}

export function getMinEventDateIST(minDays = 10): string {
  return addDaysIST(getTodayIST(), minDays);
}

export function formatLocalDate(dateStr: string, lang: Language = 'bn'): string {
  if (!dateStr) return '—';
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return dateStr;
  const year = Number(m[1]);
  const month = MONTHS_BY_LANG[lang][Number(m[2]) - 1];
  const day = Number(m[3]);
  if (!month) return dateStr;
  if (lang === 'en') return `${day} ${month} ${year}`;
  return `${toLocalDigits(day, lang)} ${month} ${toLocalDigits(year, lang)}`;
}

export function getNowISTTimestamp(): string {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(now);
  const timePart = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);
  return `${datePart}, ${timePart} IST`;
}

export function addHoursISO(baseISO: string, hours: number): string {
  const ms = Date.parse(baseISO) || Date.now();
  return new Date(ms + hours * 3_600_000).toISOString();
}

export interface SLACountdown {
  hoursLeft: number;
  minutesLeft: number;
  isOverdue: boolean;
  isUrgent: boolean; // < 12 hrs remaining
  label: string;
}

export function getSLACountdown(deadlineISO: string, lang: Language = 'bn'): SLACountdown {
  const diffMs = Date.parse(deadlineISO) - Date.now();
  if (!Number.isFinite(diffMs)) {
    return { hoursLeft: 0, minutesLeft: 0, isOverdue: false, isUrgent: false, label: '—' };
  }
  const absMins = Math.abs(Math.floor(diffMs / 60_000));
  const h = Math.floor(absMins / 60);
  const m = absMins % 60;
  const isOverdue = diffMs < 0;
  const isUrgent = !isOverdue && diffMs < 12 * 3_600_000;

  if (isOverdue) {
    const overdueText =
      lang === 'bn'
        ? `সময়সীমা পেরিয়েছে (${toLocalDigits(h, 'bn')} ঘ. ${toLocalDigits(m, 'bn')} মি.)`
        : lang === 'hi'
        ? `समय सीमा समाप्त (${h} घं ${m} मि पहले)`
        : `Overdue by ${h}h ${m}m`;
    return { hoursLeft: 0, minutesLeft: 0, isOverdue: true, isUrgent: true, label: overdueText };
  }

  const label =
    lang === 'bn'
      ? `বাকি ${toLocalDigits(h, 'bn')} ঘ. ${toLocalDigits(m, 'bn')} মি.`
      : lang === 'hi'
      ? `शेष ${h} घं ${m} मि`
      : `${h}h ${m}m left`;

  return { hoursLeft: h, minutesLeft: m, isOverdue: false, isUrgent, label };
}
