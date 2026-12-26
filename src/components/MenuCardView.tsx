import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Home as HomeIcon,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Sparkles,
  Video,
} from 'lucide-react';
import {
  BRAND_NAMES,
  formatUnitLabel,
  getBrandTagline,
  pickText,
} from '../i18n/translations';
import type {
  AppSettings,
  CustomMenuSelection,
  DietaryMode,
  DynamicCatalogState,
  Language,
  MenuCourseKey,
  RateCardDepartment,
  RateCardHeading,
  RateCardItem,
  ShortlistItem,
} from '../types';
import { formatINR, toLocalDigits } from '../utils/dateIST';
import {
  DepartmentIcon,
  DietaryDot,
  mapDepartmentToCategory,
  normalizeDriveImageUrl,
  normalizeYouTubeEmbedUrl,
} from '../utils/media';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface MenuCardViewProps {
  lang: Language;
  settings: AppSettings;
  catalog: DynamicCatalogState;
  initialDeptId?: string;
  shortlist: ShortlistItem[];
  onUpdateShortlistItem: (item: RateCardItem, dept: RateCardDepartment, qty: number) => void;
  onSaveFoodMenuPlate?: (selection: CustomMenuSelection) => void;
  onGoToShortlist?: () => void;
  onBack?: () => void;
  /** Compact mode when embedded inside Executive Order Drawer */
  compact?: boolean;
}

export function MenuCardView({
  lang,
  settings,
  catalog,
  initialDeptId,
  shortlist,
  onUpdateShortlistItem,
  onSaveFoodMenuPlate,
  onGoToShortlist,
  onBack,
  compact = false,
}: MenuCardViewProps) {
  const activeDepts = useMemo(
    () =>
      [...catalog.departments]
        .filter((d) => d.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [catalog.departments]
  );

  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    initialDeptId && activeDepts.some((d) => d.id === initialDeptId)
      ? initialDeptId
      : activeDepts[0]?.id || 'food'
  );

  // Catering Veg / Non-Veg state
  const existingFoodMenu = shortlist.find((s) => s.code === 'FD-MENU')?.customMenu;
  const [dietaryMode, setDietaryMode] = useState<DietaryMode>(
    existingFoodMenu?.dietaryMode || 'nonveg'
  );
  const [nonVegSubFilter, setNonVegSubFilter] = useState<'all' | 'nonveg_only'>('all');
  const [guestCount, setGuestCount] = useState<number>(existingFoodMenu?.guestCount || 200);
  const [selectedDishIds, setSelectedDishIds] = useState<Set<string>>(
    () => new Set(existingFoodMenu?.selectedDishIds || [])
  );

  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [printBookletMode, setPrintBookletMode] = useState(false);

  const currentDept =
    activeDepts.find((d) => d.id === selectedDeptId) || activeDepts[0];
  const isFoodDept = Boolean(currentDept?.is_catering || currentDept?.id === 'food');

  // Map shortlist quantities by item code for non-food departments
  const shortlistQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of shortlist) {
      map.set(s.code, s.qty);
    }
    return map;
  }, [shortlist]);

  // Visible headings for active department
  const deptHeadings = useMemo(() => {
    if (!currentDept) return [];
    return [...catalog.headings]
      .filter((h) => h.department_id === currentDept.id && h.is_active)
      .sort((a, b) => a.sort_order - b.sort_order)
      .filter((h) => {
        if (!isFoodDept) return true;
        if (dietaryMode === 'veg' && h.veg_rule === 'nonveg_only') return false;
        return true;
      });
  }, [catalog.headings, currentDept, isFoodDept, dietaryMode]);

  // Helper to get visible items inside a heading
  const getHeadingItems = (heading: RateCardHeading): RateCardItem[] => {
    return [...catalog.items]
      .filter((i) => i.heading_id === heading.id && i.is_active)
      .sort((a, b) => a.sort_order - b.sort_order)
      .filter((i) => {
        if (!isFoodDept) return true;
        if (dietaryMode === 'veg') return i.veg_type !== 'nonveg';
        if (nonVegSubFilter === 'nonveg_only') return i.veg_type === 'nonveg';
        return true;
      });
  };

  // Food plate calculator — strictly excludes Non-Veg dishes in Veg mode!
  const foodStats = useMemo(() => {
    const allFoodItems = catalog.items.filter(
      (i) => i.department_id === 'food' && i.is_active
    );
    const eligibleSelected = allFoodItems.filter((i) => {
      if (!selectedDishIds.has(i.id)) return false;
      if (dietaryMode === 'veg' && i.veg_type === 'nonveg') return false;
      return true;
    });
    const perPlateTotal = eligibleSelected.reduce((sum, i) => sum + i.price, 0);
    const safeGuests = Math.max(10, Math.round(guestCount || 200));
    return {
      dishes: eligibleSelected,
      count: eligibleSelected.length,
      perPlateTotal,
      safeGuests,
      grandTotal: perPlateTotal * safeGuests,
    };
  }, [catalog.items, selectedDishIds, dietaryMode, guestCount]);

  const toggleFoodDish = (dishId: string) => {
    setSelectedDishIds((prev) => {
      const next = new Set(prev);
      if (next.has(dishId)) next.delete(dishId);
      else next.add(dishId);
      return next;
    });
  };

  const handleSaveFoodPlate = () => {
    if (!onSaveFoodMenuPlate || foodStats.count === 0) return;
    const selection: CustomMenuSelection = {
      dietaryMode,
      guestCount: foodStats.safeGuests,
      selectedDishIds: foodStats.dishes.map((d) => d.id),
      dishesSnapshot: foodStats.dishes.map((d) => ({
        id: d.id,
        name_bn: d.title_bn,
        name_hi: d.title_hi,
        name_en: d.title_en,
        veg_type: d.veg_type || 'veg',
        course: (d.heading_id.replace(/^food-/, '') as MenuCourseKey) || 'starters',
        rate_per_plate: d.price,
      })),
      perPlateTotal: foodStats.perPlateTotal,
    };
    onSaveFoodMenuPlate(selection);
  };

  const handlePrintFullBooklet = () => {
    setPrintBookletMode(true);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setPrintBookletMode(false), 500);
    }, 120);
  };

  // Printable Full Rate-Card Booklet view
  if (printBookletMode) {
    return (
      <div className="bg-white text-[#2B211E] p-6 space-y-6">
        <div className="text-center border-b-2 border-[#C89B3C] pb-4 space-y-2">
          <div className="flex items-center justify-center gap-3">
            <ShubhokkhonLogo size={54} variant="print" logoUrl={settings.Logo_URL} alt={BRAND_NAMES[lang]} />
            <h1 className="text-3xl font-bold text-[#8B1E2D] font-serif-bn leading-relaxed">
              {BRAND_NAMES[lang]}
            </h1>
          </div>
          <p className="text-[14px] text-[#6E5D57]">{getBrandTagline(lang, settings)}</p>
          <p className="text-[12px] font-semibold text-[#8B1E2D]">
            {lang === 'bn'
              ? 'সম্পূর্ণ হোটেল-স্টাইল রেট কার্ড পুস্তিকা • একক ব্যানার শুভক্ষণ'
              : lang === 'hi'
              ? 'संपूर्ण रेट कार्ड पुस्तिका • शुभक्षण'
              : 'Complete Hotel-Style Rate Card Booklet • Shubhokkhon'}
          </p>
        </div>

        {activeDepts.map((dept) => {
          const hs = [...catalog.headings]
            .filter((h) => h.department_id === dept.id && h.is_active)
            .sort((a, b) => a.sort_order - b.sort_order);
          return (
            <section key={dept.id} className="break-inside-avoid-page space-y-3">
              <h2 className="text-[20px] font-bold text-[#8B1E2D] border-b border-[#C89B3C] pb-1">
                {pickText(lang, dept.title_bn, dept.title_hi, dept.title_en)}
              </h2>
              {hs.map((h, hIdx) => {
                const rows = [...catalog.items]
                  .filter((i) => i.heading_id === h.id && i.is_active)
                  .sort((a, b) => a.sort_order - b.sort_order);
                if (rows.length === 0) return null;
                return (
                  <div key={h.id} className="space-y-1 pl-1">
                    <h3 className="text-[15px] font-bold text-[#2B211E]">
                      {toLocalDigits(hIdx + 1, lang)}. {pickText(lang, h.title_bn, h.title_hi, h.title_en)}
                    </h3>
                    {rows.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-baseline justify-between gap-2 text-[13.5px] border-b border-dotted border-[#DFCBB3] py-1"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          {it.veg_type && <DietaryDot type={it.veg_type} size={12} />}
                          <span className="font-medium">
                            {pickText(lang, it.title_bn, it.title_hi, it.title_en)}
                          </span>
                        </div>
                        <span className="font-bold text-[#8B1E2D] shrink-0">
                          {formatINR(it.price, lang)} {formatUnitLabel(it.unit, lang)}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`${compact ? 'space-y-3' : 'space-y-4 pb-36'}`}>
      {/* Header Row (when not compact) */}
      {!compact && (
        <div className="flex items-center justify-between gap-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-bold inline-flex items-center gap-1.5 text-[14.5px]"
            >
              <HomeIcon className="w-4 h-4" />
              {lang === 'bn' ? 'হোম' : lang === 'hi' ? 'होम' : 'Home'}
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={handlePrintFullBooklet}
            className="no-print min-h-[44px] px-3.5 rounded-xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] font-bold inline-flex items-center gap-1.5 text-[13.5px]"
          >
            <Printer className="w-4 h-4" />
            {lang === 'bn'
              ? 'রেট কার্ড প্রিন্ট'
              : lang === 'hi'
              ? 'रेट कार्ड प्रिंट'
              : 'Print Booklet'}
          </button>
        </div>
      )}

      {/* Switchable Hotel-Menu-Card Department Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {activeDepts.map((dept) => {
          const isSelected = dept.id === currentDept?.id;
          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => {
                setSelectedDeptId(dept.id);
                setExpandedItemId(null);
              }}
              className={`min-h-[46px] px-3.5 rounded-2xl border-2 text-[14px] font-bold whitespace-nowrap inline-flex items-center gap-2 transition-all shrink-0 ${
                isSelected
                  ? 'bg-[#8B1E2D] border-[#8B1E2D] text-[#FFF9F2] shadow-sm'
                  : 'bg-white border-[#E5C99E] text-[#2B211E] hover:border-[#C89B3C]'
              }`}
            >
              <DepartmentIcon icon={dept.icon} className="w-4 h-4 shrink-0" />
              <span>{pickText(lang, dept.title_bn, dept.title_hi, dept.title_en)}</span>
            </button>
          );
        })}
      </div>

      {/* Department Banner */}
      {currentDept && (
        <div className="rounded-2xl bg-white border-2 border-[#C89B3C] p-4 alpana-border wedding-shadow flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#8B1E2D] leading-snug">
              {pickText(lang, currentDept.title_bn, currentDept.title_hi, currentDept.title_en)}
            </h2>
            <p className="text-[13.5px] sm:text-[14.5px] text-[#6E5D57] mt-0.5 leading-snug">
              {pickText(lang, currentDept.subtitle_bn, currentDept.subtitle_hi, currentDept.subtitle_en)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] flex items-center justify-center shrink-0">
            <DepartmentIcon icon={currentDept.icon} className="w-5 h-5" />
          </div>
        </div>
      )}

      {/* Catering Dietary Toggle (Veg / Non-Veg) */}
      {isFoodDept && (
        <div className="rounded-2xl bg-white border border-[#E5C99E] p-3.5 space-y-3 wedding-shadow">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setDietaryMode('veg');
                setNonVegSubFilter('all');
              }}
              className={`min-h-[50px] px-3 rounded-xl border-2 font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-all ${
                dietaryMode === 'veg'
                  ? 'bg-[#EEF8F2] border-[#1F8E4D] text-[#176E3B]'
                  : 'bg-[#FFF9F2] border-[#DFCBB3] text-[#6E5D57]'
              }`}
            >
              <DietaryDot type="veg" size={16} />
              <span>
                {lang === 'bn' ? 'নিরামিষ' : lang === 'hi' ? 'शाकाहारी' : 'Veg Only'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDietaryMode('nonveg')}
              className={`min-h-[50px] px-3 rounded-xl border-2 font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-all ${
                dietaryMode === 'nonveg'
                  ? 'bg-[#FDF1F0] border-[#B3261E] text-[#B3261E]'
                  : 'bg-[#FFF9F2] border-[#DFCBB3] text-[#6E5D57]'
              }`}
            >
              <DietaryDot type="nonveg" size={16} />
              <span>
                {lang === 'bn' ? 'আমিষ' : lang === 'hi' ? 'मांसाहारी' : 'Non-Veg'}
              </span>
            </button>
          </div>

          {dietaryMode === 'nonveg' && (
            <div className="flex items-center gap-2 text-[13px]">
              <button
                type="button"
                onClick={() => setNonVegSubFilter('all')}
                className={`min-h-[34px] px-3 rounded-full font-bold border ${
                  nonVegSubFilter === 'all'
                    ? 'bg-[#8B1E2D] border-[#8B1E2D] text-white'
                    : 'bg-white border-[#DFCBB3] text-[#6E5D57]'
                }`}
              >
                {lang === 'bn' ? 'সব পদ' : lang === 'hi' ? 'सभी व्यंजन' : 'All Dishes'}
              </button>
              <button
                type="button"
                onClick={() => setNonVegSubFilter('nonveg_only')}
                className={`min-h-[34px] px-3 rounded-full font-bold border ${
                  nonVegSubFilter === 'nonveg_only'
                    ? 'bg-[#B3261E] border-[#B3261E] text-white'
                    : 'bg-white border-[#DFCBB3] text-[#B3261E]'
                }`}
              >
                {lang === 'bn' ? 'শুধু আমিষ' : lang === 'hi' ? 'सिर्फ मांसाहारी' : 'Non-Veg Only'}
              </button>
            </div>
          )}

          {/* Guest Count Stepper for Catering */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-dotted border-[#DFCBB3]">
            <span className="text-[14.5px] font-semibold text-[#2B211E]">
              {lang === 'bn' ? 'মোট অতিথি সংখ্যা:' : lang === 'hi' ? 'कुल मेहमान:' : 'Guest Count:'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGuestCount((g) => Math.max(20, g - 25))}
                className="w-9 h-9 rounded-lg bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] flex items-center justify-center font-bold"
                aria-label="Decrease guests"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={10}
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(10, Number(e.target.value) || 50))}
                className="w-16 h-9 rounded-lg border border-[#C89B3C] text-center font-bold text-[15px] text-[#8B1E2D]"
              />
              <button
                type="button"
                onClick={() => setGuestCount((g) => g + 25)}
                className="w-9 h-9 rounded-lg bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] flex items-center justify-center font-bold"
                aria-label="Increase guests"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Numbered Hotel-Menu-Card Headings & Rows */}
      <div className="space-y-4">
        {deptHeadings.map((heading, hIdx) => {
          const rows = getHeadingItems(heading);
          if (rows.length === 0) return null;
          return (
            <section
              key={heading.id}
              className="rounded-2xl bg-white border border-[#E5C99E] overflow-hidden wedding-shadow"
            >
              {/* Classic Heading Header */}
              <div className="bg-[#FFF5E8] border-b border-[#E5C99E] px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-[#8B1E2D] leading-snug">
                    <span className="text-[#C89B3C] mr-1.5">
                      {toLocalDigits(hIdx + 1, lang)}.
                    </span>
                    {pickText(lang, heading.title_bn, heading.title_hi, heading.title_en)}
                  </h3>
                  {heading.subtitle_bn && (
                    <p className="text-[12.5px] text-[#6E5D57] mt-0.5">{heading.subtitle_bn}</p>
                  )}
                </div>
                <span className="text-[12px] font-bold text-[#8B1E2D] bg-white border border-[#E5C99E] px-2.5 py-0.5 rounded-full shrink-0">
                  {toLocalDigits(rows.length, lang)}
                </span>
              </div>

              {/* Menu Rows with Dotted Leader Dividers */}
              <div className="divide-y divide-dotted divide-[#DFCBB3]">
                {rows.map((item) => {
                  const isFoodSelected = isFoodDept && selectedDishIds.has(item.id);
                  const qty = !isFoodDept ? shortlistQtyMap.get(item.code) || 0 : 0;
                  const isExpanded = expandedItemId === item.id;
                  const embedUrl = item.video_url ? normalizeYouTubeEmbedUrl(item.video_url) : '';
                  const imgUrl = item.image_url ? normalizeDriveImageUrl(item.image_url) : '';
                  const hasDetails = Boolean(
                    item.meta_bn ||
                      item.inclusions_bn?.length ||
                      item.exclusions_bn?.length ||
                      imgUrl ||
                      embedUrl
                  );

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 sm:p-4 transition-colors ${
                        isFoodSelected || qty > 0 ? 'bg-[#FFFBF3]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        {/* Left Info */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start gap-2">
                            {item.veg_type && (
                              <span className="mt-1 shrink-0">
                                <DietaryDot type={item.veg_type} size={15} />
                              </span>
                            )}
                            <div className="min-w-0">
                              <h4 className="text-[15.5px] sm:text-[16px] font-bold text-[#2B211E] leading-snug">
                                {pickText(lang, item.title_bn, item.title_hi, item.title_en)}
                              </h4>
                              {(item.badge_bn || embedUrl) && (
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                  {item.badge_bn && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FBF1E4] border border-[#E5C99E] text-[#8B1E2D] text-[11px] font-bold">
                                      <Sparkles className="w-3 h-3" />
                                      {pickText(lang, item.badge_bn, item.badge_hi, item.badge_en)}
                                    </span>
                                  )}
                                  {embedUrl && !item.badge_bn && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EEF8F2] border border-[#1F8E4D]/30 text-[#176E3B] text-[11px] font-bold">
                                      <Video className="w-3 h-3" />
                                      {lang === 'bn' ? 'ভিডিও আছে' : 'Video'}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {(item.desc_bn || item.desc_en) && (
                            <p className="text-[13.5px] text-[#6E5D57] leading-snug pl-0.5">
                              {pickText(lang, item.desc_bn, item.desc_hi, item.desc_en)}
                            </p>
                          )}

                          {hasDetails && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedItemId(isExpanded ? null : item.id)
                              }
                              className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#8B1E2D] pt-0.5"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="w-3.5 h-3.5" />
                                  {lang === 'bn' ? 'কম দেখুন' : 'Hide details'}
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-3.5 h-3.5" />
                                  {lang === 'bn' ? 'বিস্তারিত দেখুন' : 'Details / Media'}
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {/* Right Price + Unit + Stepper */}
                        <div className="shrink-0 flex flex-col items-end gap-2 text-right">
                          <div>
                            <p className="text-[16px] sm:text-[17px] font-bold text-[#8B1E2D] leading-tight">
                              {formatINR(item.price, lang)}
                            </p>
                            <p className="text-[11.5px] font-medium text-[#6E5D57]">
                              {formatUnitLabel(item.unit, lang)}
                            </p>
                          </div>

                          {isFoodDept ? (
                            <button
                              type="button"
                              onClick={() => toggleFoodDish(item.id)}
                              className={`min-h-[38px] px-3.5 rounded-xl font-bold text-[13.5px] border-2 transition-all inline-flex items-center gap-1 ${
                                isFoodSelected
                                  ? 'bg-[#1F8E4D] border-[#1F8E4D] text-white'
                                  : 'bg-[#FFF9F2] border-[#C89B3C] text-[#8B1E2D]'
                              }`}
                            >
                              {isFoodSelected ? (
                                <>✓ {lang === 'bn' ? 'নেওয়া হয়েছে' : 'Added'}</>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  {lang === 'bn' ? 'যোগ করুন' : 'Add'}
                                </>
                              )}
                            </button>
                          ) : qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => currentDept && onUpdateShortlistItem(item, currentDept, 1)}
                              className="min-h-[38px] px-3.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FBF1E4] border-2 border-[#C89B3C] text-[#8B1E2D] font-bold text-[13.5px] inline-flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              {lang === 'bn' ? 'নিন' : 'Add'}
                            </button>
                          ) : (
                            <div className="flex flex-col items-end gap-1">
                              <div className="inline-flex items-center rounded-xl border-2 border-[#8B1E2D] bg-white overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() =>
                                    currentDept &&
                                    onUpdateShortlistItem(
                                      item,
                                      currentDept,
                                      item.unit === 'per_sqft' ? Math.max(0, qty - 100) : Math.max(0, qty - 1)
                                    )
                                  }
                                  className="w-8 h-8 flex items-center justify-center bg-[#FBF1E4] text-[#8B1E2D] font-bold"
                                  aria-label="Decrease"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="min-w-[30px] px-1.5 text-center text-[13.5px] font-bold text-[#2B211E]">
                                  {toLocalDigits(qty, lang)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    currentDept &&
                                    onUpdateShortlistItem(
                                      item,
                                      currentDept,
                                      item.unit === 'per_sqft' ? qty + 100 : qty + 1
                                    )
                                  }
                                  className="w-8 h-8 flex items-center justify-center bg-[#8B1E2D] text-white font-bold"
                                  aria-label="Increase"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="text-[11.5px] font-bold text-[#176E3B]">
                                = {formatINR(item.price * qty, lang)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expandable Details & Media (Drive Image / Unlisted YouTube) */}
                      {isExpanded && hasDetails && (
                        <div className="mt-3 pt-3 border-t border-dashed border-[#DFCBB3] space-y-2.5 text-[13.5px]">
                          {item.meta_bn && (
                            <p className="inline-block px-2.5 py-1 rounded-lg bg-[#FBF1E4] text-[#8B1E2D] font-semibold text-[12.5px]">
                              {item.meta_bn}
                            </p>
                          )}
                          {item.inclusions_bn && item.inclusions_bn.length > 0 && (
                            <div>
                              <p className="font-bold text-[#176E3B]">
                                {lang === 'bn' ? 'যা থাকছে:' : 'Includes:'}
                              </p>
                              <ul className="list-disc pl-5 text-[#2B211E] space-y-0.5">
                                {item.inclusions_bn.map((inc, idx) => (
                                  <li key={idx}>{inc}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {item.exclusions_bn && item.exclusions_bn.length > 0 && (
                            <div>
                              <p className="font-bold text-[#B3261E]">
                                {lang === 'bn' ? 'যা থাকছে না:' : 'Excludes:'}
                              </p>
                              <ul className="list-disc pl-5 text-[#6E5D57] space-y-0.5">
                                {item.exclusions_bn.map((exc, idx) => (
                                  <li key={idx}>{exc}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {imgUrl && (
                            <img
                              src={imgUrl}
                              alt={pickText(lang, item.title_bn, item.title_hi, item.title_en)}
                              loading="lazy"
                              className="w-full max-h-56 object-cover rounded-xl border border-[#E5C99E]"
                            />
                          )}
                          {embedUrl && (
                            <div className="aspect-video rounded-xl overflow-hidden border border-[#C89B3C] bg-black">
                              <iframe
                                src={embedUrl}
                                title={item.title_en}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Sticky Live Per-Plate Calculator when on Food department */}
      {isFoodDept && (
        <div
          className={`${
            compact ? 'sticky bottom-0' : 'fixed bottom-[72px] left-0 right-0 z-30'
          } px-3`}
        >
          <div className="max-w-4xl mx-auto rounded-2xl bg-[#8B1E2D] text-[#FFF9F2] p-3.5 shadow-xl border-2 border-[#C89B3C] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] text-[#F5D996] font-semibold">
                {toLocalDigits(foodStats.count, lang)}{' '}
                {lang === 'bn' ? 'টি পদ নির্বাচিত' : lang === 'hi' ? 'व्यंजन चुने' : 'dishes'} •{' '}
                {dietaryMode === 'veg'
                  ? lang === 'bn'
                    ? 'নিরামিষ'
                    : 'Veg'
                  : lang === 'bn'
                  ? 'আমিষ'
                  : 'Non-Veg'}
              </p>
              <p className="text-[15px] sm:text-[17px] font-bold leading-tight">
                {lang === 'bn' ? 'প্রতি প্লেট:' : 'Per Plate:'}{' '}
                {formatINR(foodStats.perPlateTotal, lang)}
              </p>
              <p className="text-[12.5px] text-[#FFF9F2]/90">
                {toLocalDigits(foodStats.safeGuests, lang)}{' '}
                {lang === 'bn' ? 'জন =' : 'guests ='}{' '}
                <strong>{formatINR(foodStats.grandTotal, lang)}</strong>
              </p>
            </div>
            <button
              type="button"
              disabled={foodStats.count === 0}
              onClick={handleSaveFoodPlate}
              className="min-h-[46px] px-4 rounded-xl bg-[#C89B3C] disabled:opacity-50 text-[#2B211E] font-bold text-[14px] inline-flex items-center gap-1.5 shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              {lang === 'bn' ? 'মেনু সেভ করুন' : lang === 'hi' ? 'मेनू जोड़ें' : 'Save Plate'}
            </button>
          </div>
        </div>
      )}

      {/* Non-food quick jump to Shortlist */}
      {!isFoodDept && !compact && onGoToShortlist && shortlist.length > 0 && (
        <div className="fixed bottom-[76px] left-0 right-0 z-30 px-3 pointer-events-none">
          <div className="max-w-4xl mx-auto flex justify-end">
            <button
              type="button"
              onClick={onGoToShortlist}
              className="pointer-events-auto min-h-[44px] px-4 rounded-full bg-[#1F8E4D] text-white font-bold text-[13.5px] shadow-lg inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              {toLocalDigits(shortlist.length, lang)}{' '}
              {lang === 'bn' ? 'টি নির্বাচিত • দেখুন' : 'selected • Review'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
