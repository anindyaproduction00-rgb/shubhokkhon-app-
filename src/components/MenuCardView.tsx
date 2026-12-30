import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Coffee,
  FileSpreadsheet,
  Fish,
  Info,
  Minus,
  PackageCheck,
  Plus,
  Printer,
  ShoppingBag,
  Sparkles,
  Square,
  Sun,
  Video,
  X,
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
  OccasionKey,
  RateCardDepartment,
  RateCardHeading,
  RateCardItem,
  ShortlistItem,
  StaffSession,
} from '../types';
import { formatINR, toLocalDigits } from '../utils/dateIST';
import { isStaffGuestOverrideRole } from '../utils/payments';
import {
  DepartmentIcon,
  DietaryDot,
  mapDepartmentToCategory,
  normalizeDriveImageUrl,
  normalizeYouTubeEmbedUrl,
} from '../utils/media';
import {
  DAY_MEAL_HEADING_IDS,
  DEFAULT_FISH_MATRIX,
  DEFAULT_INCLUSIONS,
  isCakeItem,
  isDayMealCode,
  isDayMealItem,
} from '../data/demoCatalog';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface MenuCardViewProps {
  lang: Language;
  settings: AppSettings;
  catalog: DynamicCatalogState;
  catalogSource?: 'google_sheet' | 'local';
  initialDeptId?: string;
  shortlist: ShortlistItem[];
  staffSession?: StaffSession | null;
  occasion?: OccasionKey;
  guestCount?: number;
  onGuestCountChange?: (next: number) => void;
  overrideReason?: string;
  onOverrideReasonChange?: (reason: string) => void;
  onUpdateShortlistItem: (item: RateCardItem, dept: RateCardDepartment, qty: number) => void;
  onUpdateCakeOption?: (
    item: RateCardItem,
    options: { cakeEggless?: boolean; cakeMessage?: string }
  ) => void;
  onToggleFoodShortlistItem?: (item: RateCardItem, headingTitle: string) => void;
  onAddFishMatrixItem?: (entry: {
    code: string;
    fishName: string;
    cookStyle: string;
    price: number;
  }) => void;
  onRemoveShortlistCode?: (code: string) => void;
  onOpenSelectionSheet?: (guestCount?: number) => void;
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
  staffSession,
  occasion,
  guestCount: controlledGuestCount,
  onGuestCountChange,
  overrideReason = '',
  onOverrideReasonChange,
  onUpdateShortlistItem,
  onUpdateCakeOption,
  onToggleFoodShortlistItem,
  onAddFishMatrixItem,
  onRemoveShortlistCode,
  onOpenSelectionSheet,
  onSaveFoodMenuPlate,
  onGoToShortlist,
  compact = false,
}: MenuCardViewProps) {
  const canOverrideGuests = isStaffGuestOverrideRole(staffSession?.role);
  const isShraddha = occasion === 'শ্রাদ্ধ';

  const activeDepts = useMemo(() => {
    const sorted = [...catalog.departments]
      .filter((d) => d.is_active && d.id !== 'others')
      .sort((a, b) => a.sort_order - b.sort_order);
    return sorted;
  }, [catalog.departments]);

  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    initialDeptId && initialDeptId === 'others'
      ? 'cake_balloon'
      : initialDeptId && activeDepts.some((d) => d.id === initialDeptId)
      ? initialDeptId
      : activeDepts[0]?.id || 'food'
  );

  // Sub-tab inside কেক ও বেলুন: 'cake_balloon' (BL + CK) or 'others' (OT-* cars/cards/staff/packages)
  const [cakeSubTab, setCakeSubTab] = useState<'cake_balloon' | 'others'>(
    initialDeptId === 'others' ? 'others' : 'cake_balloon'
  );

  // Catering Veg / Non-Veg state (defaults to pure veg when Shraddha occasion is selected)
  const existingFoodMenu = shortlist.find((s) => s.code === 'FD-MENU')?.customMenu;
  const [dietaryMode, setDietaryMode] = useState<DietaryMode>(
    isShraddha ? 'veg' : existingFoodMenu?.dietaryMode || 'nonveg'
  );
  const [nonVegSubFilter, setNonVegSubFilter] = useState<'all' | 'nonveg_only'>('all');
  const [localGuestCount, setLocalGuestCount] = useState<number>(
    Math.max(canOverrideGuests ? 1 : 150, existingFoodMenu?.guestCount || 150)
  );
  const guestCount = controlledGuestCount ?? localGuestCount;
  const updateGuestCount = (next: number) => {
    const clamped = canOverrideGuests
      ? Math.max(1, Math.round(Number.isFinite(next) ? next : 1))
      : Math.max(150, Math.round(Number.isFinite(next) ? next : 150));
    if (onGuestCountChange) onGuestCountChange(clamped);
    else setLocalGuestCount(clamped);
  };
  const [selectedDishIds, setSelectedDishIds] = useState<Set<string>>(
    () => new Set(existingFoodMenu?.selectedDishIds || [])
  );

  // 9×9 Fish Matrix state (Non-Veg only)
  const fishMatrix = catalog.fishMatrix?.fishes?.length
    ? catalog.fishMatrix
    : DEFAULT_FISH_MATRIX;
  const defaultInclusions = catalog.defaultInclusions?.length
    ? catalog.defaultInclusions
    : DEFAULT_INCLUSIONS;

  const [selectedFishIdx, setSelectedFishIdx] = useState<number>(0);
  const [selectedStyleIdx, setSelectedStyleIdx] = useState<number>(0);

  const activeFishName = fishMatrix.fishes[selectedFishIdx] || fishMatrix.fishes[0];
  const activeStyleName = fishMatrix.styles[selectedStyleIdx] || fishMatrix.styles[0];
  const activeFishPrice =
    fishMatrix.rates[activeFishName]?.[selectedStyleIdx] ?? 0;

  const selectedFishShortlistItems = useMemo(
    () => shortlist.filter((s) => Boolean(s.fishName && s.cookStyle)),
    [shortlist]
  );

  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [printBookletMode, setPrintBookletMode] = useState(false);

  const currentDept =
    activeDepts.find((d) => d.id === selectedDeptId) || activeDepts[0];
  const isFoodDept = Boolean(currentDept?.is_catering || currentDept?.id === 'food');

  const isReadyMadePlateItem = (item: RateCardItem): boolean =>
    Boolean(item.is_ready_made_plate) ||
    item.heading_id === 'food-ready_made_plates' ||
    /^(PV|NV)-0\d$/i.test(item.id);

  const readyMadePlateHeading = useMemo(
    () =>
      catalog.headings.find(
        (h) => h.department_id === 'food' && (h.id === 'food-ready_made_plates' || h.title_bn.startsWith('রেডিমেড প্লেট'))
      ),
    [catalog.headings]
  );

  const allReadyMadePlates = useMemo(
    () =>
      [...catalog.items]
        .filter((i) => i.department_id === 'food' && i.is_active && isReadyMadePlateItem(i))
        .sort((a, b) => a.sort_order - b.sort_order),
    [catalog.items]
  );

  const visibleReadyMadePlates = useMemo(
    () =>
      allReadyMadePlates.filter((i) => {
        if (dietaryMode === 'veg') return i.veg_type !== 'nonveg';
        if (nonVegSubFilter === 'nonveg_only') return i.veg_type === 'nonveg';
        return true;
      }),
    [allReadyMadePlates, dietaryMode, nonVegSubFilter]
  );

  const clampDayMealQty = (val: number) => {
    const safe = Math.round(Number.isFinite(val) ? val : 25);
    return canOverrideGuests ? Math.max(1, safe) : Math.min(50, Math.max(25, safe));
  };

  const dayMealSections = useMemo(() => {
    const groups: {
      id: string;
      title_bn: string;
      title_hi: string;
      title_en: string;
      vegOnly: boolean;
      nonVegOnly: boolean;
      items: RateCardItem[];
    }[] = [
      {
        id: 'food-day_breakfast',
        title_bn: 'সকালের জলখাবার (২৫–৫০ জন)',
        title_hi: 'सुबह का नाश्ता (25–50 मेहमान)',
        title_en: 'Morning Breakfast (25–50 Guests)',
        vegOnly: true,
        nonVegOnly: false,
        items: [],
      },
      {
        id: 'food-day_veg_lunch',
        title_bn: 'দুপুরের নিরামিষ খাবার (২৫–৫০ জন)',
        title_hi: 'दोपहर का शाकाहारी भोजन (25–50 मेहमान)',
        title_en: 'Daytime Pure Veg Lunch (25–50 Guests)',
        vegOnly: true,
        nonVegOnly: false,
        items: [],
      },
      {
        id: 'food-day_nonveg_lunch',
        title_bn: 'দুপুরের আমিষ খাবার (২৫–৫০ জন)',
        title_hi: 'दोपहर का मांसाहारी भोजन (25–50 मेहमान)',
        title_en: 'Daytime Non-Veg Lunch (25–50 Guests)',
        vegOnly: false,
        nonVegOnly: true,
        items: [],
      },
    ];

    const activeDayMeals = [...catalog.items]
      .filter((i) => i.department_id === 'food' && i.is_active && isDayMealItem(i))
      .sort((a, b) => a.sort_order - b.sort_order);

    for (const item of activeDayMeals) {
      const upper = item.id.toUpperCase();
      if (item.heading_id === 'food-day_breakfast' || upper.startsWith('BF-')) {
        groups[0].items.push(item);
      } else if (item.heading_id === 'food-day_nonveg_lunch' || upper.startsWith('NL-')) {
        groups[2].items.push(item);
      } else {
        groups[1].items.push(item);
      }
    }

    return groups;
  }, [catalog.items]);

  const totalDayMealCount = useMemo(
    () => dayMealSections.reduce((sum, g) => sum + g.items.length, 0),
    [dayMealSections]
  );

  const visibleDayMealSections = useMemo(
    () =>
      dayMealSections.filter((g) => {
        if (g.items.length === 0) return false;
        if (dietaryMode === 'veg' && g.nonVegOnly) return false;
        return true;
      }),
    [dayMealSections, dietaryMode]
  );

  const selectedDayMealStats = useMemo(() => {
    const selected = shortlist.filter((s) => s.isDayMeal || isDayMealCode(s.code));
    const total = selected.reduce(
      (sum, s) => sum + (s.base_price || 0) * clampDayMealQty(s.qty || 25),
      0
    );
    return { count: selected.length, total };
  }, [shortlist]);

  const customFoodCount = useMemo(
    () =>
      catalog.items.filter(
        (i) =>
          i.department_id === 'food' &&
          i.is_active &&
          !isReadyMadePlateItem(i) &&
          !isDayMealItem(i)
      ).length,
    [catalog.items]
  );

  const readyMadePlateCount = allReadyMadePlates.length;

  // Map shortlist quantities by item code
  const shortlistQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of shortlist) {
      map.set(s.code, s.qty);
    }
    return map;
  }, [shortlist]);

  const isCakeDept = currentDept?.id === 'cake_balloon';

  // Visible headings for active department (handles Shraddha priority & cake_balloon sub-tabs)
  const deptHeadings = useMemo(() => {
    if (!currentDept) return [];
    const targetDeptId =
      isCakeDept && cakeSubTab === 'others' ? 'others' : currentDept.id;
    const list = [...catalog.headings]
      .filter((h) => h.department_id === targetDeptId && h.is_active)
      .sort((a, b) => a.sort_order - b.sort_order)
      .filter((h) => {
        if (!isFoodDept) return true;
        if (h.id === 'food-ready_made_plates' || h.title_bn.startsWith('রেডিমেড প্লেট')) {
          return false;
        }
        if ((DAY_MEAL_HEADING_IDS as readonly string[]).includes(h.id)) {
          return false;
        }
        if (
          h.title_bn.startsWith('সকালের জলখাবার') ||
          h.title_bn.startsWith('দুপুরের নিরামিষ খাবার') ||
          h.title_bn.startsWith('দুপুরের আমিষ খাবার')
        ) {
          return false;
        }
        if (dietaryMode === 'veg' && h.veg_rule === 'nonveg_only') return false;
        return true;
      });

    // When Shraddha occasion is active, float Shraddha Veg & Shraddha White Decor to the very top!
    if (isShraddha && isFoodDept) {
      return list.sort((a, b) => {
        if (a.id === 'food-shraddha_veg') return -1;
        if (b.id === 'food-shraddha_veg') return 1;
        return a.sort_order - b.sort_order;
      });
    }
    if (isShraddha && currentDept.id === 'decor') {
      return list.sort((a, b) => {
        if (a.id === 'decor-shraddha_white') return -1;
        if (b.id === 'decor-shraddha_white') return 1;
        return a.sort_order - b.sort_order;
      });
    }
    return list;
  }, [catalog.headings, currentDept, isFoodDept, isCakeDept, cakeSubTab, dietaryMode, isShraddha]);

  // Helper to get visible items inside a heading (never filter out NA / undefined veg_type items on non-food departments)
  const getHeadingItems = (heading: RateCardHeading): RateCardItem[] => {
    return [...catalog.items]
      .filter((i) => i.heading_id === heading.id && i.is_active)
      .sort((a, b) => a.sort_order - b.sort_order)
      .filter((i) => {
        if (!isFoodDept) return true;
        if (isReadyMadePlateItem(i) || isDayMealItem(i)) return false;
        if (i.veg_type === undefined) return true;
        if (dietaryMode === 'veg') return i.veg_type !== 'nonveg';
        if (nonVegSubFilter === 'nonveg_only') return i.veg_type === 'nonveg';
        return true;
      });
  };

  // Food plate calculator — strictly excludes Non-Veg dishes in Veg mode AND strictly excludes 25-50 day meals!
  const foodStats = useMemo(() => {
    const allFoodItems = catalog.items.filter(
      (i) =>
        i.department_id === 'food' &&
        i.is_active &&
        !i.is_auto_included &&
        !isDayMealItem(i)
    );
    const eligibleSelected = allFoodItems.filter((i) => {
      const inLocal = selectedDishIds.has(i.id);
      const inShortlist = shortlistQtyMap.has(i.code);
      if (!inLocal && !inShortlist) return false;
      if (dietaryMode === 'veg' && i.veg_type === 'nonveg') return false;
      return true;
    });
    const fishPerPlate =
      dietaryMode === 'nonveg'
        ? selectedFishShortlistItems.reduce((sum, f) => sum + (f.base_price || 0), 0)
        : 0;
    const perPlateTotal =
      eligibleSelected.reduce((sum, i) => sum + i.price, 0) + fishPerPlate;
    const safeGuests = canOverrideGuests
      ? Math.max(1, Math.round(guestCount || 1))
      : Math.max(150, Math.round(guestCount || 150));
    const totalCount =
      eligibleSelected.length + (dietaryMode === 'nonveg' ? selectedFishShortlistItems.length : 0);
    return {
      dishes: eligibleSelected,
      count: totalCount,
      perPlateTotal,
      safeGuests,
      grandTotal: perPlateTotal * safeGuests,
    };
  }, [catalog.items, selectedDishIds, shortlistQtyMap, selectedFishShortlistItems, dietaryMode, guestCount, canOverrideGuests]);

  const toggleFoodDish = (item: RateCardItem, headingOrTitle: RateCardHeading | string) => {
    if (item.is_auto_included) return;
    const headingTitle = typeof headingOrTitle === 'string' ? headingOrTitle : headingOrTitle.title_bn;
    if (onToggleFoodShortlistItem && !compact) {
      onToggleFoodShortlistItem(item, headingTitle);
    }
    setSelectedDishIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const parsePlateSegments = (raw: string): { label?: string; text: string }[] => {
    if (!raw) return [];
    return raw
      .split('|')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const colonIdx = part.indexOf(':');
        if (colonIdx > 0 && colonIdx < 24) {
          return {
            label: part.slice(0, colonIdx).trim(),
            text: part.slice(colonIdx + 1).trim(),
          };
        }
        return { text: part };
      });
  };

  const handleAddFishDish = () => {
    if (!activeFishName || !activeStyleName || !activeFishPrice) return;
    const code = `FISH-${selectedFishIdx + 1}-${selectedStyleIdx + 1}`;
    if (onAddFishMatrixItem) {
      onAddFishMatrixItem({
        code,
        fishName: activeFishName,
        cookStyle: activeStyleName,
        price: activeFishPrice,
      });
    }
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
      <div className="bg-white text-[#0D254C] p-6 space-y-6">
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
                    <h3 className="text-[15px] font-bold text-[#0D254C]">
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
    <div className={`${compact ? 'space-y-3' : 'space-y-4 pb-44'}`}>
      {/* Header Row: single right-aligned Print Booklet button (no duplicate Home button) */}
      {!compact && (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handlePrintFullBooklet}
            className="no-print min-h-[42px] px-3.5 rounded-xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] font-bold inline-flex items-center gap-1.5 text-[13.5px]"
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
                  : 'bg-white border-[#E5C99E] text-[#0D254C] hover:border-[#C89B3C]'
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
            <h2
              className={`text-[20px] sm:text-[22px] font-bold leading-snug ${
                isFoodDept ? 'text-[#0D254C]' : 'text-[#640E1A]'
              }`}
            >
              {pickText(lang, currentDept.title_bn, currentDept.title_hi, currentDept.title_en)}
            </h2>
            <p className="text-[13.5px] sm:text-[14.5px] text-[#0D254C]/80 mt-0.5 leading-snug">
              {isFoodDept
                ? lang === 'bn'
                  ? 'মেনু নির্ধারণ, নিরামিষ/আমিষ।'
                  : lang === 'hi'
                  ? 'मेनू, शाकाहारी/मांसाहारी'
                  : 'Menu, Veg/Non-Veg'
                : pickText(lang, currentDept.subtitle_bn, currentDept.subtitle_hi, currentDept.subtitle_en)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] flex items-center justify-center shrink-0">
            <DepartmentIcon icon={currentDept.icon} className="w-5 h-5" />
          </div>
        </div>
      )}

      {/* Shraddha Occasion Priority Banner */}
      {isShraddha && (isFoodDept || currentDept?.id === 'decor') && (
        <div className="rounded-2xl bg-white border-2 border-[#C89B3C] px-4 py-3 flex items-start gap-2.5 wedding-shadow">
          <Sparkles className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
          <p className="text-[13.5px] font-bold text-[#0D254C] leading-snug">
            শ্রাদ্ধানুষ্ঠানের জন্য সাদা প্যান্ডেল/ডেকোরেশন ও সম্পূর্ণ নিরামিষ মেনু সাজানো হয়েছে
          </p>
        </div>
      )}

      {/* Cake & Balloon Sub-Tabs (কেক ও বেলুন | গাড়ি, কার্ড ও অন্যান্য) */}
      {isCakeDept && (
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white border border-[#E5C99E] p-1.5 wedding-shadow">
          <button
            type="button"
            onClick={() => setCakeSubTab('cake_balloon')}
            className={`min-h-[42px] px-2.5 rounded-xl text-[13px] font-bold transition-all ${
              cakeSubTab === 'cake_balloon'
                ? 'bg-[#640E1A] text-white shadow-sm'
                : 'text-[#0D254C] hover:bg-[#FBF1E4]'
            }`}
          >
            কেক ও বেলুন
          </button>
          <button
            type="button"
            onClick={() => setCakeSubTab('others')}
            className={`min-h-[42px] px-2.5 rounded-xl text-[13px] font-bold transition-all ${
              cakeSubTab === 'others'
                ? 'bg-[#640E1A] text-white shadow-sm'
                : 'text-[#0D254C] hover:bg-[#FBF1E4]'
            }`}
          >
            গাড়ি, কার্ড ও অন্যান্য
          </button>
        </div>
      )}

      {/* Decor No-Hall-Rental Explicit Notice */}
      {currentDept?.id === 'decor' && (
        <div className="rounded-2xl bg-[#FFF5DE] border-2 border-[#C89B3C] px-4 py-3 flex items-start gap-2.5 wedding-shadow">
          <Info className="w-5 h-5 text-[#8B1E2D] shrink-0 mt-0.5" />
          <p className="text-[14px] font-bold text-[#640E1A] leading-snug">
            {lang === 'bn'
              ? 'আমরা কোনো হল বা বিয়েবাড়ি ভাড়া দিই না; আপনার নির্ধারিত প্যান্ডেল বা স্থানে সব সাজ ও ব্যবস্থাপনা করে দিই।'
              : lang === 'hi'
              ? 'हम कोई हॉल या विवाह भवन किराए पर नहीं देते; आपके निर्धारित पंडाल या स्थान पर सारी सजावट और व्यवस्था करते हैं।'
              : 'We do not rent wedding halls or banquet venues; we handle complete decor and pandel setup management at your chosen place.'}
          </p>
        </div>
      )}

      {/* Dietary Toggle (Veg / Non-Veg) — Clean, zero debug status lines */}
      {isFoodDept && (
        <div className="rounded-2xl bg-white border border-[#E5C99E] p-3.5 space-y-2.5 wedding-shadow">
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
                  : 'bg-[#FFF9F2] border-[#DFCBB3] text-[#0D254C]/70'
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
                  : 'bg-[#FFF9F2] border-[#DFCBB3] text-[#0D254C]/70'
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
                    : 'bg-white border-[#DFCBB3] text-[#0D254C]/75'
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
        </div>
      )}

      {/* SECTION 1: Morning Breakfast & Daytime Homestyle Lunch (25–50 Guests) — NOTHING underneath heading */}
      {isFoodDept && visibleDayMealSections.length > 0 && (
        <section className="rounded-2xl bg-gradient-to-b from-[#FFFDF7] to-white border-2 border-[#C89B3C] overflow-hidden wedding-shadow-lg">
          <div className="bg-[#FFF5E8] border-b-2 border-[#C89B3C] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#8B1E2D] text-[#F5D996] flex items-center justify-center shrink-0">
                <Sun className="w-5 h-5" />
              </div>
              <h3 className="text-[17px] sm:text-[18.5px] font-bold text-[#640E1A] leading-snug">
                {lang === 'bn'
                  ? 'সকালের জলখাবার ও দুপুরের ঘরোয়া খাবার (২৫–৫০ জন)'
                  : lang === 'hi'
                  ? 'सुबह का नाश्ता और दोपहर का घरेलू भोजन (25–50 मेहमान)'
                  : 'Morning Breakfast & Daytime Homestyle Lunch (25–50 Guests)'}
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#C89B3C] text-[#0D254C] text-[11.5px] font-bold shrink-0">
              {toLocalDigits(totalDayMealCount, lang)}
            </span>
          </div>

          <div className="p-3.5 space-y-4">
            {visibleDayMealSections.map((group) => {
              const isBreakfast = group.id === 'food-day_breakfast';
              const isNonVegGroup = group.nonVegOnly;
              return (
                <div
                  key={group.id}
                  className={`rounded-2xl border overflow-hidden ${
                    isNonVegGroup
                      ? 'border-[#B3261E]/35 bg-[#FDF7F6]'
                      : isBreakfast
                      ? 'border-[#D9A74A]/60 bg-[#FFFBF1]'
                      : 'border-[#1F8E4D]/35 bg-[#F4FBF7]'
                  }`}
                >
                  {/* Distinct Sub-Heading Bar */}
                  <div
                    className={`px-3.5 py-2.5 flex items-center justify-between gap-2 border-b ${
                      isNonVegGroup
                        ? 'bg-[#FDF1F0] border-[#B3261E]/25 text-[#640E1A]'
                        : isBreakfast
                        ? 'bg-[#FFF2D6] border-[#D9A74A]/45 text-[#640E1A]'
                        : 'bg-[#E6F6EC] border-[#1F8E4D]/25 text-[#176E3B]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isBreakfast ? (
                        <Coffee className="w-4 h-4 shrink-0" />
                      ) : (
                        <DietaryDot type={isNonVegGroup ? 'nonveg' : 'veg'} size={14} />
                      )}
                      <h4 className="text-[15.5px] sm:text-[16px] font-bold leading-snug">
                        {pickText(lang, group.title_bn, group.title_hi, group.title_en)}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white/85 border border-current/20 text-[11px] font-bold shrink-0">
                      {isNonVegGroup
                        ? lang === 'bn'
                          ? 'আমিষ'
                          : 'Non-Veg'
                        : lang === 'bn'
                        ? 'নিরামিষ'
                        : 'Veg'}{' '}
                      • {toLocalDigits(group.items.length, lang)}
                    </span>
                  </div>

                  {/* Cards Grid inside Sub-Heading */}
                  <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {group.items.map((item) => {
                      const rawQty = shortlistQtyMap.get(item.code) || 0;
                      const isSelected = rawQty > 0;
                      const safeQty = isSelected ? clampDayMealQty(rawQty) : 25;
                      const lineTotal = item.price * safeQty;
                      const rawMenuText = item.desc_bn || item.badge_bn || '';
                      const segments = parsePlateSegments(rawMenuText);

                      const handleToggle = () => {
                        if (!currentDept) return;
                        onUpdateShortlistItem(item, currentDept, isSelected ? 0 : 25);
                      };

                      const handleStepQty = (nextQty: number) => {
                        if (!currentDept) return;
                        onUpdateShortlistItem(item, currentDept, clampDayMealQty(nextQty));
                      };

                      return (
                        <div
                          key={item.id}
                          className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5 bg-white transition-all ${
                            isSelected
                              ? 'border-[#1F8E4D] shadow-md bg-[#F7FDF9]'
                              : 'border-[#E5C99E] hover:border-[#C89B3C]'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 min-w-0">
                                <button
                                  type="button"
                                  onClick={handleToggle}
                                  className={`mt-0.5 w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? 'bg-[#1F8E4D] border-[#1F8E4D] text-white'
                                      : 'bg-[#FFF9F2] border-[#C89B3C] text-[#8B1E2D] hover:bg-[#FBF1E4]'
                                  }`}
                                  aria-label={isSelected ? 'Unselect package' : 'Select package'}
                                  aria-pressed={isSelected}
                                >
                                  {isSelected ? (
                                    <CheckSquare className="w-4 h-4" />
                                  ) : (
                                    <Square className="w-4 h-4" />
                                  )}
                                </button>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                    <DietaryDot
                                      type={item.veg_type === 'nonveg' ? 'nonveg' : 'veg'}
                                      size={13}
                                    />
                                    <span
                                      className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                                        item.veg_type === 'nonveg'
                                          ? 'bg-[#FDF1F0] text-[#B3261E] border border-[#B3261E]/25'
                                          : 'bg-[#EEF8F2] text-[#176E3B] border border-[#1F8E4D]/25'
                                      }`}
                                    >
                                      {item.veg_type === 'nonveg'
                                        ? lang === 'bn'
                                          ? 'আমিষ'
                                          : 'Non-Veg'
                                        : lang === 'bn'
                                        ? 'নিরামিষ'
                                        : 'Veg'}
                                    </span>
                                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#FFF5DE] border border-[#C89B3C]/60 text-[#8B1E2D]">
                                      {lang === 'bn' ? '২৫–৫০ জন' : '25–50'}
                                    </span>
                                    <span className="text-[10.5px] font-semibold text-[#0D254C]/65">
                                      {item.code}
                                    </span>
                                  </div>
                                  <h5
                                    onClick={handleToggle}
                                    className="text-[15px] font-bold text-[#0D254C] leading-snug cursor-pointer"
                                  >
                                    {pickText(lang, item.title_bn, item.title_hi, item.title_en)}
                                  </h5>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <p className="text-[17px] font-bold text-[#8B1E2D] leading-tight">
                                  {formatINR(item.price, lang)}
                                </p>
                                <p className="text-[11px] font-medium text-[#0D254C]/65">
                                  / {lang === 'bn' ? 'জন' : lang === 'hi' ? 'व्यक्ति' : 'person'}
                                </p>
                              </div>
                            </div>

                            {segments.length > 0 && (
                              <div className="rounded-xl bg-[#FFF9F2] border border-[#F0DEC4] p-2.5 space-y-1 text-[12px] leading-snug">
                                {segments.map((seg, idx) => (
                                  <div key={idx} className="flex items-start gap-1.5">
                                    {seg.label && (
                                      <span className="font-bold text-[#640E1A] shrink-0">
                                        {seg.label}:
                                      </span>
                                    )}
                                    <span className="text-[#0D254C]">{seg.text}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="pt-2 border-t border-dotted border-[#DFCBB3]">
                            {!isSelected ? (
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11.5px] font-semibold text-[#0D254C]/70">
                                  {lang === 'bn'
                                    ? `২৫ জন = ${formatINR(item.price * 25, lang)}`
                                    : `25 guests = ${formatINR(item.price * 25, lang)}`}
                                </span>
                                <button
                                  type="button"
                                  onClick={handleToggle}
                                  className="min-h-[38px] px-3 rounded-xl bg-[#FFF9F2] hover:bg-[#FBF1E4] border-2 border-[#C89B3C] text-[#8B1E2D] font-bold text-[12.5px] inline-flex items-center gap-1.5 shrink-0"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  {lang === 'bn' ? 'প্যাকেজ নিন' : 'Select'}
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[12px] font-bold text-[#176E3B]">
                                    {lang === 'bn' ? 'অতিথি সংখ্যা (২৫–৫০):' : 'Guests (25–50):'}
                                  </span>
                                  <div className="inline-flex items-center rounded-xl border-2 border-[#1F8E4D] bg-white overflow-hidden">
                                    <button
                                      type="button"
                                      onClick={() => handleStepQty(safeQty - 1)}
                                      disabled={canOverrideGuests ? safeQty <= 1 : safeQty <= 25}
                                      className="w-8 h-8 flex items-center justify-center bg-[#EEF8F2] text-[#176E3B] disabled:opacity-40 font-bold"
                                      aria-label="Decrease guests"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <input
                                      type="number"
                                      min={canOverrideGuests ? 1 : 25}
                                      max={canOverrideGuests ? undefined : 50}
                                      value={safeQty}
                                      onChange={(e) => {
                                        const parsed = Number(e.target.value);
                                        if (!Number.isFinite(parsed)) return;
                                        handleStepQty(parsed);
                                      }}
                                      className="w-12 h-8 text-center text-[13.5px] font-bold text-[#0D254C] border-x border-[#1F8E4D]/25 focus:outline-none"
                                      aria-label="Day meal guest count"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleStepQty(safeQty + 1)}
                                      disabled={!canOverrideGuests && safeQty >= 50}
                                      className="w-8 h-8 flex items-center justify-center bg-[#1F8E4D] text-white disabled:opacity-40 font-bold"
                                      aria-label="Increase guests"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between text-[12.5px] rounded-lg bg-[#EEF8F2] px-2.5 py-1">
                                  <span className="text-[#176E3B] font-semibold">
                                    {formatINR(item.price, lang)} × {toLocalDigits(safeQty, lang)}{' '}
                                    {lang === 'bn' ? 'জন' : 'guests'}
                                  </span>
                                  <span className="font-bold text-[#8B1E2D]">
                                    = {formatINR(lineTotal, lang)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 2: Package Plates (clean heading, zero redundant helper copy) */}
      {isFoodDept && visibleReadyMadePlates.length > 0 && (
        <section className="rounded-2xl bg-gradient-to-b from-[#FFF9EE] to-white border-2 border-[#C89B3C] overflow-hidden wedding-shadow-lg">
          <div className="bg-[#FFF5E8] border-b-2 border-[#C89B3C] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#8B1E2D] text-[#F5D996] flex items-center justify-center shrink-0">
                <PackageCheck className="w-5 h-5" />
              </div>
              <h3 className="text-[17px] sm:text-[18.5px] font-bold text-[#640E1A] leading-snug">
                {lang === 'bn'
                  ? 'প্যাকেজ প্লেট'
                  : lang === 'hi'
                  ? 'पैकेज प्लेट'
                  : 'Package Plates'}
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#C89B3C] text-[#0D254C] text-[12px] font-bold shrink-0">
              {toLocalDigits(visibleReadyMadePlates.length, lang)}
            </span>
          </div>

          <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleReadyMadePlates.map((plate) => {
              const isSelected =
                selectedDishIds.has(plate.id) || shortlistQtyMap.has(plate.code);
              const rawMenuText = plate.desc_bn || plate.badge_bn || '';
              const segments = parsePlateSegments(rawMenuText);
              const headingTitle = 'প্যাকেজ প্লেট';
              const plateTotal = plate.price * foodStats.safeGuests;

              return (
                <div
                  key={plate.id}
                  className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 transition-all ${
                    isSelected
                      ? 'bg-[#EEF8F2]/60 border-[#1F8E4D] shadow-md'
                      : 'bg-white border-[#E5C99E] hover:border-[#C89B3C]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <DietaryDot type={plate.veg_type === 'nonveg' ? 'nonveg' : 'veg'} size={14} />
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              plate.veg_type === 'nonveg'
                                ? 'bg-[#FDF1F0] text-[#B3261E] border border-[#B3261E]/30'
                                : 'bg-[#EEF8F2] text-[#176E3B] border border-[#1F8E4D]/30'
                            }`}
                          >
                            {plate.veg_type === 'nonveg'
                              ? lang === 'bn'
                                ? 'আমিষ'
                                : 'Non-Veg'
                              : lang === 'bn'
                              ? 'নিরামিষ'
                              : 'Pure Veg'}
                          </span>
                          <span className="text-[11px] font-semibold text-[#0D254C]/65">
                            {plate.code}
                          </span>
                        </div>
                        <h4 className="text-[15.5px] font-bold text-[#0D254C] leading-snug">
                          {pickText(lang, plate.title_bn, plate.title_hi, plate.title_en)}
                        </h4>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[18px] font-bold text-[#8B1E2D] leading-tight">
                          {formatINR(plate.price, lang)}
                        </p>
                        <p className="text-[11px] font-medium text-[#0D254C]/65">
                          {formatUnitLabel(plate.unit, lang)}
                        </p>
                      </div>
                    </div>

                    {segments.length > 0 && (
                      <div className="rounded-xl bg-[#FFF9F2] border border-[#F0DEC4] p-2.5 space-y-1 text-[12.5px] leading-snug">
                        {segments.map((seg, idx) => (
                          <div key={idx} className="flex items-start gap-1.5">
                            {seg.label && (
                              <span className="font-bold text-[#640E1A] shrink-0">
                                {seg.label}:
                              </span>
                            )}
                            <span className="text-[#0D254C]">{seg.text}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-dotted border-[#DFCBB3] flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[#0D254C]/70">
                      {toLocalDigits(foodStats.safeGuests, lang)}{' '}
                      {lang === 'bn' ? 'জন =' : 'guests ='}{' '}
                      <strong className="text-[#8B1E2D]">{formatINR(plateTotal, lang)}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFoodDish(plate, headingTitle)}
                      className={`min-h-[40px] px-3.5 rounded-xl font-bold text-[13px] border-2 inline-flex items-center gap-1.5 transition-all shrink-0 ${
                        isSelected
                          ? 'bg-[#1F8E4D] border-[#1F8E4D] text-white'
                          : 'bg-[#FFF9F2] border-[#C89B3C] text-[#8B1E2D] hover:bg-[#FBF1E4]'
                      }`}
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                      <span>
                        {isSelected
                          ? lang === 'bn'
                            ? 'নির্বাচিত'
                            : 'Selected'
                          : lang === 'bn'
                          ? 'প্লেট নিন'
                          : 'Select'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 3: Custom Menu Selection (NO parenthetical text in heading; guest counter, 9x9 Fish Matrix & free inclusions inside) */}
      {isFoodDept && (
        <section className="rounded-2xl bg-white border-2 border-[#C89B3C] p-3.5 space-y-3.5 wedding-shadow-lg">
          <div className="border-b-2 border-[#C89B3C]/60 pb-2.5">
            <h3 className="text-[18px] sm:text-[19px] font-bold text-[#640E1A] leading-snug">
              {lang === 'bn'
                ? 'কাস্টম মেনু নির্বাচন'
                : lang === 'hi'
                ? 'कस्टम मेनू चयन'
                : 'Custom Menu Selection'}
            </h3>
          </div>

          {/* Guest Count Stepper — strict role-based limits */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[15px] font-bold text-[#0D254C]">
                  {lang === 'bn' ? 'মোট অতিথি সংখ্যা:' : lang === 'hi' ? 'कुल मेहमान:' : 'Guest Count:'}{' '}
                  <span className="text-[13px] font-bold text-[#640E1A]">
                    {canOverrideGuests
                      ? '(ওভাররাইড চালু)'
                      : lang === 'bn'
                      ? '(ন্যূনতম ১৫০ জন)'
                      : lang === 'hi'
                      ? '(न्यूनतम 150 मेहमान)'
                      : '(min 150 guests)'}
                  </span>
                </span>
                {canOverrideGuests ? (
                  <p className="text-[11.5px] font-bold text-[#176E3B] mt-0.5">
                    স্টাফ ওভাররাইড চালু (এক্সিকিউটিভ/অ্যাডমিন)
                  </p>
                ) : (
                  <p className="text-[11px] font-semibold text-[#0D254C]/70 mt-0.5">
                    ন্যূনতম ১৫০ জন — এর কম করতে এক্সিকিউটিভ বা অ্যাডমিন লগইন প্রয়োজন
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!canOverrideGuests && foodStats.safeGuests <= 150}
                  onClick={() => updateGuestCount(foodStats.safeGuests - (canOverrideGuests ? 10 : 25))}
                  className="w-9 h-9 rounded-lg bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] flex items-center justify-center font-bold disabled:opacity-40"
                  aria-label="Decrease guests"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min={canOverrideGuests ? 1 : 150}
                  value={foodStats.safeGuests}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isFinite(v)) return;
                    if (canOverrideGuests) updateGuestCount(Math.max(1, v));
                    else if (v >= 150) updateGuestCount(v);
                  }}
                  onBlur={(e) => {
                    const v = Number(e.target.value);
                    updateGuestCount(v);
                  }}
                  className="w-16 h-9 rounded-lg border border-[#C89B3C] text-center font-bold text-[15px] text-[#0D254C]"
                />
                <button
                  type="button"
                  onClick={() => updateGuestCount(foodStats.safeGuests + 25)}
                  className="w-9 h-9 rounded-lg bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] flex items-center justify-center font-bold"
                  aria-label="Increase guests"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {canOverrideGuests && onOverrideReasonChange && (
              <input
                type="text"
                value={overrideReason}
                onChange={(e) => onOverrideReasonChange(e.target.value)}
                placeholder="ওভাররাইডের কারণ (ঐচ্ছিক — যেমন: ঘরোয়া ছোট অনুষ্ঠান)"
                className="w-full h-[36px] px-3 rounded-lg border border-[#1F8E4D]/40 bg-[#EEF8F2]/50 text-[12.5px] text-[#0D254C] focus:outline-none focus:border-[#1F8E4D]"
              />
            )}

            {/* Explicit BOTH Per-Plate and Multiplied Grand Food Total */}
            <div className="rounded-xl bg-[#FFF5E8] border border-[#C89B3C]/70 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="font-bold text-[#0D254C]">
                প্রতি প্লেট মোট: <strong className="text-[#640E1A]">{formatINR(foodStats.perPlateTotal, lang)}</strong>
              </span>
              <span className="font-bold text-[#0D254C]">
                মোট খাওয়াদাওয়া ({toLocalDigits(foodStats.safeGuests, lang)} প্লেট):{' '}
                <strong className="text-[#640E1A]">{formatINR(foodStats.grandTotal, lang)}</strong>
              </span>
            </div>
          </div>

          {/* 9×9 Fish Matrix Selector INSIDE Custom Menu block (Non-Veg mode only) */}
          {dietaryMode === 'nonveg' && (
            <div className="rounded-2xl bg-[#FFFBF5] border-2 border-[#C89B3C] overflow-hidden">
              <div className="bg-[#FFF5E8] border-b border-[#C89B3C] px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Fish className="w-4 h-4 text-[#640E1A] shrink-0" />
                  <h4 className="text-[14.5px] sm:text-[15px] font-bold text-[#640E1A] leading-snug">
                    {lang === 'bn'
                      ? 'মাছ নির্বাচন করুন (মাছ ও রান্নার ধরন মিলিয়ে লাইভ রেট দেখে প্লেটে যোগ করুন)'
                      : lang === 'hi'
                      ? 'मछली चुनें (मछली और बनाने के तरीके के साथ लाइव रेट देखकर जोड़ें)'
                      : 'Select Fish (pick fish & cooking style for live per-plate rate)'}
                  </h4>
                </div>
                <DietaryDot type="nonveg" size={14} />
              </div>

              <div className="p-3 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12px] font-bold text-[#0D254C]/75 mb-1">
                      {lang === 'bn' ? '১. মাছ নির্বাচন করুন' : '1. Select Fish'}
                    </label>
                    <select
                      value={selectedFishIdx}
                      onChange={(e) => setSelectedFishIdx(Number(e.target.value))}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-white border-2 border-[#E5C99E] focus:border-[#8B1E2D] text-[14.5px] font-bold text-[#0D254C]"
                    >
                      {fishMatrix.fishes.map((fish, idx) => (
                        <option key={fish} value={idx}>
                          {fish}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-[#0D254C]/75 mb-1">
                      {lang === 'bn' ? '২. রান্নার ধরন' : '2. Cooking Style'}
                    </label>
                    <select
                      value={selectedStyleIdx}
                      onChange={(e) => setSelectedStyleIdx(Number(e.target.value))}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-white border-2 border-[#E5C99E] focus:border-[#8B1E2D] text-[14.5px] font-bold text-[#0D254C]"
                    >
                      {fishMatrix.styles.map((style, idx) => (
                        <option key={style} value={idx}>
                          {style} ({formatINR(fishMatrix.rates[activeFishName]?.[idx] ?? 0, lang)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF5E8] border border-[#E5C99E] px-3 py-2">
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#0D254C]/75">
                      {activeFishName} — {activeStyleName}
                    </p>
                    <p className="text-[17px] font-bold text-[#8B1E2D]">
                      {formatINR(activeFishPrice, lang)}{' '}
                      <span className="text-[12px] font-medium text-[#0D254C]/65">
                        / {lang === 'bn' ? 'প্লেট' : 'plate'}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddFishDish}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#8B1E2D] hover:bg-[#6E1622] text-white font-bold text-[13px] inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    {lang === 'bn' ? 'এই মাছের পদ যোগ করুন' : 'Add Fish Dish'}
                  </button>
                </div>

                {selectedFishShortlistItems.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[11.5px] font-bold text-[#0D254C]/75">
                      {lang === 'bn' ? 'নির্বাচিত মাছের পদ:' : 'Selected Fish Dishes:'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedFishShortlistItems.map((fishItem) => (
                        <span
                          key={fishItem.code}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF1F0] border border-[#B3261E]/30 text-[#8B1E2D] text-[12.5px] font-bold"
                        >
                          <span>
                            {fishItem.fishName} ({fishItem.cookStyle}) •{' '}
                            {formatINR(fishItem.base_price, lang)}
                          </span>
                          {onRemoveShortlistCode && (
                            <button
                              type="button"
                              onClick={() => onRemoveShortlistCode(fishItem.code)}
                              className="w-4 h-4 rounded-full bg-[#B3261E]/15 hover:bg-[#B3261E] hover:text-white inline-flex items-center justify-center transition-colors"
                              aria-label="Remove fish dish"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 7 Auto-Included Free Badge */}
          <div className="rounded-xl bg-[#EEF8F2] border border-[#1F8E4D]/30 px-3 py-2 text-[12.5px] text-[#176E3B]">
            <span className="font-bold">
              {lang === 'bn' ? 'ফ্রি অন্তর্ভুক্ত (₹0): ' : 'Auto-included free (₹0): '}
            </span>
            {defaultInclusions.map((inc) => inc.name_bn).join(' • ')}
          </div>
        </section>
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
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-[#640E1A] leading-snug">
                    <span className="text-[#C89B3C] mr-1.5">
                      {toLocalDigits(hIdx + 1, lang)}.
                    </span>
                    {pickText(lang, heading.title_bn, heading.title_hi, heading.title_en)}
                  </h3>
                  {heading.subtitle_bn && (
                    <p className="text-[12.5px] text-[#0D254C]/70 mt-0.5">{heading.subtitle_bn}</p>
                  )}
                </div>
                <span className="text-[12px] font-bold text-[#640E1A] bg-white border border-[#E5C99E] px-2.5 py-0.5 rounded-full shrink-0">
                  {toLocalDigits(rows.length, lang)}
                </span>
              </div>

              {/* Menu Rows with Dotted Leader Dividers */}
              <div className="divide-y divide-dotted divide-[#DFCBB3]">
                {rows.map((item) => {
                  const isAutoFree = Boolean(item.is_auto_included);
                  const isCake = isCakeItem(item);
                  const itemKey = isCake ? item.id : item.code;
                  const shortlistEntry = shortlist.find((s) => s.code === itemKey);
                  const isEggless = Boolean(shortlistEntry?.cakeEggless);
                  const cakeMessage = shortlistEntry?.cakeMessage || '';
                  const effectiveUnitPrice = isCake && isEggless ? item.price + 50 : item.price;

                  const isFoodSelected =
                    isFoodDept &&
                    (isAutoFree || selectedDishIds.has(item.id) || shortlistQtyMap.has(item.code));
                  const qty = !isFoodDept ? shortlistQtyMap.get(itemKey) || 0 : 0;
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
                        {/* Left Info (with prominent checkbox tick toggle on all 5 non-food departments) */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start gap-2.5">
                            {!isFoodDept && (
                              <button
                                type="button"
                                onClick={() =>
                                  currentDept &&
                                  onUpdateShortlistItem(item, currentDept, qty > 0 ? 0 : 1)
                                }
                                className={`mt-0.5 w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                                  qty > 0
                                    ? 'bg-[#1F8E4D] border-[#1F8E4D] text-white'
                                    : 'bg-[#FFF9F2] border-[#C89B3C] text-[#8B1E2D] hover:bg-[#FBF1E4]'
                                }`}
                                aria-label={qty > 0 ? 'Unselect item' : 'Select item'}
                                aria-pressed={qty > 0}
                              >
                                {qty > 0 ? (
                                  <CheckSquare className="w-4 h-4" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                            )}
                            {isFoodDept && item.veg_type && (
                              <span className="mt-1 shrink-0">
                                <DietaryDot type={item.veg_type} size={15} />
                              </span>
                            )}
                            <div className="min-w-0">
                              <h4
                                onClick={() => {
                                  if (!isFoodDept && currentDept) {
                                    onUpdateShortlistItem(item, currentDept, qty > 0 ? 0 : 1);
                                  }
                                }}
                                className={`text-[15.5px] sm:text-[16px] font-bold text-[#0D254C] leading-snug ${
                                  !isFoodDept ? 'cursor-pointer' : ''
                                }`}
                              >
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
                              {formatINR(effectiveUnitPrice, lang)}
                            </p>
                            <p className="text-[11.5px] font-medium text-[#6E5D57]">
                              {isCake ? (item.meta_bn || 'কেক') : formatUnitLabel(item.unit, lang)}
                            </p>
                          </div>

                          {isFoodDept ? (
                            item.is_auto_included ? (
                              <span className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#EEF8F2] border border-[#1F8E4D]/40 text-[#176E3B] font-bold text-[12px] inline-flex items-center gap-1 whitespace-nowrap">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                {lang === 'bn' ? 'ফ্রি অন্তর্ভুক্ত' : 'Included Free'}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => toggleFoodDish(item, heading)}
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
                            )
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
                                <span className="min-w-[30px] px-1.5 text-center text-[13.5px] font-bold text-[#0D254C]">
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
                                = {formatINR(effectiveUnitPrice * qty, lang)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Cake Customization: Egg / Eggless (+₹50) + Optional Name/Message */}
                      {isCake && onUpdateCakeOption && (
                        <div className="mt-2.5 pt-2.5 border-t border-dotted border-[#E5C99E] flex flex-col sm:flex-row sm:items-center gap-2">
                          <div className="inline-flex rounded-xl border border-[#E5C99E] bg-[#FFF9F2] p-0.5 shrink-0 self-start">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCakeOption(item, { cakeEggless: false, cakeMessage })
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-bold transition-colors ${
                                !isEggless
                                  ? 'bg-[#640E1A] text-white'
                                  : 'text-[#0D254C]'
                              }`}
                            >
                              এগ (সাধারণ)
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCakeOption(item, { cakeEggless: true, cakeMessage })
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-bold transition-colors ${
                                isEggless
                                  ? 'bg-[#1F8E4D] text-white'
                                  : 'text-[#0D254C]'
                              }`}
                            >
                              এগলেস (+₹৫০)
                            </button>
                          </div>
                          <input
                            type="text"
                            maxLength={40}
                            value={cakeMessage}
                            onChange={(e) =>
                              onUpdateCakeOption(item, {
                                cakeEggless: isEggless,
                                cakeMessage: e.target.value,
                              })
                            }
                            placeholder="কেকের ওপর নাম/বার্তা (ঐচ্ছিক)"
                            className="flex-1 h-[34px] px-2.5 rounded-lg border border-[#E5C99E] bg-[#FFFDF9] text-[12.5px] text-[#0D254C] focus:outline-none focus:border-[#640E1A]"
                          />
                        </div>
                      )}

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
                              <ul className="list-disc pl-5 text-[#0D254C] space-y-0.5">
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
                {lang === 'bn' ? 'প্রতি প্লেট মোট:' : 'Per Plate Total:'}{' '}
                {formatINR(foodStats.perPlateTotal, lang)}
              </p>
              <p className="text-[12.5px] text-[#FFF9F2]/95">
                {lang === 'bn'
                  ? `মোট খাওয়াদাওয়া (${toLocalDigits(foodStats.safeGuests, lang)} প্লেট):`
                  : `${toLocalDigits(foodStats.safeGuests, lang)} guests =`}{' '}
                <strong>{formatINR(foodStats.grandTotal, lang)}</strong>
              </p>
              {selectedDayMealStats.count > 0 && (
                <p className="text-[11.5px] text-[#F5D996] font-semibold mt-0.5">
                  + {toLocalDigits(selectedDayMealStats.count, lang)}{' '}
                  {lang === 'bn' ? 'টি সকাল-দুপুর প্যাকেজ' : 'day meal packs'} (
                  {formatINR(selectedDayMealStats.total, lang)})
                </p>
              )}
            </div>
            {onOpenSelectionSheet && !compact ? (
              <button
                type="button"
                onClick={() => onOpenSelectionSheet(foodStats.safeGuests)}
                className="min-h-[46px] px-3.5 sm:px-4 rounded-xl bg-[#C89B3C] text-[#0D254C] font-bold text-[13.5px] inline-flex items-center gap-1.5 shrink-0"
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'bn' ? 'এস্টিমেট শিট' : lang === 'hi' ? 'एस्टिमेट शीट' : 'Estimate Sheet'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled={foodStats.count === 0}
                onClick={handleSaveFoodPlate}
                className="min-h-[46px] px-4 rounded-xl bg-[#C89B3C] disabled:opacity-50 text-[#0D254C] font-bold text-[14px] inline-flex items-center gap-1.5 shrink-0"
              >
                <ShoppingBag className="w-4 h-4" />
                {lang === 'bn' ? 'মেনু সেভ করুন' : lang === 'hi' ? 'मेनू जोड़ें' : 'Save Plate'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Non-food quick jump to Fresh Selection Sheet / Shortlist */}
      {!isFoodDept && !compact && (onOpenSelectionSheet || onGoToShortlist) && shortlist.length > 0 && (
        <div className="fixed bottom-[76px] left-0 right-0 z-30 px-3 pointer-events-none">
          <div className="max-w-4xl mx-auto flex justify-end">
            <button
              type="button"
              onClick={() =>
                onOpenSelectionSheet ? onOpenSelectionSheet(guestCount) : onGoToShortlist?.()
              }
              className="pointer-events-auto min-h-[44px] px-4 rounded-full bg-[#1F8E4D] text-white font-bold text-[13.5px] shadow-lg inline-flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {toLocalDigits(shortlist.length, lang)}{' '}
              {lang === 'bn' ? 'টি নির্বাচিত • এস্টিমেট শিট' : 'selected • Sheet'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
