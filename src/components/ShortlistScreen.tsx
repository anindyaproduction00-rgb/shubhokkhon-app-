import React, { useMemo } from 'react';
import { ArrowLeft, Edit3, FileSpreadsheet, Heart, Info, UtensilsCrossed, X } from 'lucide-react';
import { UI_TEXT, pickText } from '../i18n/translations';
import type {
  AppSettings,
  CategoryKey,
  Language,
  ShortlistItem,
} from '../types';
import { formatINR, toLocalDigits } from '../utils/dateIST';
import {
  CATEGORY_ORDER,
  CATEGORY_STYLE,
  CategoryIcon,
  DietaryDot,
  getCategoryTitle,
} from '../utils/media';
import { computeItemLineTotal, computeOrderSubtotal } from '../utils/payments';

interface ShortlistScreenProps {
  lang: Language;
  settings: AppSettings;
  shortlist: ShortlistItem[];
  onBackHome: () => void;
  onOpenCategory: (category: CategoryKey) => void;
  onEditCustomMenu: (item: ShortlistItem) => void;
  onRemoveItem: (code: string) => void;
  onUpdateNote: (code: string, note: string) => void;
  onOpenSelectionSheet?: () => void;
  onProceedToBooking: () => void;
}

export function ShortlistScreen({
  lang,
  settings,
  shortlist,
  onBackHome,
  onOpenCategory,
  onEditCustomMenu,
  onRemoveItem,
  onUpdateNote,
  onOpenSelectionSheet,
  onProceedToBooking,
}: ShortlistScreenProps) {
  const t = UI_TEXT[lang];

  const grouped = useMemo(() => {
    const map = new Map<CategoryKey, ShortlistItem[]>();
    for (const it of shortlist) {
      const list = map.get(it.category) || [];
      list.push(it);
      map.set(it.category, list);
    }
    return CATEGORY_ORDER.filter((k) => map.has(k)).map((k) => ({
      category: k,
      items: map.get(k)!,
    }));
  }, [shortlist]);

  const estSubtotal = useMemo(() => computeOrderSubtotal(shortlist), [shortlist]);

  if (shortlist.length === 0) {
    return (
      <div className="space-y-4 pb-32">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[48px] px-3.5 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-semibold text-[15px] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-5 h-5" />
          {t.home}
        </button>

        <div className="rounded-3xl bg-white border border-[#EBDCC8] p-8 text-center space-y-4 wedding-shadow">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#FBF1E4] border border-[#E5C99E] text-[#8B1E2D] flex items-center justify-center">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-[20px] font-bold text-[#0D254C]">{t.emptyShortlistTitle}</h2>
          <p className="text-[15px] text-[#6E5D57] max-w-sm mx-auto">{t.emptyShortlistSub}</p>
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[52px] px-6 rounded-2xl bg-[#8B1E2D] text-white text-[16px] font-bold"
          >
            {t.exploreGallery}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-32">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[48px] px-3 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-semibold text-[15px] inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-5 h-5" />
          {t.home}
        </button>
        <h2 className="text-[20px] font-bold text-[#0D254C] truncate">{t.shortlist}</h2>
        <span className="text-[14px] font-bold text-[#8B1E2D]">
          {formatINR(estSubtotal, lang)}
        </span>
      </div>

      <div className="rounded-2xl bg-[#FBF1E4] border border-[#C89B3C]/60 p-3.5 flex items-start gap-2.5 text-[14.5px]">
        <Info className="w-5 h-5 text-[#8B1E2D] shrink-0 mt-0.5" />
        <p>
          {t.pencilFeeLabel}:{' '}
          <strong className="text-[#8B1E2D]">{formatINR(settings.Pencil_Fee, lang)}</strong>.{' '}
          {t.zeroCashWarning}
        </p>
      </div>

      <div className="space-y-4">
        {grouped.map(({ category, items }) => {
          const style = CATEGORY_STYLE[category];
          return (
            <section
              key={category}
              className="rounded-2xl bg-white border border-[#EBDCC8] overflow-hidden wedding-shadow"
            >
              <div className="px-4 py-3 bg-[#FFF5E8] border-b border-[#EBDCC8] flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#8B1E2D]">
                  <CategoryIcon category={category} className="w-5 h-5" />
                  <h3 className="text-[16px] font-bold">{getCategoryTitle(category, lang)}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCategory(category)}
                  className="text-[13.5px] font-semibold text-[#8B1E2D] underline"
                >
                  + {lang === 'bn' ? 'আরও' : lang === 'hi' ? 'और' : 'More'}
                </button>
              </div>

              <div className="divide-y divide-[#F4E9DA]">
                {items.map((item) => {
                  const title = pickText(lang, item.title_bn, item.title_hi, item.title_en);
                  const lineTotal = computeItemLineTotal(item);
                  return (
                    <div key={item.code} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div
                            className={`w-11 h-11 rounded-xl ${style.accentBg} border ${style.accentBorder} ${style.accentText} flex items-center justify-center shrink-0`}
                          >
                            {item.customMenu ? (
                              <UtensilsCrossed className="w-5 h-5" />
                            ) : (
                              <CategoryIcon category={category} className="w-5 h-5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="text-[12px] font-bold text-[#8B1E2D] bg-[#FBF1E4] px-1.5 py-0.5 rounded">
                              {item.code}
                            </span>
                            <h4 className="mt-1 text-[16px] font-bold text-[#0D254C] leading-snug">
                              {title}
                            </h4>
                            <p className="text-[15.5px] font-bold text-[#8B1E2D]">
                              {formatINR(lineTotal, lang)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.code)}
                          className="min-h-[42px] px-2.5 rounded-xl bg-[#FDF1F0] border border-[#F2C9C6] text-[#B3261E] text-[13px] font-bold inline-flex items-center gap-1 shrink-0"
                        >
                          <X className="w-4 h-4" />
                          {t.remove}
                        </button>
                      </div>

                      {item.customMenu && (
                        <div className="rounded-xl bg-[#FFF9F2] border border-[#E5C99E] p-3 space-y-2 text-[13.5px]">
                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-1.5 font-bold text-[#0D254C]">
                              <DietaryDot type={item.customMenu.dietaryMode} size={14} />
                              <span>
                                {toLocalDigits(item.customMenu.dishesSnapshot.length, lang)}{' '}
                                {lang === 'bn' ? 'টি পদ' : lang === 'hi' ? 'व्यंजन' : 'dishes'} •{' '}
                                {formatINR(item.customMenu.perPlateTotal, lang)}/plate ×{' '}
                                {toLocalDigits(item.customMenu.guestCount, lang)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onEditCustomMenu(item)}
                              className="inline-flex items-center gap-1 text-[#8B1E2D] font-bold underline"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                          </div>
                          <p className="text-[#6E5D57] line-clamp-2">
                            {item.customMenu.dishesSnapshot
                              .map((d) => pickText(lang, d.name_bn, d.name_hi, d.name_en))
                              .join(', ')}
                          </p>
                        </div>
                      )}

                      <input
                        type="text"
                        value={item.note}
                        onChange={(e) => onUpdateNote(item.code, e.target.value)}
                        placeholder={
                          lang === 'bn'
                            ? 'বিশেষ কোনো পছন্দ থাকলে লিখুন...'
                            : lang === 'hi'
                            ? 'कोई विशेष पसंद लिखें...'
                            : 'Optional note or preference...'
                        }
                        className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFF9F2] border border-[#DFCBB3] text-[14.5px]"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {onOpenSelectionSheet && (
        <button
          type="button"
          onClick={onOpenSelectionSheet}
          className="w-full min-h-[50px] px-5 rounded-2xl bg-[#FBF1E4] border-2 border-[#C89B3C] text-[#8B1E2D] text-[15.5px] font-bold inline-flex items-center justify-center gap-2"
        >
          <FileSpreadsheet className="w-5 h-5" />
          <span>
            {lang === 'bn'
              ? 'তাজা সিলেকশন ও এস্টিমেট শিট দেখুন / PDF'
              : lang === 'hi'
              ? 'एस्टिमेट शीट देखें / PDF'
              : 'Open Fresh Selection & Estimate Sheet'}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={onProceedToBooking}
        className="w-full min-h-[54px] px-5 rounded-2xl bg-[#8B1E2D] hover:bg-[#6E1622] text-white text-[16.5px] font-bold wedding-shadow-lg active:scale-[0.98] transition-all"
      >
        {t.proceedToBooking}
      </button>
    </div>
  );
}
