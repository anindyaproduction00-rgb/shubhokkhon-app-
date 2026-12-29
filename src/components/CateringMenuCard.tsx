import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Fish, Minus, Plus, X } from 'lucide-react';
import {
  DEFAULT_FISH_MATRIX,
  DEFAULT_INCLUSIONS,
  buildDefaultDynamicCatalog,
  convertDynamicFoodToMenuItems,
} from '../data/demoCatalog';
import { MENU_COURSE_LABELS, UI_TEXT, pickText } from '../i18n/translations';
import type {
  CustomMenuSelection,
  DietaryMode,
  DynamicCatalogState,
  Language,
  MenuCourseKey,
  MenuItem,
} from '../types';
import { formatINR, toLocalDigits } from '../utils/dateIST';
import { DietaryDot } from '../utils/media';

const COURSE_ORDER: MenuCourseKey[] = [
  'starters',
  'salads',
  'rice_breads',
  'dal_veg',
  'fish_meat',
  'chutney_papad',
  'desserts',
  'paan_refreshers',
  'live_counters',
];

interface SelectedFishDish {
  id: string;
  fishName: string;
  cookStyle: string;
  rate: number;
}

interface CateringMenuCardProps {
  lang: Language;
  menuItems?: MenuItem[];
  dynamicCatalog?: DynamicCatalogState;
  catalogSource?: 'google_sheet' | 'local';
  initialSelection?: CustomMenuSelection;
  onSave: (selection: CustomMenuSelection) => void;
  onBack: () => void;
  isModalMode?: boolean;
}

export function CateringMenuCard({
  lang,
  dynamicCatalog,
  catalogSource = 'local',
  initialSelection,
  onSave,
  onBack,
  isModalMode = false,
}: CateringMenuCardProps) {
  const t = UI_TEXT[lang];
  const resolvedCatalog = useMemo(
    () => dynamicCatalog || buildDefaultDynamicCatalog(),
    [dynamicCatalog]
  );

  const activeMenu = useMemo(
    () => convertDynamicFoodToMenuItems(resolvedCatalog),
    [resolvedCatalog]
  );

  const validMenuIds = useMemo(
    () => new Set(activeMenu.map((m) => m.id)),
    [activeMenu]
  );

  const autoIncludedIds = useMemo(
    () =>
      new Set(
        resolvedCatalog.items
          .filter((i) => i.department_id === 'food' && i.is_active && i.is_auto_included)
          .map((i) => i.id)
      ),
    [resolvedCatalog.items]
  );

  const fishMatrix = resolvedCatalog.fishMatrix?.fishes?.length
    ? resolvedCatalog.fishMatrix
    : DEFAULT_FISH_MATRIX;
  const defaultInclusions = resolvedCatalog.defaultInclusions?.length
    ? resolvedCatalog.defaultInclusions
    : DEFAULT_INCLUSIONS;

  const [dietaryMode, setDietaryMode] = useState<DietaryMode>(
    initialSelection?.dietaryMode || 'nonveg'
  );
  const [nonVegQuickFilter, setNonVegQuickFilter] = useState<'all' | 'nonveg'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => {
    const seeded = (initialSelection?.selectedDishIds || []).filter((id) =>
      validMenuIds.has(id)
    );
    return new Set(seeded);
  });
  const [selectedFishIdx, setSelectedFishIdx] = useState<number>(0);
  const [selectedStyleIdx, setSelectedStyleIdx] = useState<number>(0);
  const [selectedFishDishes, setSelectedFishDishes] = useState<SelectedFishDish[]>([]);
  const [guestCount, setGuestCount] = useState<number>(
    Math.max(150, initialSelection?.guestCount || 150)
  );

  const activeFishName = fishMatrix.fishes[selectedFishIdx] || fishMatrix.fishes[0];
  const activeStyleName = fishMatrix.styles[selectedStyleIdx] || fishMatrix.styles[0];
  const activeFishPrice = fishMatrix.rates[activeFishName]?.[selectedStyleIdx] ?? 0;

  const handleSwitchDietary = (mode: DietaryMode) => {
    setDietaryMode(mode);
    setNonVegQuickFilter('all');
    if (mode === 'veg') {
      setSelectedFishDishes([]);
      setSelectedIds((prev) => {
        const next = new Set<string>();
        for (const id of prev) {
          const dish = activeMenu.find((m) => m.id === id);
          if (dish && dish.veg_type === 'veg') next.add(id);
        }
        return next;
      });
    }
  };

  const toggleDish = (id: string) => {
    if (autoIncludedIds.has(id)) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddFishDish = () => {
    if (!activeFishName || !activeStyleName || !activeFishPrice) return;
    const id = `FISH-${selectedFishIdx + 1}-${selectedStyleIdx + 1}`;
    setSelectedFishDishes((prev) => {
      const exists = prev.some((d) => d.id === id);
      const nextItem: SelectedFishDish = {
        id,
        fishName: activeFishName,
        cookStyle: activeStyleName,
        rate: activeFishPrice,
      };
      return exists ? prev.map((d) => (d.id === id ? nextItem : d)) : [...prev, nextItem];
    });
  };

  const visibleByCourse = useMemo(() => {
    return COURSE_ORDER.map((courseKey) => {
      if (dietaryMode === 'veg' && courseKey === 'fish_meat') {
        return { courseKey, dishes: [] };
      }
      const dishes = activeMenu.filter((dish) => {
        if (dish.course !== courseKey) return false;
        if (dietaryMode === 'veg') return dish.veg_type === 'veg';
        if (nonVegQuickFilter === 'nonveg') return dish.veg_type === 'nonveg';
        return true;
      });
      return { courseKey, dishes };
    }).filter((g) => g.dishes.length > 0);
  }, [activeMenu, dietaryMode, nonVegQuickFilter]);

  const selectedDishes = useMemo(
    () => activeMenu.filter((d) => selectedIds.has(d.id) && !autoIncludedIds.has(d.id)),
    [activeMenu, selectedIds, autoIncludedIds]
  );

  const fishPerPlate =
    dietaryMode === 'nonveg'
      ? selectedFishDishes.reduce((sum, f) => sum + f.rate, 0)
      : 0;

  const perPlateTotal = useMemo(
    () => selectedDishes.reduce((sum, d) => sum + d.rate_per_plate, 0) + fishPerPlate,
    [selectedDishes, fishPerPlate]
  );

  const safeGuests = Math.max(150, guestCount);
  const totalSelectedCount =
    selectedDishes.length + (dietaryMode === 'nonveg' ? selectedFishDishes.length : 0);
  const estimatedTotal = perPlateTotal * safeGuests;

  const handleConfirm = () => {
    if (totalSelectedCount === 0) return;
    const fishSnapshot =
      dietaryMode === 'nonveg'
        ? selectedFishDishes.map((f) => ({
            id: f.id,
            name_bn: `${f.fishName} (${f.cookStyle})`,
            name_hi: `${f.fishName} (${f.cookStyle})`,
            name_en: `${f.fishName} (${f.cookStyle})`,
            veg_type: 'nonveg' as const,
            course: 'fish_meat' as MenuCourseKey,
            rate_per_plate: f.rate,
          }))
        : [];

    onSave({
      dietaryMode,
      guestCount: safeGuests,
      selectedDishIds: [
        ...selectedDishes.map((d) => d.id),
        ...fishSnapshot.map((f) => f.id),
      ],
      dishesSnapshot: [
        ...selectedDishes.map((d) => ({
          id: d.id,
          name_bn: d.name_bn,
          name_hi: d.name_hi,
          name_en: d.name_en,
          veg_type: d.veg_type,
          course: d.course,
          rate_per_plate: d.rate_per_plate,
        })),
        ...fishSnapshot,
      ],
      perPlateTotal,
    });
  };

  return (
    <div className={isModalMode ? 'space-y-4 pb-6' : 'space-y-4 pb-44'}>
      {/* Printed Menu Card Header */}
      <div className="rounded-3xl bg-white border-2 border-[#C89B3C] p-4 sm:p-5 wedding-shadow text-center space-y-3 alpana-border">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 rounded-xl bg-[#FFF9F2] border border-[#E5C99E] text-[#8B1E2D] font-semibold text-[14.5px] inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.back}
          </button>
          <span className="text-[12.5px] font-bold tracking-widest uppercase text-[#8B1E2D] bg-[#FBF1E4] px-3 py-1 rounded-full">
            {lang === 'bn' ? 'হোটেল মেনু কার্ড' : lang === 'hi' ? 'मेनू कार्ड' : 'BANQUET MENU'}
          </span>
        </div>

        <div>
          <h2 className="text-[22px] sm:text-[26px] font-bold text-[#8B1E2D] font-serif-bn leading-tight">
            {lang === 'bn'
              ? 'শুভক্ষণ বিয়েবাড়ি মেনু কার্ড'
              : lang === 'hi'
              ? 'शुभक्षण विवाह मेनू कार्ड'
              : 'Shubhokkhon Banquet Menu Card'}
          </h2>
          <p className="mt-1 text-[14px] text-[#6E5D57]">{t.buildMenuSub}</p>
        </div>

        {/* Veg / Non-Veg Toggle */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleSwitchDietary('veg')}
            className={`min-h-[50px] px-3 rounded-2xl border-2 font-bold text-[15.5px] inline-flex items-center justify-center gap-2 transition-all ${
              dietaryMode === 'veg'
                ? 'bg-[#EEF8F2] border-[#1F8E4D] text-[#176E3B] shadow-sm'
                : 'bg-white border-[#DFCBB3] text-[#6E5D57]'
            }`}
          >
            <DietaryDot type="veg" size={16} />
            {t.vegLabel}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchDietary('nonveg')}
            className={`min-h-[50px] px-3 rounded-2xl border-2 font-bold text-[15.5px] inline-flex items-center justify-center gap-2 transition-all ${
              dietaryMode === 'nonveg'
                ? 'bg-[#FDF1F0] border-[#B3261E] text-[#8B1E2D] shadow-sm'
                : 'bg-white border-[#DFCBB3] text-[#6E5D57]'
            }`}
          >
            <DietaryDot type="nonveg" size={16} />
            {t.nonVegLabel}
          </button>
        </div>

        {dietaryMode === 'nonveg' && (
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setNonVegQuickFilter('all')}
              className={`min-h-[40px] px-4 rounded-full text-[13.5px] font-semibold border ${
                nonVegQuickFilter === 'all'
                  ? 'bg-[#8B1E2D] text-white border-[#8B1E2D]'
                  : 'bg-[#FFF9F2] text-[#0D254C] border-[#DFCBB3]'
              }`}
            >
              {t.allItems}
            </button>
            <button
              type="button"
              onClick={() => setNonVegQuickFilter('nonveg')}
              className={`min-h-[40px] px-4 rounded-full text-[13.5px] font-semibold border inline-flex items-center gap-1.5 ${
                nonVegQuickFilter === 'nonveg'
                  ? 'bg-[#B3261E] text-white border-[#B3261E]'
                  : 'bg-[#FFF9F2] text-[#0D254C] border-[#DFCBB3]'
              }`}
            >
              <DietaryDot type="nonveg" size={13} />
              {t.onlyNonVeg}
            </button>
          </div>
        )}

        <div className="rounded-xl bg-[#EEF8F2] border border-[#1F8E4D]/30 px-3 py-2 text-left text-[12px] text-[#176E3B]">
          <strong>{lang === 'bn' ? 'ফ্রি অন্তর্ভুক্ত (₹0): ' : 'Auto-included free (₹0): '}</strong>
          {defaultInclusions.map((inc) => inc.name_bn).join(' • ')}
        </div>
      </div>

      {/* 9×9 Fish Matrix Selector (Non-Veg only) */}
      {dietaryMode === 'nonveg' && (
        <section className="rounded-2xl bg-white border-2 border-[#C89B3C] overflow-hidden wedding-shadow">
          <div className="bg-gradient-to-r from-[#8B1E2D] to-[#6E1622] text-[#FFF9F2] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Fish className="w-5 h-5 text-[#F5D996] shrink-0" />
              <div>
                <h3 className="text-[16px] font-bold leading-tight">
                  {lang === 'bn'
                    ? 'মাছ ও চিংড়ি কাস্টম নির্বাচন (৯×৯ ম্যাট্রিক্স)'
                    : 'Fish & Prawn Matrix (9×9)'}
                </h3>
              </div>
            </div>
            <DietaryDot type="nonveg" size={15} />
          </div>

          <div className="p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={selectedFishIdx}
                onChange={(e) => setSelectedFishIdx(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFF9F2] border-2 border-[#E5C99E] font-bold text-[#0D254C]"
              >
                {fishMatrix.fishes.map((fish, idx) => (
                  <option key={fish} value={idx}>
                    {fish}
                  </option>
                ))}
              </select>
              <select
                value={selectedStyleIdx}
                onChange={(e) => setSelectedStyleIdx(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFF9F2] border-2 border-[#E5C99E] font-bold text-[#0D254C]"
              >
                {fishMatrix.styles.map((style, idx) => (
                  <option key={style} value={idx}>
                    {style} ({formatINR(fishMatrix.rates[activeFishName]?.[idx] ?? 0, lang)})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF5E8] border border-[#E5C99E] px-3 py-2">
              <p className="font-bold text-[#8B1E2D] text-[15px]">
                {activeFishName} — {activeStyleName}: {formatINR(activeFishPrice, lang)} / প্লেট
              </p>
              <button
                type="button"
                onClick={handleAddFishDish}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#8B1E2D] text-white font-bold text-[13.5px] inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                {lang === 'bn' ? 'যোগ করুন' : 'Add'}
              </button>
            </div>

            {selectedFishDishes.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedFishDishes.map((f) => (
                  <span
                    key={f.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF1F0] border border-[#B3261E]/30 text-[#8B1E2D] text-[13px] font-bold"
                  >
                    {f.fishName} ({f.cookStyle}) • {formatINR(f.rate, lang)}
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedFishDishes((prev) => prev.filter((x) => x.id !== f.id))
                      }
                      aria-label="Remove fish"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Classic Numbered Courses */}
      <div className="space-y-4">
        {visibleByCourse.map(({ courseKey, dishes }) => (
          <section
            key={courseKey}
            className="rounded-2xl bg-white border border-[#EBDCC8] overflow-hidden wedding-shadow"
          >
            <div className="px-4 py-3 bg-[#FFF5E8] border-b border-[#E5C99E] flex items-center justify-between">
              <h3 className="text-[16.5px] font-bold text-[#8B1E2D] font-serif-bn">
                {MENU_COURSE_LABELS[courseKey][lang]}
              </h3>
              <span className="text-[12.5px] font-semibold text-[#6E5D57]">
                {toLocalDigits(dishes.length, lang)}
              </span>
            </div>

            <div className="divide-y divide-[#F4E9DA]">
              {dishes.map((dish) => {
                const isFree = autoIncludedIds.has(dish.id);
                const selected = isFree || selectedIds.has(dish.id);
                return (
                  <button
                    key={dish.id}
                    type="button"
                    disabled={isFree}
                    onClick={() => toggleDish(dish.id)}
                    className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors min-h-[64px] ${
                      selected
                        ? 'bg-[#FBF1E4] border-l-4 border-l-[#8B1E2D]'
                        : 'bg-white hover:bg-[#FFFBF6]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-1">
                        <DietaryDot type={dish.veg_type} size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15.5px] font-bold text-[#0D254C] leading-snug">
                          {pickText(lang, dish.name_bn, dish.name_hi, dish.name_en)}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-[#6E5D57] leading-snug">
                          {dish.id}
                          {isFree ? ' • বিনামূল্যে অন্তর্ভুক্ত' : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <p className="text-[15px] font-bold text-[#8B1E2D]">
                          {formatINR(dish.rate_per_plate, lang)}
                        </p>
                        <p className="text-[11px] text-[#6E5D57]">
                          {lang === 'bn' ? '/ প্লেট' : lang === 'hi' ? '/ प्लेट' : '/ plate'}
                        </p>
                      </div>
                      {isFree ? (
                        <span className="px-2 py-1 rounded-full bg-[#EEF8F2] border border-[#1F8E4D]/40 text-[#176E3B] text-[11px] font-bold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          ফ্রি
                        </span>
                      ) : (
                        <span
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                            selected
                              ? 'bg-[#8B1E2D] border-[#8B1E2D] text-white'
                              : 'bg-white border-[#C8B29F] text-transparent'
                          }`}
                        >
                          <Check className="w-4 h-4" strokeWidth={3} />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Reassuring Micro-note */}
      <p className="text-[13.5px] text-center text-[#6E5D57] px-2">{t.menuVisitNote}</p>

      {/* Sticky Live Per-Plate Calculator Bar (Min 150 Guests) */}
      <div
        className={`${
          isModalMode
            ? 'sticky bottom-0 bg-white border-t-2 border-[#C89B3C] p-3.5 rounded-2xl wedding-shadow-lg'
            : 'fixed bottom-0 left-0 right-0 z-40 bg-white/98 backdrop-blur-md border-t-2 border-[#C89B3C] pb-safe wedding-shadow-lg'
        }`}
      >
        <div className={isModalMode ? 'space-y-2.5' : 'max-w-2xl mx-auto px-4 py-3 space-y-2.5'}>
          <div className="flex items-center justify-between gap-2 text-[14px]">
            <div>
              <span className="text-[#6E5D57]">{t.dishesSelected}: </span>
              <strong className="text-[#0D254C]">
                {toLocalDigits(totalSelectedCount, lang)}
              </strong>
            </div>
            <div>
              <span className="text-[#6E5D57]">{t.perPlateTotal}: </span>
              <strong className="text-[#8B1E2D] text-[17px]">
                {formatINR(perPlateTotal, lang)}
              </strong>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-[#FFF9F2] border border-[#E5C99E] rounded-xl px-2 py-1">
              <span className="text-[12.5px] font-semibold text-[#6E5D57] pl-1">
                {t.guestCountLabel}:
              </span>
              <button
                type="button"
                aria-label="Decrease guests"
                onClick={() => setGuestCount((g) => Math.max(150, g - 25))}
                className="w-8 h-8 rounded-lg bg-white border border-[#DFCBB3] flex items-center justify-center text-[#8B1E2D]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={150}
                max={5000}
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(150, Number(e.target.value) || 150))}
                className="w-14 text-center font-bold text-[15px] bg-transparent focus:outline-none"
              />
              <button
                type="button"
                aria-label="Increase guests"
                onClick={() => setGuestCount((g) => Math.min(5000, g + 25))}
                className="w-8 h-8 rounded-lg bg-white border border-[#DFCBB3] flex items-center justify-center text-[#8B1E2D]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="text-right">
              <p className="text-[11.5px] text-[#6E5D57]">{t.estimatedCatering}</p>
              <p className="text-[16.5px] font-bold text-[#1F8E4D]">
                {formatINR(estimatedTotal, lang)}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={totalSelectedCount === 0}
            onClick={handleConfirm}
            className="w-full min-h-[50px] rounded-2xl bg-[#8B1E2D] disabled:bg-[#CBBAB2] hover:bg-[#6E1622] text-white text-[16px] font-bold active:scale-[0.98] transition-all"
          >
            {initialSelection ? t.updateMenuInShortlist : t.addMenuToShortlist}
          </button>
        </div>
      </div>
    </div>
  );
}
