import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Eye, Plus, UtensilsCrossed } from 'lucide-react';
import { UI_TEXT, pickText } from '../i18n/translations';
import type { CatalogItem, CategoryKey, Language } from '../types';
import { formatINR } from '../utils/dateIST';
import {
  CATEGORY_STYLE,
  CatalogImage,
  getCategorySubtitle,
  getCategoryTitle,
  parseImageUrls,
} from '../utils/media';

interface GalleryScreenProps {
  lang: Language;
  category: CategoryKey;
  items: CatalogItem[];
  shortlistCodes: Set<string>;
  onBack: () => void;
  onSelectItem: (item: CatalogItem, category: CategoryKey) => void;
  onToggleShortlist: (item: CatalogItem, category: CategoryKey) => void;
  onOpenMenuBuilder: () => void;
}

export function GalleryScreen({
  lang,
  category,
  items,
  shortlistCodes,
  onBack,
  onSelectItem,
  onToggleShortlist,
  onOpenMenuBuilder,
}: GalleryScreenProps) {
  const t = UI_TEXT[lang];
  const style = CATEGORY_STYLE[category];
  const filters = style.subFilters[lang];
  const [filterIdx, setFilterIdx] = useState(0);

  const visibleItems = useMemo(() => {
    const active = items.filter((i) => i.is_active);
    if (filterIdx === 0) return active;
    const bnFilter = style.subFilters.bn[filterIdx];
    return active.filter((i) => i.sub_category.includes(bnFilter) || bnFilter.includes(i.sub_category));
  }, [items, filterIdx, style.subFilters.bn]);

  return (
    <div className="space-y-4 pb-32">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] px-3.5 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-semibold text-[15px] inline-flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
          {t.back}
        </button>
        <div className="min-w-0">
          <h2 className="text-[20px] font-bold text-[#0D254C] truncate">
            {getCategoryTitle(category, lang)}
          </h2>
          <p className="text-[13.5px] text-[#6E5D57] truncate">
            {getCategorySubtitle(category, lang)}
          </p>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {filters.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setFilterIdx(idx)}
            className={`min-h-[46px] px-4 rounded-full text-[14.5px] font-semibold whitespace-nowrap border shrink-0 transition-all ${
              filterIdx === idx
                ? 'bg-[#8B1E2D] text-white border-[#8B1E2D]'
                : 'bg-white text-[#0D254C] border-[#DFCBB3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleItems.map((item) => {
          const title = pickText(lang, item.title_bn, item.title_hi, item.title_en);
          const badge = pickText(lang, item.badge_bn, item.badge_hi, item.badge_en);
          const extra = pickText(lang, item.extra_meta_bn, item.extra_meta_hi, item.extra_meta_en);
          const firstImg = parseImageUrls(item.image_urls)[0] || '';
          const isAdded = shortlistCodes.has(item.code);

          return (
            <article
              key={item.code}
              className="bg-white rounded-2xl border border-[#EBDCC8] overflow-hidden wedding-shadow flex flex-col"
            >
              <button
                type="button"
                onClick={() =>
                  item.is_catering_builder
                    ? onOpenMenuBuilder()
                    : onSelectItem(item, category)
                }
                className="relative w-full aspect-[16/10] bg-[#FBF1E4] text-left block"
              >
                <CatalogImage
                  url={firstImg}
                  alt={title}
                  category={category}
                  code={item.code}
                  label={getCategoryTitle(category, lang)}
                  className="w-full h-full"
                />
                {badge && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#C89B3C] text-[#0D254C] text-[12px] font-bold shadow">
                    {badge}
                  </span>
                )}
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between text-[12.5px] text-[#6E5D57] mb-1">
                    <span>{item.sub_category}</span>
                    <span className="font-bold text-[#8B1E2D]">{item.code}</span>
                  </div>
                  <h3 className="text-[17px] font-bold text-[#0D254C] leading-snug">
                    {title}
                  </h3>
                  <p className="mt-1 text-[17.5px] font-bold text-[#8B1E2D]">
                    {item.is_catering_builder
                      ? lang === 'bn'
                        ? 'নিজের মতো সাজান'
                        : lang === 'hi'
                        ? 'अपनी पसंद से बनाएँ'
                        : 'Build Your Plate'
                      : `${formatINR(item.base_price, lang)}${
                          item.price_unit === 'per_plate'
                            ? ' / plate'
                            : item.price_unit === 'per_day'
                            ? ' / day'
                            : ''
                        }`}
                  </p>
                  {extra && (
                    <p className="mt-1 text-[13px] text-[#6E5D57] line-clamp-2">
                      {extra}
                    </p>
                  )}
                </div>

                {item.is_catering_builder ? (
                  <button
                    type="button"
                    onClick={onOpenMenuBuilder}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#8B1E2D] text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform"
                  >
                    <UtensilsCrossed className="w-4 h-4" />
                    {t.buildMenuCTA}
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#F4E9DA]">
                    <button
                      type="button"
                      onClick={() => onSelectItem(item, category)}
                      className="min-h-[48px] px-3 rounded-xl border-2 border-[#8B1E2D]/30 bg-[#FFF9F2] text-[#8B1E2D] text-[14.5px] font-bold inline-flex items-center justify-center gap-1"
                    >
                      <Eye className="w-4 h-4" />
                      {t.viewDetails}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleShortlist(item, category)}
                      className={`min-h-[48px] px-3 rounded-xl text-[14.5px] font-bold inline-flex items-center justify-center gap-1 ${
                        isAdded ? 'bg-[#1F8E4D] text-white' : 'bg-[#8B1E2D] text-white'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          {t.addedToList}
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          {t.addToList}
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
