import React from 'react';
import { Home as HomeIcon, MessageCircle, Printer } from 'lucide-react';
import { BRAND_NAMES, STATUS_LABELS, UI_TEXT, getBrandTagline, pickText } from '../i18n/translations';
import type { AppSettings, Booking, Language } from '../types';
import { formatINR, formatLocalDate } from '../utils/dateIST';
import { computeItemLineTotal, getBookingBreakdown } from '../utils/payments';
import { PaymentBreakdownTable } from './PaymentBreakdownTable';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface ReceiptScreenProps {
  lang: Language;
  settings: AppSettings;
  booking: Booking;
  onGoHome: () => void;
}

export function ReceiptScreen({
  lang,
  settings,
  booking,
  onGoHome,
}: ReceiptScreenProps) {
  const t = UI_TEXT[lang];
  const bd = getBookingBreakdown(booking);
  const totalPaid =
    booking.pencil_fee + (booking.paid_90_amount || 0) + (booking.paid_final_amount || 0);
  const balanceRemaining = Math.max(
    0,
    bd.finalTotal - totalPaid - (booking.refunded_amount || 0)
  );

  const summaryLines = [
    `${BRAND_NAMES[lang]} — ${booking.booking_id}`,
    `${booking.customer_name} (${booking.phone})`,
    `${booking.event_type} | ${booking.event_date}`,
    `${t.finalTotalLabel}: ${formatINR(bd.finalTotal)}`,
    `${t.pencilFeeLabel}: ${formatINR(booking.pencil_fee)}`,
    `${t.dueAtVisitLabel}: ${formatINR(bd.dueAtVisit)}`,
    ...(bd.dueAtEnd > 0 ? [`${t.dueAtEndLabel}: ${formatINR(bd.dueAtEnd)}`] : []),
    `Status: ${STATUS_LABELS[booking.status][lang]}`,
    t.zeroCashWarning,
  ].join('\n');

  const waUrl = `https://wa.me/${String(settings.WhatsApp_Number ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(summaryLines)}`;

  return (
    <div className="space-y-4 pb-28">
      <article className="print-only-receipt bg-white rounded-3xl border-2 border-[#C89B3C] overflow-hidden wedding-shadow-lg">
        <header className="bg-[#8B1E2D] text-[#FFF9F2] px-5 py-5 text-center space-y-1.5">
          <div className="flex items-center justify-center gap-3">
            <ShubhokkhonLogo
              size={52}
              variant="print"
              logoUrl={settings.Logo_URL}
              lang={lang}
              alt={BRAND_NAMES[lang]}
              className="shrink-0"
            />
            <h2
              className={`text-[28px] sm:text-[32px] font-bold leading-relaxed py-0.5 ${
                lang === 'bn'
                  ? 'font-serif-bn'
                  : lang === 'hi'
                  ? 'font-sans-hi'
                  : 'font-display-en'
              }`}
            >
              {BRAND_NAMES[lang]}
            </h2>
          </div>

          <div
            className="mx-auto flex items-center justify-center gap-2 w-24"
            aria-hidden="true"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#F5D996]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#F5D996] shrink-0" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#F5D996]" />
          </div>

          <p className="text-[13.5px] text-[#F5D996] font-medium leading-relaxed">
            {getBrandTagline(lang, settings)}
          </p>
          <p className="text-[12px] text-[#FFF9F2]/85">{t.singleBannerNote}</p>
          <span className="inline-block mt-1 px-4 py-1 rounded-full bg-[#FFF9F2] text-[#8B1E2D] text-[14.5px] font-bold">
            {booking.booking_id} • v{booking.order_version}
          </span>
        </header>

        <div className="relative overflow-hidden">
          {/* Subtle centered brand watermark (renders cleanly in print too) */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.05] z-0"
            aria-hidden="true"
          >
            <ShubhokkhonLogo
              size={220}
              variant="print"
              logoUrl={settings.Logo_URL}
              lang={lang}
              alt=""
            />
          </div>

          <div className="relative z-10 p-4 sm:p-6 space-y-4">
          <div className="rounded-xl bg-[#FBF1E4] border border-[#C89B3C] px-3.5 py-2.5 text-center font-bold text-[#8B1E2D]">
            {STATUS_LABELS[booking.status][lang]}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14.5px]">
            <div className="rounded-xl bg-[#FFF9F2] border border-[#EBDCC8] p-3">
              <p className="font-bold text-[#8B1E2D] text-[13px]">Customer</p>
              <p className="font-bold text-[16px]">{booking.customer_name}</p>
              <p>{booking.phone}</p>
              <p className="text-[#6E5D57] text-[13.5px]">
                {booking.address}, {booking.landmark}, {booking.kolkata_zone} - {booking.pin_code}
              </p>
            </div>
            <div className="rounded-xl bg-[#FFF9F2] border border-[#EBDCC8] p-3">
              <p className="font-bold text-[#8B1E2D] text-[13px]">Event & Visit</p>
              <p><strong>{booking.event_type}</strong></p>
              <p>{formatLocalDate(booking.event_date, lang)}</p>
              <p className="text-[13.5px] text-[#6E5D57]">
                Visit: {formatLocalDate(booking.visit_date, lang)} ({booking.visit_slot})
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EBDCC8] divide-y divide-[#F4E9DA]">
            {booking.items.map((it) => (
              <div key={it.line_id} className="p-3 flex justify-between gap-2 text-[14.5px]">
                <div>
                  <p className="font-bold">
                    [{it.code}] {pickText(lang, it.title_bn, it.title_hi, it.title_en)}
                  </p>
                  {it.note && <p className="text-[12.5px] text-[#6E5D57]">{it.note}</p>}
                </div>
                <span className="font-bold shrink-0">
                  {formatINR(computeItemLineTotal(it), lang)}
                </span>
              </div>
            ))}
          </div>

          <PaymentBreakdownTable breakdown={bd} lang={lang} />

          <div className="rounded-xl bg-[#FFF9F2] border border-[#EBDCC8] p-3 text-[14px] space-y-1">
            <div className="flex justify-between">
              <span>Pencil Paid ({booking.pencil_utr_or_ref})</span>
              <strong>{formatINR(booking.pencil_fee, lang)}</strong>
            </div>
            <div className="flex justify-between">
              <span>{lang === 'bn' ? 'ভিজিট-পরবর্তী পেমেন্ট' : lang === 'hi' ? 'विज़िट के बाद भुगतान' : 'Post-Visit Paid'} ({booking.paid_90_ref || '—'})</span>
              <strong>{formatINR(booking.paid_90_amount, lang)}</strong>
            </div>
            <div className="flex justify-between">
              <span>{lang === 'bn' ? 'চূড়ান্ত পেমেন্ট' : lang === 'hi' ? 'अंतिम भुगतान' : 'Final Paid'} ({booking.paid_final_ref || '—'})</span>
              <strong>{formatINR(booking.paid_final_amount, lang)}</strong>
            </div>
            {booking.refunded_amount > 0 && (
              <div className="flex justify-between text-[#176E3B]">
                <span>Refunded</span>
                <strong>{formatINR(booking.refunded_amount, lang)}</strong>
              </div>
            )}
            <div className="flex justify-between border-t border-[#DFCBB3] pt-1 font-bold text-[#8B1E2D]">
              <span>Remaining Due</span>
              <span>{formatINR(balanceRemaining, lang)}</span>
            </div>
          </div>

          <div className="text-[12px] text-[#6E5D57] border-t border-dashed border-[#DFCBB3] pt-2.5 space-y-1">
            <p>{t.zeroCashWarning}</p>
            <p>
              Policy: {booking.policy_version} • Consent OTP: {booking.consent_otp_timestamp_ist}
              {booking.order_otp_confirmed ? ` • Order OTP: ${booking.order_otp_timestamp_ist}` : ''}
            </p>
          </div>
          </div>
        </div>
      </article>

      <div className="no-print space-y-2.5">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[52px] rounded-2xl bg-[#1F8E4D] text-white text-[16.5px] font-bold flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-5 h-5" />
          {t.sendWhatsApp}
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full min-h-[50px] rounded-2xl bg-white border-2 border-[#8B1E2D] text-[#8B1E2D] text-[16px] font-bold flex items-center justify-center gap-2"
        >
          <Printer className="w-5 h-5" />
          {t.printReceipt}
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="w-full min-h-[48px] text-[#6E5D57] font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <HomeIcon className="w-4 h-4" />
          {t.home}
        </button>
      </div>
    </div>
  );
}
