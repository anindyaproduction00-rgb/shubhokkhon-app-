import React from 'react';
import { UI_TEXT } from '../i18n/translations';
import type { Language, PaymentBreakdown } from '../types';
import { formatINR } from '../utils/dateIST';

interface PaymentBreakdownTableProps {
  breakdown: PaymentBreakdown;
  lang: Language;
  compact?: boolean;
}

export function PaymentBreakdownTable({
  breakdown,
  lang,
  compact = false,
}: PaymentBreakdownTableProps) {
  const t = UI_TEXT[lang];
  return (
    <div
      className={`rounded-2xl bg-[#FBF1E4] border border-[#C89B3C] ${
        compact ? 'p-3 text-[13.5px]' : 'p-4 text-[15px]'
      } space-y-1.5`}
    >
      <div className="flex justify-between">
        <span className="text-[#6E5D57]">{t.subtotalLabel}</span>
        <span className="font-semibold text-[#0D254C]">{formatINR(breakdown.subtotal, lang)}</span>
      </div>
      {breakdown.discount > 0 && (
        <div className="flex justify-between">
          <span className="text-[#6E5D57]">{t.discountLabel}</span>
          <span className="font-semibold text-[#1F8E4D]">
            − {formatINR(breakdown.discount, lang)}
          </span>
        </div>
      )}
      <div className="flex justify-between border-t border-[#DFCBB3] pt-1.5 font-bold text-[#0D254C]">
        <span>{t.finalTotalLabel}</span>
        <span className="text-[#8B1E2D]">{formatINR(breakdown.finalTotal, lang)}</span>
      </div>
      <div className="flex justify-between pt-1">
        <span className="text-[#6E5D57]">{t.pencilFeeLabel}</span>
        <span className="font-semibold text-[#1F8E4D]">
          − {formatINR(breakdown.pencilFee, lang)}
        </span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#6E5D57]">{t.dueAtVisitLabel}</span>
        <span className="font-bold text-[#8B1E2D]">
          {formatINR(breakdown.dueAtVisit, lang)}
        </span>
      </div>
      <div className="flex justify-between border-t border-[#C89B3C]/60 pt-1.5">
        <span className="text-[#6E5D57]">{t.dueAtEndLabel}</span>
        <span className="font-bold text-[#0D254C]">
          {formatINR(breakdown.dueAtEnd, lang)}
        </span>
      </div>
      {breakdown.excessAdvance > 0 && (
        <p className="text-[12.5px] font-medium text-[#176E3B] bg-[#EEF8F2] border border-[#1F8E4D]/30 rounded-xl p-2 mt-1">
          {t.excessAdjustedNote} ({formatINR(breakdown.excessAdvance, lang)})
        </p>
      )}
    </div>
  );
}
