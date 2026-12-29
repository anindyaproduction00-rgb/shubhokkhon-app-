import React, { useEffect, useState } from 'react';
import { Check, Info, Play, Plus, X } from 'lucide-react';
import { UI_TEXT, pickText } from '../i18n/translations';
import type { CatalogItem, CategoryKey, Language } from '../types';
import { formatINR } from '../utils/dateIST';
import {
  CatalogImage,
  getCategoryTitle,
  normalizeYouTubeEmbedUrl,
  parseImageUrls,
} from '../utils/media';

interface ItemDetailsModalProps {
  lang: Language;
  item: CatalogItem;
  category: CategoryKey;
  isShortlisted: boolean;
  onClose: () => void;
  onToggleShortlist: (item: CatalogItem, category: CategoryKey) => void;
}

export function ItemDetailsModal({
  lang,
  item,
  category,
  isShortlisted,
  onClose,
  onToggleShortlist,
}: ItemDetailsModalProps) {
  const t = UI_TEXT[lang];
  const images = parseImageUrls(item.image_urls);
  const videoUrl = normalizeYouTubeEmbedUrl(item.video_url);
  const [tab, setTab] = useState<'photos' | 'video'>('photos');

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const title = pickText(lang, item.title_bn, item.title_hi, item.title_en);
  const desc = pickText(lang, item.desc_bn, item.desc_hi, item.desc_en);
  const extra = pickText(lang, item.extra_meta_bn, item.extra_meta_hi, item.extra_meta_en);
  const inclusions =
    lang === 'hi' && item.inclusions_hi.length
      ? item.inclusions_hi
      : lang === 'en' && item.inclusions_en.length
      ? item.inclusions_en
      : item.inclusions_bn;
  const exclusions =
    lang === 'hi' && item.exclusions_hi.length
      ? item.exclusions_hi
      : lang === 'en' && item.exclusions_en.length
      ? item.exclusions_en
      : item.exclusions_bn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0D254C]/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[92dvh] bg-[#FFF9F2] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col wedding-shadow-lg animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-[#EBDCC8] shrink-0">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] text-[13px] font-bold">
              {item.code}
            </span>
            <span className="text-[14px] text-[#6E5D57]">
              {getCategoryTitle(category, lang)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#FBF1E4] text-[#0D254C] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {videoUrl && (
            <div className="flex gap-2 p-3 bg-white border-b border-[#F4E9DA]">
              <button
                type="button"
                onClick={() => setTab('photos')}
                className={`flex-1 min-h-[42px] rounded-xl text-[14px] font-semibold ${
                  tab === 'photos' ? 'bg-[#8B1E2D] text-white' : 'bg-[#FBF1E4] text-[#0D254C]'
                }`}
              >
                Photos
              </button>
              <button
                type="button"
                onClick={() => setTab('video')}
                className={`flex-1 min-h-[42px] rounded-xl text-[14px] font-semibold inline-flex items-center justify-center gap-1 ${
                  tab === 'video' ? 'bg-[#8B1E2D] text-white' : 'bg-[#FBF1E4] text-[#0D254C]'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                Video
              </button>
            </div>
          )}

          {tab === 'video' && videoUrl ? (
            <div className="aspect-video bg-[#0D254C]">
              <iframe
                src={videoUrl}
                title={title}
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          ) : (
            <div className="aspect-[16/10] bg-[#FBF1E4]">
              <CatalogImage
                url={images[0] || ''}
                alt={title}
                category={category}
                code={item.code}
                label={getCategoryTitle(category, lang)}
                className="w-full h-full"
              />
            </div>
          )}

          <div className="p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="text-[22px] font-bold text-[#0D254C] leading-snug">{title}</h2>
              <p className="mt-1 text-[15px] text-[#6E5D57]">{desc}</p>
              <p className="mt-2 text-[22px] font-bold text-[#8B1E2D]">
                {formatINR(item.base_price, lang)}
              </p>
            </div>

            {extra && (
              <div className="rounded-2xl bg-[#FBF1E4] border border-[#E5C99E] p-3 flex items-start gap-2 text-[14.5px]">
                <Info className="w-5 h-5 text-[#8B1E2D] shrink-0 mt-0.5" />
                <span>{extra}</span>
              </div>
            )}

            {inclusions.length > 0 && (
              <div className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-2">
                <h3 className="text-[16px] font-bold text-[#1F8E4D]">
                  {lang === 'bn' ? '✓ প্যাকেজে যা থাকছে' : lang === 'hi' ? '✓ पैकेज में शामिल' : '✓ Included'}
                </h3>
                <ul className="space-y-1.5 text-[15px]">
                  {inclusions.map((inc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#1F8E4D] shrink-0 mt-1" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {exclusions.length > 0 && (
              <div className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-2">
                <h3 className="text-[15.5px] font-bold text-[#6E5D57]">
                  {lang === 'bn' ? '• যা আলাদা চার্জ হতে পারে' : lang === 'hi' ? '• जो अलग देय हो सकता है' : '• Potential Extras'}
                </h3>
                <ul className="space-y-1 text-[14.5px] text-[#6E5D57]">
                  {exclusions.map((ex, i) => (
                    <li key={i}>• {ex}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="p-3.5 bg-white border-t border-[#EBDCC8] pb-safe shrink-0">
          <button
            type="button"
            onClick={() => onToggleShortlist(item, category)}
            className={`w-full min-h-[52px] rounded-2xl text-[16px] font-bold inline-flex items-center justify-center gap-2 ${
              isShortlisted ? 'bg-[#1F8E4D] text-white' : 'bg-[#8B1E2D] text-white'
            }`}
          >
            {isShortlisted ? (
              <>
                <Check className="w-5 h-5" />
                {t.addedToList}
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                {t.addToList}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
