import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FileCheck2,
  History,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  Save,
  ShieldAlert,
  Sun,
  Trash2,
} from 'lucide-react';
import { DEFAULT_INCLUSIONS, isDayMealCode } from '../data/demoCatalog';
import { BRAND_NAMES, formatUnitLabel, getBrandTagline, pickText } from '../i18n/translations';
import {
  isLiveBackendConfigured,
  listSavedSelectionOrders,
  saveSelectionOrder,
} from '../services/api';
import type {
  AppSettings,
  DynamicCatalogState,
  Language,
  SavedSelectionOrder,
  SelectionOrderItem,
  ShortlistItem,
  StaffSession,
} from '../types';
import {
  diffDaysIST,
  formatINR,
  getMinEventDateIST,
  getNowISTTimestamp,
  getTodayIST,
  toLocalDigits,
} from '../utils/dateIST';
import { calculatePaymentBreakdown } from '../utils/payments';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface FreshSelectionSheetProps {
  lang: Language;
  settings: AppSettings;
  catalog: DynamicCatalogState;
  shortlist: ShortlistItem[];
  initialGuestCount?: number;
  staffSession?: StaffSession | null;
  onUpdateQty: (code: string, qty: number) => void;
  onRemoveItem: (code: string) => void;
  onAddMore: () => void;
  onBack: () => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

const DEPT_LABELS_BN: Record<string, string> = {
  food: 'খাওয়াদাওয়া',
  day_meals: 'সকাল ও দুপুরের ঘরোয়া খাবার (২৫–৫০ জন)',
  decor: 'ডেকোরেশন ও ব্যবস্থাপনা',
  makeup: 'মেকআপ ও সাজগোজ',
  photo: 'ফটো ও ভিডিও',
  rituals: 'আচার-অনুষ্ঠান',
  others: 'অন্যান্য ও প্যাকেজ',
};

const DAY_MEAL_HEADINGS_ORDER = [
  'সকালের জলখাবার (২৫–৫০ জন)',
  'দুপুরের নিরামিষ খাবার (২৫–৫০ জন)',
  'দুপুরের আমিষ খাবার (২৫–৫০ জন)',
] as const;

function clampDayMealQty(val: number): number {
  return Math.min(50, Math.max(25, Math.round(Number.isFinite(val) ? val : 25)));
}

function getDayMealSectionTitle(item: ShortlistItem): string {
  const upper = String(item.code || '').toUpperCase();
  if (upper.startsWith('BF-')) return DAY_MEAL_HEADINGS_ORDER[0];
  if (upper.startsWith('NL-')) return DAY_MEAL_HEADINGS_ORDER[2];
  return DAY_MEAL_HEADINGS_ORDER[1];
}

function inferDeptId(item: ShortlistItem): string {
  if (item.isDayMeal || isDayMealCode(item.code) || item.departmentId === 'day_meals') {
    return 'day_meals';
  }
  if (item.departmentId) return item.departmentId;
  if (item.customMenu || item.fishName || item.code === 'FD-MENU' || item.category === 'Food_Dining') {
    return 'food';
  }
  if (item.category === 'Venue_Decor') return 'decor';
  if (item.category === 'Rituals') return 'rituals';
  if (item.category === 'Beauty_Memory') {
    return item.code.startsWith('PH-') ? 'photo' : 'makeup';
  }
  return 'others';
}

function isStarterFoodItem(item: ShortlistItem): boolean {
  return (
    item.section === 'সন্ধ্যার স্টার্টার' ||
    item.code.startsWith('EV-')
  );
}

export function FreshSelectionSheet({
  lang,
  settings,
  catalog,
  shortlist,
  initialGuestCount = 150,
  staffSession,
  onUpdateQty,
  onRemoveItem,
  onAddMore,
  onBack,
  onToast,
}: FreshSelectionSheetProps) {
  const minEventDate = getMinEventDateIST(settings.Min_Advance_Days);
  const [liveIST, setLiveIST] = useState<string>(() => getNowISTTimestamp());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveIST(getNowISTTimestamp());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Metadata fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [eventDate, setEventDate] = useState(minEventDate);
  const [executiveName, setExecutiveName] = useState(
    staffSession?.role === 'exec' ? staffSession.name : ''
  );
  const [guestCount, setGuestCount] = useState<number>(Math.max(150, initialGuestCount || 150));
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [utr, setUtr] = useState('');

  // Save state
  const [saving, setSaving] = useState(false);
  const [savedBookingId, setSavedBookingId] = useState<string>('');
  const [savedDriveUrl, setSavedDriveUrl] = useState<string>('');
  const [savedAtIST, setSavedAtIST] = useState<string>('');
  const [savedOrders, setSavedOrders] = useState<SavedSelectionOrder[]>(() =>
    listSavedSelectionOrders()
  );
  const [showHistory, setShowHistory] = useState(false);

  const previewBookingId = savedBookingId || `SHK-DRAFT`;
  const defaultInclusions = catalog.defaultInclusions?.length
    ? catalog.defaultInclusions
    : DEFAULT_INCLUSIONS;

  // Partition shortlist cleanly across 1. Evening Starters, 2. Main Course, Day Meals (25-50), 3. Other Departments
  const groups = useMemo(() => {
    const starters: ShortlistItem[] = [];
    const mainCourse: ShortlistItem[] = [];
    const dayMeals: ShortlistItem[] = [];
    const others: ShortlistItem[] = [];

    for (const item of shortlist) {
      const dept = inferDeptId(item);
      if (dept === 'day_meals') {
        dayMeals.push(item);
      } else if (dept === 'food') {
        if (isStarterFoodItem(item)) starters.push(item);
        else mainCourse.push(item);
      } else {
        others.push(item);
      }
    }

    const dayMealGroups = DAY_MEAL_HEADINGS_ORDER.map((headingTitle) => ({
      headingTitle,
      items: dayMeals.filter((it) => getDayMealSectionTitle(it) === headingTitle),
    })).filter((g) => g.items.length > 0);

    const startersPerPlate = starters.reduce((sum, i) => sum + (i.base_price || 0), 0);
    const mainCoursePerPlate = mainCourse.reduce((sum, i) => sum + (i.base_price || 0), 0);
    const perPlateTotal = startersPerPlate + mainCoursePerPlate;
    const hasFood = starters.length > 0 || mainCourse.length > 0;
    const safeGuests = Math.max(150, Math.round(guestCount || 150));
    const foodTotal = hasFood ? perPlateTotal * safeGuests : 0;

    const dayMealsTotal = dayMeals.reduce(
      (sum, i) => sum + (i.base_price || 0) * clampDayMealQty(i.qty || 25),
      0
    );

    const otherDeptsTotal = others.reduce(
      (sum, i) => sum + (i.base_price || 0) * Math.max(1, Math.round(i.qty || 1)),
      0
    );

    const subtotal = foodTotal + dayMealsTotal + otherDeptsTotal;
    const cleanDiscount = Math.max(0, Math.round(discountAmount || 0));
    const grandTotal = Math.max(0, subtotal - cleanDiscount);
    const paymentSplit = calculatePaymentBreakdown(
      grandTotal,
      settings.Pencil_Fee,
      cleanDiscount,
      subtotal
    );

    return {
      starters,
      mainCourse,
      dayMeals,
      dayMealGroups,
      others,
      startersPerPlate,
      mainCoursePerPlate,
      perPlateTotal,
      hasFood,
      safeGuests,
      foodTotal,
      dayMealsTotal,
      otherDeptsTotal,
      subtotal,
      cleanDiscount,
      grandTotal,
      paymentSplit,
    };
  }, [shortlist, guestCount, discountAmount, settings.Pencil_Fee]);

  const buildPayloadItems = (): SelectionOrderItem[] => {
    const items: SelectionOrderItem[] = [];
    for (const item of shortlist) {
      const dept = inferDeptId(item);
      if (dept === 'day_meals') {
        items.push({
          department: 'day_meals',
          section: item.section || getDayMealSectionTitle(item),
          itemId: item.code,
          name: pickText('bn', item.title_bn, item.title_hi, item.title_en),
          unit: 'জন',
          unitPrice: item.base_price,
          qty: clampDayMealQty(item.qty || 25),
          note: item.note || '',
          ...(item.vegType ? { vegType: item.vegType } : {}),
        });
        continue;
      }
      if (item.customMenu && item.customMenu.dishesSnapshot.length > 0) {
        for (const dish of item.customMenu.dishesSnapshot) {
          items.push({
            department: 'food',
            section: dish.course === 'starters' ? 'সন্ধ্যার স্টার্টার' : 'মেইন কোর্স',
            itemId: dish.id,
            name: dish.name_bn,
            unit: 'per_plate',
            unitPrice: dish.rate_per_plate,
            qty: groups.safeGuests,
            note: '',
            vegType: dish.veg_type,
          });
        }
        continue;
      }
      items.push({
        department: dept,
        section:
          item.section ||
          (dept === 'food'
            ? isStarterFoodItem(item)
              ? 'সন্ধ্যার স্টার্টার'
              : 'মেইন কোর্স'
            : DEPT_LABELS_BN[dept] || dept),
        itemId: item.code,
        name: pickText('bn', item.title_bn, item.title_hi, item.title_en),
        unit: item.price_unit,
        unitPrice: item.base_price,
        qty: dept === 'food' ? groups.safeGuests : Math.max(1, Math.round(item.qty || 1)),
        note: item.note || '',
        ...(item.fishName ? { fishName: item.fishName } : {}),
        ...(item.cookStyle ? { cookStyle: item.cookStyle } : {}),
        ...(item.vegType ? { vegType: item.vegType } : {}),
      });
    }
    return items;
  };

  const handleSaveToSheet = async (mode: 'ESTIMATE' | 'ORDER_COPY') => {
    if (shortlist.length === 0) {
      onToast(
        lang === 'bn' ? 'অন্তত একটি পদ বা সেবা নির্বাচন করুন।' : 'Please select at least one item.',
        'error'
      );
      return;
    }

    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10);
    if (mode === 'ORDER_COPY') {
      if (!customerName.trim()) {
        onToast('কাস্টমারের নাম লিখুন।', 'error');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        onToast('সঠিক ১০ সংখ্যার মোবাইল নম্বর দিন।', 'error');
        return;
      }
      if (diffDaysIST(getTodayIST(), eventDate) < settings.Min_Advance_Days) {
        onToast(
          `অনুষ্ঠানের অন্তত ${toLocalDigits(settings.Min_Advance_Days, lang)} দিন আগে অর্ডার কপি করা যাবে।`,
          'error'
        );
        return;
      }
      if (groups.hasFood && guestCount < 150) {
        onToast('খাওয়াদাওয়ার অর্ডার কপির জন্য সর্বনিম্ন ১৫০ জন অতিথি আবশ্যক।', 'error');
        return;
      }
    }

    setSaving(true);
    try {
      const res = await saveSelectionOrder({
        customerName: customerName.trim() || 'সম্মানিত অতিথি',
        customerPhone: cleanPhone,
        customerAddress: customerAddress.trim(),
        executiveName: executiveName.trim(),
        eventDate,
        mode,
        guestCount: groups.safeGuests,
        discountAmount: groups.cleanDiscount,
        pencilFee: settings.Pencil_Fee,
        utr: utr.trim(),
        items: buildPayloadItems(),
      });

      if (!res.ok) {
        onToast(res.error || 'সেভ করা যায়নি।', 'error');
        return;
      }

      if (res.bookingId) setSavedBookingId(res.bookingId);
      if (res.savedAtIST) setSavedAtIST(res.savedAtIST);
      if (res.driveFileUrl) setSavedDriveUrl(res.driveFileUrl);
      setSavedOrders(listSavedSelectionOrders());

      if (res.isLocal) {
        onToast(
          `সংরক্ষিত হয়েছে (${res.bookingId}) — লোকাল ইতিহাসে রাখা হয়েছে।`
        );
      } else {
        onToast(
          res.driveFileUrl
            ? `অর্ডার কপি (${res.bookingId}) Google Drive-এ সেভ হয়েছে!`
            : `অর্ডার কপি (${res.bookingId}) সফলভাবে সেভ হয়েছে!`
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Zero third-party vendor details anywhere in customer WhatsApp share!
  const handleWhatsAppShare = () => {
    const lines: string[] = [
      `*${BRAND_NAMES.bn} — তাজা সিলেকশন ও এস্টিমেট শিট*`,
      getBrandTagline('bn', settings),
      `রেফারেন্স: ${previewBookingId}`,
      `তারিখ (IST): ${savedAtIST || liveIST}`,
      customerName ? `নাম: ${customerName}` : '',
      eventDate ? `অনুষ্ঠানের তারিখ: ${eventDate}` : '',
      '',
    ].filter(Boolean);

    if (groups.starters.length > 0) {
      lines.push(`*১. সন্ধ্যার স্টার্টার*`);
      groups.starters.forEach((s) =>
        lines.push(`• ${s.title_bn} — ₹${s.base_price}`)
      );
      lines.push(`স্টার্টার প্রতি প্লেট: ₹${groups.startersPerPlate}`);
      lines.push('');
    }

    if (groups.mainCourse.length > 0) {
      lines.push(`*২. মেইন কোর্স*`);
      groups.mainCourse.forEach((m) =>
        lines.push(
          `• ${m.fishName ? `${m.fishName} (${m.cookStyle})` : m.title_bn} — ₹${m.base_price}`
        )
      );
      lines.push(`মেইন কোর্স প্রতি প্লেট: ₹${groups.mainCoursePerPlate}`);
      lines.push('');
    }

    if (groups.hasFood) {
      lines.push(`*প্রতি প্লেট সর্বমোট:* ₹${groups.perPlateTotal}`);
      lines.push(
        `ফ্রি অন্তর্ভুক্ত (₹0): ${defaultInclusions.map((d) => d.name_bn).join(', ')}`
      );
      lines.push(
        `*মোট খাওয়াদাওয়া (${groups.safeGuests} জন):* ₹${groups.foodTotal.toLocaleString('en-IN')}`
      );
      lines.push('');
    }

    if (groups.dayMeals.length > 0) {
      lines.push(`*সকাল ও দুপুরের ঘরোয়া খাবার (২৫–৫০ জন)*`);
      groups.dayMealGroups.forEach((dg) => {
        lines.push(`_${dg.headingTitle}_`);
        dg.items.forEach((d) => {
          const safeQ = clampDayMealQty(d.qty || 25);
          lines.push(
            `• ${d.title_bn} (₹${d.base_price} × ${safeQ} জন) = ₹${(
              d.base_price * safeQ
            ).toLocaleString('en-IN')}`
          );
        });
      });
      lines.push(
        `*সকাল-দুপুরের খাবার মোট:* ₹${groups.dayMealsTotal.toLocaleString('en-IN')}`
      );
      lines.push('');
    }

    if (groups.others.length > 0) {
      lines.push(`*৩. অন্যান্য বিভাগ*`);
      groups.others.forEach((o) =>
        lines.push(
          `• ${o.title_bn} (${o.qty} × ₹${o.base_price}) = ₹${(
            o.base_price * o.qty
          ).toLocaleString('en-IN')}`
        )
      );
      lines.push(
        `*অন্যান্য বিভাগ মোট:* ₹${groups.otherDeptsTotal.toLocaleString('en-IN')}`
      );
      lines.push('');
    }

    if (groups.cleanDiscount > 0) {
      lines.push(`ছাড়: -₹${groups.cleanDiscount.toLocaleString('en-IN')}`);
    }
    lines.push(
      `*সর্বমোট আনুমানিক বিল:* ₹${groups.grandTotal.toLocaleString('en-IN')}`
    );
    lines.push(
      `৯০% ভিজিট পেমেন্ট: ₹${groups.paymentSplit.dueAtVisit.toLocaleString('en-IN')}`
    );
    lines.push(
      `১০% চূড়ান্ত বাকি (পেন্সিল বাদে): ₹${groups.paymentSplit.dueAtEnd.toLocaleString('en-IN')}`
    );
    lines.push('');
    lines.push('এক্সিকিউটিভ কোনো নগদ টাকা গ্রহণ করেন না।');

    const phone = String(settings.WhatsApp_Number ?? '').replace(/\D/g, '');
    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-4 pb-32">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-bold inline-flex items-center gap-1.5 text-[14px]"
        >
          <ArrowLeft className="w-4 h-4" />
          {lang === 'bn' ? 'ফিরে যান' : 'Back'}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddMore}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] font-bold inline-flex items-center gap-1.5 text-[13.5px]"
          >
            <Plus className="w-4 h-4" />
            {lang === 'bn' ? 'আরও পদ/সেবা' : 'Add Items'}
          </button>

          <button
            type="button"
            onClick={() => setShowHistory((s) => !s)}
            className="min-h-[44px] px-3 rounded-xl bg-white border border-[#DFCBB3] text-[#0D254C] font-bold inline-flex items-center gap-1.5 text-[13px]"
          >
            <History className="w-4 h-4 text-[#8B1E2D]" />
            <span>{toLocalDigits(savedOrders.length, lang)}</span>
            {showHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Recent Saved Orders History */}
      {showHistory && savedOrders.length > 0 && (
        <div className="no-print rounded-2xl bg-white border border-[#E5C99E] p-3.5 space-y-2 wedding-shadow">
          <h3 className="text-[14px] font-bold text-[#8B1E2D]">
            সাম্প্রতিক সংরক্ষিত এস্টিমেট / অর্ডার শিট
          </h3>
          <div className="divide-y divide-[#F4E9DA] max-h-56 overflow-y-auto">
            {savedOrders.map((ord) => (
              <div
                key={`${ord.bookingId}-${ord.savedAtIST}`}
                className="py-2 flex items-center justify-between gap-2 text-[13px]"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#0D254C] truncate">
                    {ord.bookingId} • {ord.customerName}
                  </p>
                  <p className="text-[12px] text-[#6E5D57]">
                    {ord.savedAtIST} • {ord.mode === 'ORDER_COPY' ? 'অর্ডার কপি' : 'এস্টিমেট'} •{' '}
                    {formatINR(ord.grandTotal, lang)}
                  </p>
                </div>
                {ord.driveFileUrl && (
                  <a
                    href={ord.driveFileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-[#EEF8F2] border border-[#1F8E4D]/30 text-[#176E3B] text-[12px] font-bold inline-flex items-center gap-1 shrink-0"
                  >
                    PDF <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable Fresh Selection & Estimate Sheet */}
      <article className="rounded-3xl bg-white border-2 border-[#C89B3C] overflow-hidden wedding-shadow-lg">
        {/* Sheet Brand Header */}
        <div className="bg-gradient-to-b from-[#FFF5E8] to-[#FFFFFF] border-b-2 border-[#C89B3C] p-5 text-center space-y-1.5">
          <div className="flex items-center justify-center gap-3">
            <ShubhokkhonLogo
              size={52}
              variant="print"
              logoUrl={settings.Logo_URL}
              lang={lang}
              alt="শুভক্ষণ"
            />
            <div className="text-left">
              <h2 className="text-3xl font-bold text-[#8B1E2D] font-serif-bn leading-snug">
                {BRAND_NAMES.bn}
              </h2>
              <p className="text-[12.5px] font-semibold text-[#6E5D57]">
                {getBrandTagline('bn', settings)}
              </p>
            </div>
          </div>
          <p className="text-[15px] font-bold text-[#0D254C] pt-1">
            তাজা সিলেকশন ও এস্টিমেট শিট (সকল ৬টি বিভাগ)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[12.5px] font-semibold text-[#6E5D57] pt-0.5">
            <span className="px-2.5 py-0.5 rounded-full bg-[#FBF1E4] border border-[#E5C99E] text-[#8B1E2D] font-bold">
              ID: {previewBookingId}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#8B1E2D]" />
              {savedAtIST || liveIST} (IST)
            </span>
          </div>
        </div>

        {/* Saved Drive PDF Confirmation Banner */}
        {savedBookingId && (
          <div className="mx-4 mt-4 rounded-2xl bg-[#EEF8F2] border border-[#1F8E4D] p-3.5 flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
            <div className="flex items-center gap-2 text-[#176E3B] font-bold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                সংরক্ষিত: {savedBookingId}{' '}
                {savedDriveUrl
                  ? '• Google Drive PDF প্রস্তুত'
                  : isLiveBackendConfigured()
                  ? '• Google Sheet-এ সেভ হয়েছে'
                  : '• লোকাল ইতিহাসে সেভ হয়েছে'}
              </span>
            </div>
            {savedDriveUrl && (
              <a
                href={savedDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3 rounded-xl bg-[#1F8E4D] text-white font-bold text-[13px] inline-flex items-center gap-1.5"
              >
                <FileCheck2 className="w-4 h-4" />
                Drive PDF খুলুন
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        {/* Metadata Inputs */}
        <div className="p-4 sm:p-5 border-b border-dashed border-[#DFCBB3] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
          <div>
            <label className="block text-[12px] font-bold text-[#6E5D57] mb-1">
              কাস্টমারের নাম
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="পূর্ণ নাম লিখুন"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFF9F2] border border-[#DFCBB3] font-semibold"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#6E5D57] mb-1">
              মোবাইল নম্বর (১০ সংখ্যা)
            </label>
            <input
              type="tel"
              maxLength={10}
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="৯৮XXXXXXXX"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFF9F2] border border-[#DFCBB3] font-semibold"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[12px] font-bold text-[#6E5D57] mb-1">
              ঠিকানা / এলাকা (কলকাতা)
            </label>
            <input
              type="text"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder="বাড়ির ঠিকানা ও ল্যান্ডমার্ক"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFF9F2] border border-[#DFCBB3] font-semibold"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#6E5D57] mb-1">
              অনুষ্ঠানের তারিখ (অর্ডার কপিতে {toLocalDigits(settings.Min_Advance_Days, lang)} দিন লক)
            </label>
            <input
              type="date"
              min={minEventDate}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFF9F2] border border-[#DFCBB3] font-semibold"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#6E5D57] mb-1">
              এক্সিকিউটিভের নাম
            </label>
            <input
              type="text"
              value={executiveName}
              onChange={(e) => setExecutiveName(e.target.value)}
              placeholder="হোম ভিজিট এক্সিকিউটিভ (ঐচ্ছিক)"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFF9F2] border border-[#DFCBB3] font-semibold"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#6E5D57] mb-1">
              অতিথি সংখ্যা (খাওয়াদাওয়ার জন্য সর্বনিম্ন ১৫০)
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGuestCount((g) => Math.max(150, g - 25))}
                className="no-print w-10 h-[42px] rounded-xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] flex items-center justify-center font-bold"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={150}
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(150, Number(e.target.value) || 150))}
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#FFF9F2] border border-[#C89B3C] text-center font-bold text-[#8B1E2D]"
              />
              <button
                type="button"
                onClick={() => setGuestCount((g) => g + 25)}
                className="no-print w-10 h-[42px] rounded-xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] flex items-center justify-center font-bold"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-bold text-[#6E5D57] mb-1">
                ছাড় (₹)
              </label>
              <input
                type="number"
                min={0}
                value={discountAmount || ''}
                onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value) || 0))}
                placeholder="0"
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFF9F2] border border-[#DFCBB3] font-semibold"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#6E5D57] mb-1">
                UTR / Ref
              </label>
              <input
                type="text"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="ঐচ্ছিক"
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFF9F2] border border-[#DFCBB3] font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="p-4 sm:p-5 space-y-5">
          {shortlist.length === 0 ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-[15.5px] font-semibold text-[#6E5D57]">
                এখনও কোনো পদ বা সেবা নির্বাচন করা হয়নি।
              </p>
              <button
                type="button"
                onClick={onAddMore}
                className="no-print min-h-[46px] px-5 rounded-xl bg-[#8B1E2D] text-white font-bold inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                মেনু ও রেট কার্ড দেখুন
              </button>
            </div>
          ) : (
            <>
              {/* 1. Evening Starters */}
              {groups.starters.length > 0 && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between border-b border-[#C89B3C] pb-1">
                    <h3 className="text-[16px] font-bold text-[#8B1E2D]">
                      ১. সন্ধ্যার স্টার্টার
                    </h3>
                    <span className="text-[14px] font-bold text-[#8B1E2D]">
                      {formatINR(groups.startersPerPlate, lang)} / প্লেট
                    </span>
                  </div>
                  <div className="divide-y divide-dotted divide-[#DFCBB3]">
                    {groups.starters.map((item) => (
                      <div key={item.code} className="py-2 flex items-center justify-between gap-2 text-[14px]">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0D254C] truncate">
                            {pickText(lang, item.title_bn, item.title_hi, item.title_en)}
                          </p>
                          <p className="text-[11.5px] text-[#6E5D57]">{item.code}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold text-[#8B1E2D]">
                            {formatINR(item.base_price, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.code)}
                            className="no-print w-7 h-7 rounded-lg bg-[#FDF1F0] text-[#B3261E] inline-flex items-center justify-center"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 2. Main Course */}
              {groups.mainCourse.length > 0 && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between border-b border-[#C89B3C] pb-1">
                    <h3 className="text-[16px] font-bold text-[#8B1E2D]">
                      ২. মেইন কোর্স
                    </h3>
                    <span className="text-[14px] font-bold text-[#8B1E2D]">
                      {formatINR(groups.mainCoursePerPlate, lang)} / প্লেট
                    </span>
                  </div>
                  <div className="divide-y divide-dotted divide-[#DFCBB3]">
                    {groups.mainCourse.map((item) => (
                      <div key={item.code} className="py-2 flex items-center justify-between gap-2 text-[14px]">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0D254C] flex flex-wrap items-center gap-1.5">
                            <span>
                              {item.fishName && item.cookStyle
                                ? `${item.fishName} — ${item.cookStyle}`
                                : pickText(lang, item.title_bn, item.title_hi, item.title_en)}
                            </span>
                            {(item.isReadyMadePlate || /^(PV|NV)-0\d$/i.test(item.code)) && (
                              <span className="px-2 py-0.5 rounded-full bg-[#FFF5DE] border border-[#C89B3C] text-[#8B1E2D] text-[10.5px] font-bold">
                                প্যাকেজ প্লেট
                              </span>
                            )}
                          </p>
                          <p className="text-[11.5px] text-[#6E5D57]">
                            {item.section || item.code}
                            {item.customMenu ? ` • ${item.customMenu.dishesSnapshot.length} পদ` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold text-[#8B1E2D]">
                            {formatINR(item.base_price, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.code)}
                            className="no-print w-7 h-7 rounded-lg bg-[#FDF1F0] text-[#B3261E] inline-flex items-center justify-center"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Food Summary + 7 Auto-Included Free Badge */}
              {groups.hasFood && (
                <div className="rounded-2xl bg-[#FFF5E8] border border-[#C89B3C] p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-[15px] font-bold text-[#0D254C]">
                    <span>প্রতি প্লেট সর্বমোট</span>
                    <span className="text-[#8B1E2D]">{formatINR(groups.perPlateTotal, lang)}</span>
                  </div>
                  <div className="rounded-xl bg-[#EEF8F2] border border-[#1F8E4D]/30 px-3 py-1.5 text-[12px] text-[#176E3B]">
                    <strong>৭টি ফ্রি অন্তর্ভুক্ত (₹0):</strong>{' '}
                    {defaultInclusions.map((inc) => inc.name_bn).join(' • ')}
                  </div>
                  <div className="flex items-center justify-between text-[16px] font-bold text-[#8B1E2D] pt-1 border-t border-dotted border-[#C89B3C]">
                    <span>
                      মোট খাওয়াদাওয়া ({toLocalDigits(groups.safeGuests, lang)} জন)
                    </span>
                    <span>{formatINR(groups.foodTotal, lang)}</span>
                  </div>
                </div>
              )}

              {/* Dedicated Section: Morning Breakfast & Daytime Homestyle Meals (25–50 Guests, NO DF-01..DF-07 auto-add) */}
              {groups.dayMeals.length > 0 && (
                <section className="space-y-3 rounded-2xl bg-[#FFFDF5] border-2 border-[#C89B3C] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C89B3C] pb-2">
                    <div className="flex items-center gap-2">
                      <Sun className="w-4.5 h-4.5 text-[#8B1E2D] shrink-0" />
                      <div>
                        <h3 className="text-[16px] font-bold text-[#8B1E2D] leading-snug">
                          সকাল ও দুপুরের ঘরোয়া খাবার (২৫–৫০ জন)
                        </h3>
                        <p className="text-[11.5px] text-[#6E5D57]">
                          মূল ১৫০ জনের মেনু থেকে আলাদা হিসাব • প্রতি প্যাকেজে ২৫–৫০ জন
                        </p>
                      </div>
                    </div>
                    <span className="text-[15px] font-bold text-[#8B1E2D]">
                      {formatINR(groups.dayMealsTotal, lang)}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {groups.dayMealGroups.map((dg) => (
                      <div key={dg.headingTitle} className="space-y-1.5">
                        <h4 className="text-[13px] font-bold text-[#6B4212] bg-[#FFF5E8] border border-[#E5C99E] rounded-lg px-2.5 py-1">
                          {dg.headingTitle}
                        </h4>
                        <div className="divide-y divide-dotted divide-[#DFCBB3] px-1">
                          {dg.items.map((item) => {
                            const safeQty = clampDayMealQty(item.qty || 25);
                            const lineTotal = item.base_price * safeQty;
                            return (
                              <div
                                key={item.code}
                                className="py-2 flex flex-wrap items-center justify-between gap-2 text-[13.5px]"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="font-semibold text-[#0D254C]">
                                    {pickText(lang, item.title_bn, item.title_hi, item.title_en)}
                                  </p>
                                  <p className="text-[11.5px] text-[#6E5D57]">
                                    {item.code} • {formatINR(item.base_price, lang)} ×{' '}
                                    {toLocalDigits(safeQty, lang)} জন
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <div className="no-print inline-flex items-center rounded-lg border border-[#1F8E4D] bg-white overflow-hidden">
                                    <button
                                      type="button"
                                      disabled={safeQty <= 25}
                                      onClick={() =>
                                        onUpdateQty(item.code, Math.max(25, safeQty - 1))
                                      }
                                      className="w-7 h-7 flex items-center justify-center bg-[#EEF8F2] text-[#176E3B] disabled:opacity-40"
                                      aria-label="Decrease guests"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <input
                                      type="number"
                                      min={25}
                                      max={50}
                                      value={safeQty}
                                      onChange={(e) => {
                                        const parsed = Number(e.target.value);
                                        if (!Number.isFinite(parsed)) return;
                                        onUpdateQty(item.code, clampDayMealQty(parsed));
                                      }}
                                      className="w-11 h-7 text-center text-[12.5px] font-bold text-[#0D254C] border-x border-[#1F8E4D]/25 focus:outline-none"
                                      aria-label="Day meal guest count"
                                    />
                                    <button
                                      type="button"
                                      disabled={safeQty >= 50}
                                      onClick={() =>
                                        onUpdateQty(item.code, Math.min(50, safeQty + 1))
                                      }
                                      className="w-7 h-7 flex items-center justify-center bg-[#1F8E4D] text-white disabled:opacity-40"
                                      aria-label="Increase guests"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>
                                  <span className="min-w-[74px] text-right font-bold text-[#8B1E2D]">
                                    = {formatINR(lineTotal, lang)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onRemoveItem(item.code)}
                                    className="no-print w-7 h-7 rounded-lg bg-[#FDF1F0] text-[#B3261E] inline-flex items-center justify-center"
                                    aria-label="Remove item"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 3. Other Departments */}
              {groups.others.length > 0 && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between border-b border-[#C89B3C] pb-1">
                    <h3 className="text-[16px] font-bold text-[#8B1E2D]">
                      ৩. অন্যান্য বিভাগ
                    </h3>
                    <span className="text-[14px] font-bold text-[#8B1E2D]">
                      {formatINR(groups.otherDeptsTotal, lang)}
                    </span>
                  </div>
                  <div className="divide-y divide-dotted divide-[#DFCBB3]">
                    {groups.others.map((item) => {
                      const deptId = inferDeptId(item);
                      const step = item.price_unit === 'per_sqft' ? 100 : 1;
                      const lineTotal = item.base_price * Math.max(1, item.qty);
                      return (
                        <div
                          key={item.code}
                          className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-[14px]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[#0D254C]">
                              {pickText(lang, item.title_bn, item.title_hi, item.title_en)}
                            </p>
                            <p className="text-[11.5px] text-[#6E5D57]">
                              {DEPT_LABELS_BN[deptId] || deptId} • {formatINR(item.base_price, lang)}{' '}
                              {formatUnitLabel(item.price_unit, lang)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="no-print inline-flex items-center rounded-lg border border-[#C89B3C] bg-[#FFF9F2] overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQty(item.code, Math.max(0, item.qty - step))
                                }
                                className="w-7 h-7 flex items-center justify-center text-[#8B1E2D]"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="min-w-[26px] text-center text-[13px] font-bold">
                                {toLocalDigits(item.qty, lang)}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.code, item.qty + step)}
                                className="w-7 h-7 flex items-center justify-center bg-[#8B1E2D] text-white"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="min-w-[72px] text-right font-bold text-[#8B1E2D]">
                              {formatINR(lineTotal, lang)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.code)}
                              className="no-print w-7 h-7 rounded-lg bg-[#FDF1F0] text-[#B3261E] inline-flex items-center justify-center"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Grand Total & 90% + 10% Split */}
              <div className="rounded-2xl bg-[#8B1E2D] text-[#FFF9F2] p-4 space-y-2">
                {groups.cleanDiscount > 0 && (
                  <div className="flex items-center justify-between text-[13.5px] text-[#F5D996]">
                    <span>উপমোট: {formatINR(groups.subtotal, lang)}</span>
                    <span>ছাড়: -{formatINR(groups.cleanDiscount, lang)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[20px] font-bold">
                  <span>সর্বমোট আনুমানিক বিল</span>
                  <span className="text-[#F5D996]">{formatINR(groups.grandTotal, lang)}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/20 text-[12px]">
                  <div>
                    <p className="text-[#F5D996]">পেন্সিল অগ্রিম</p>
                    <p className="font-bold text-[14px]">
                      {formatINR(groups.paymentSplit.pencilFee, lang)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#F5D996]">ভিজিটে ৯০%</p>
                    <p className="font-bold text-[14px]">
                      {formatINR(groups.paymentSplit.dueAtVisit, lang)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#F5D996]">শেষে বাকি</p>
                    <p className="font-bold text-[14px]">
                      {formatINR(groups.paymentSplit.dueAtEnd, lang)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Zero Cash Notice */}
              <div className="rounded-xl bg-[#FFF5DE] border border-[#C89B3C] px-3 py-2 flex items-center gap-2 text-[12.5px] font-semibold text-[#0D254C]">
                <ShieldAlert className="w-4 h-4 text-[#8B1E2D] shrink-0" />
                <span>এক্সিকিউটিভ কোনো নগদ টাকা গ্রহণ করেন না • সকল পেমেন্ট অ্যাপের মাধ্যমে ডিজিটাল</span>
              </div>
            </>
          )}
        </div>
      </article>

      {/* Primary Sheet Actions */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[48px] px-4 rounded-2xl bg-white border-2 border-[#C89B3C] text-[#8B1E2D] font-bold text-[14.5px] inline-flex items-center justify-center gap-2"
        >
          <Printer className="w-4 h-4" />
          প্রিন্ট / PDF সেভ করুন
        </button>

        <button
          type="button"
          onClick={handleWhatsAppShare}
          className="min-h-[48px] px-4 rounded-2xl bg-[#1F8E4D] hover:bg-[#176E3B] text-white font-bold text-[14.5px] inline-flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp শেয়ার
        </button>

        <button
          type="button"
          disabled={saving || shortlist.length === 0}
          onClick={() => handleSaveToSheet('ORDER_COPY')}
          className="sm:col-span-2 min-h-[52px] px-5 rounded-2xl bg-[#8B1E2D] hover:bg-[#6E1622] disabled:opacity-50 text-white font-bold text-[15.5px] inline-flex items-center justify-center gap-2 shadow-lg"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileCheck2 className="w-5 h-5" />}
          অর্ডার কপিতে যুক্ত করুন ও Drive-এ সেভ করুন
        </button>

        <button
          type="button"
          disabled={saving || shortlist.length === 0}
          onClick={() => handleSaveToSheet('ESTIMATE')}
          className="sm:col-span-2 min-h-[44px] px-4 rounded-xl bg-[#FBF1E4] border border-[#C89B3C] disabled:opacity-50 text-[#8B1E2D] font-bold text-[14px] inline-flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          শুধু এস্টিমেট হিসেবে সেভ করুন (১০ দিনের লক ছাড়াই)
        </button>
      </div>
    </div>
  );
}
