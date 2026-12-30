import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { BRAND_NAMES, STATUS_LABELS, UI_TEXT, pickText } from '../i18n/translations';
import {
  customerConfirmOrderOTP,
  initiateDigitalPayment,
  isLiveBackendConfigured,
  listCustomerBookings,
  record90PercentPayment,
  recordFinalBalancePayment,
  sendOTP,
  submitItemFeedback,
  verifyOTP,
} from '../services/api';
import type {
  AppSettings,
  Booking,
  CustomerSession,
  Language,
} from '../types';
import {
  formatINR,
  formatLocalDate,
  getNowISTTimestamp,
  getSLACountdown,
} from '../utils/dateIST';
import { stampImageWithISTTimestamp } from '../utils/media';
import {
  calculatePostEventSettlement,
  computeItemLineTotal,
  getBookingBreakdown,
} from '../utils/payments';
import { PaymentBreakdownTable } from './PaymentBreakdownTable';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface CustomerBookingsScreenProps {
  lang: Language;
  settings: AppSettings;
  session: CustomerSession | null;
  onLogin: (session: CustomerSession) => void;
  onLogout: () => void;
  onOpenReceipt: (booking: Booking) => void;
  onBackHome: () => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export function CustomerBookingsScreen({
  lang,
  settings,
  session,
  onLogin,
  onLogout,
  onOpenReceipt,
  onBackHome,
  onToast,
}: CustomerBookingsScreenProps) {
  const t = UI_TEXT[lang];
  const [phoneInput, setPhoneInput] = useState(session?.phone || '');
  const [bookingIdFilter, setBookingIdFilter] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  // Per-action states
  const [activeOtpOrder, setActiveOtpOrder] = useState<string | null>(null);
  const [orderOtpInput, setOrderOtpInput] = useState('');
  const [complaintTarget, setComplaintTarget] = useState<{
    bookingId: string;
    lineId: string;
  } | null>(null);
  const [complaintReason, setComplaintReason] = useState('');
  const [complaintProofUrl, setComplaintProofUrl] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadBookings = async (phone: string, filter?: string) => {
    setLoading(true);
    try {
      const list = await listCustomerBookings(phone, filter);
      setBookings(list);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (session?.phone) {
      loadBookings(session.phone);
    }
  }, [session?.phone]);

  const handleSendLoginOtp = async () => {
    const res = await sendOTP(phoneInput, 'CUSTOMER_LOGIN');
    if (!res.ok) {
      onToast(res.error || 'OTP failed', 'error');
      return;
    }
    setOtpSent(true);
    if (res.demoOtp && !isLiveBackendConfigured() && !import.meta.env.PROD) {
      onToast(`OTP: ${res.demoOtp}`);
    } else {
      onToast(
        lang === 'bn'
          ? 'আপনার মোবাইলে OTP পাঠানো হয়েছে'
          : lang === 'hi'
          ? 'आपके मोबाइल पर OTP भेजा गया है'
          : 'OTP sent to your mobile'
      );
    }
  };

  const handleVerifyLogin = async () => {
    const res = await verifyOTP(phoneInput, otpCode);
    if (!res.ok) {
      onToast(res.error || 'Wrong OTP', 'error');
      return;
    }
    const cleanPhone = phoneInput.replace(/\D/g, '').slice(-10);
    const nextSession = { phone: cleanPhone, verifiedAtIST: getNowISTTimestamp() };
    onLogin(nextSession);
    await loadBookings(cleanPhone, bookingIdFilter);
  };

  const handleStartOrderOtp = async (booking: Booking) => {
    const res = await sendOTP(booking.phone, 'ORDER_CONFIRM');
    if (!res.ok) {
      onToast(res.error || 'OTP failed', 'error');
      return;
    }
    if (res.demoOtp && !isLiveBackendConfigured() && !import.meta.env.PROD) {
      onToast(`OTP: ${res.demoOtp}`);
    } else {
      onToast(
        lang === 'bn'
          ? 'আপনার মোবাইলে OTP পাঠানো হয়েছে'
          : lang === 'hi'
          ? 'आपके मोबाइल पर OTP भेजा गया है'
          : 'OTP sent to your mobile'
      );
    }
    setActiveOtpOrder(booking.booking_id);
    setOrderOtpInput('');
  };

  const handleConfirmOrderOtp = async (booking: Booking) => {
    setBusyId(booking.booking_id);
    try {
      const res = await customerConfirmOrderOTP(
        booking.booking_id,
        booking.phone,
        orderOtpInput
      );
      if (!res.ok) {
        onToast(res.error || 'OTP failed', 'error');
        return;
      }
      setActiveOtpOrder(null);
      onToast(lang === 'bn' ? '✓ অর্ডার OTP দিয়ে নিশ্চিত হয়েছে!' : 'Order OTP confirmed!');
      if (session) await loadBookings(session.phone);
    } finally {
      setBusyId(null);
    }
  };

  const handlePay90 = async (booking: Booking) => {
    const bd = getBookingBreakdown(booking);
    setBusyId(booking.booking_id);
    try {
      const pay = await initiateDigitalPayment({
        amountINR: bd.dueAtVisit,
        customerName: booking.customer_name,
        phone: booking.phone,
        description: `Post-Visit Balance Payment - ${booking.booking_id}`,
        razorpayKeyId: settings.Razorpay_Key_ID,
        brandName: settings.Brand_Name_EN,
      });
      if (!pay.ok || !pay.reference) {
        onToast(pay.error || 'Payment cancelled', 'error');
        return;
      }
      await record90PercentPayment(booking.booking_id, pay.reference);
      onToast(lang === 'bn' ? '✓ পেমেন্ট সফল! কাজ বুক করা হয়েছে।' : 'Payment completed! Jobs dispatched.');
      if (session) await loadBookings(session.phone);
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveItem = async (bookingId: string, lineId: string) => {
    setBusyId(`${bookingId}-${lineId}`);
    try {
      await submitItemFeedback({
        bookingId,
        lineId,
        decision: 'APPROVED',
        disputeSlaDays: settings.Dispute_SLA_Days,
      });
      onToast(lang === 'bn' ? '✓ কাজ অনুমোদন করা হয়েছে' : 'Item approved');
      if (session) await loadBookings(session.phone);
    } finally {
      setBusyId(null);
    }
  };

  const handleComplaintFile = async (file: File | null) => {
    if (!file) return;
    const stamped = await stampImageWithISTTimestamp(
      file,
      getNowISTTimestamp(),
      'COMPLAINT PROOF'
    );
    setComplaintProofUrl(stamped);
  };

  const handleSubmitComplaint = async () => {
    if (!complaintTarget) return;
    if (complaintReason.trim().length < 5) {
      onToast('Please enter a clear reason', 'error');
      return;
    }
    setBusyId(complaintTarget.bookingId);
    try {
      await submitItemFeedback({
        bookingId: complaintTarget.bookingId,
        lineId: complaintTarget.lineId,
        decision: 'DISPUTED',
        reason: complaintReason.trim(),
        proofUrl: complaintProofUrl,
        disputeSlaDays: settings.Dispute_SLA_Days,
      });
      setComplaintTarget(null);
      setComplaintReason('');
      setComplaintProofUrl('');
      onToast(
        lang === 'bn'
          ? 'অভিযোগ জমা হয়েছে। শুধু সংশ্লিষ্ট অংশ স্থগিত রেখে ৭ দিনে লিখিত সিদ্ধান্ত দেওয়া হবে।'
          : 'Complaint logged. 7-day Admin review started.'
      );
      if (session) await loadBookings(session.phone);
    } finally {
      setBusyId(null);
    }
  };

  const handlePayFinalBalance = async (booking: Booking, payableNow: number) => {
    setBusyId(`final-${booking.booking_id}`);
    try {
      const pay = await initiateDigitalPayment({
        amountINR: payableNow,
        customerName: booking.customer_name,
        phone: booking.phone,
        description: `Final Balance - ${booking.booking_id}`,
        razorpayKeyId: settings.Razorpay_Key_ID,
        brandName: settings.Brand_Name_EN,
      });
      if (!pay.ok || !pay.reference) return;
      await recordFinalBalancePayment(booking.booking_id, payableNow, pay.reference);
      onToast(lang === 'bn' ? '✓ বাকি পেমেন্ট সম্পন্ন!' : 'Final balance paid!');
      if (session) await loadBookings(session.phone);
    } finally {
      setBusyId(null);
    }
  };

  if (!session) {
    return (
      <div className="space-y-4 pb-28 max-w-md mx-auto">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[46px] px-3.5 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-semibold inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.home}
        </button>

        <div className="rounded-3xl bg-white border-2 border-[#C89B3C] p-5 space-y-4 wedding-shadow-lg">
          <div className="flex items-center gap-3">
            <ShubhokkhonLogo
              size={40}
              variant="badge"
              logoUrl={settings.Logo_URL}
              lang={lang}
              alt={BRAND_NAMES[lang]}
            />
            <div>
              <p className="text-[12px] font-bold text-[#C89B3C] tracking-wide">
                {BRAND_NAMES[lang]}
              </p>
              <h2 className="text-[21px] font-bold text-[#8B1E2D] leading-snug">
                {t.myBookings}
              </h2>
            </div>
          </div>
          <p className="text-[14.5px] text-[#6E5D57]">
            {lang === 'bn'
              ? 'বুকিং দেখতে মোবাইল নম্বর দিয়ে OTP যাচাই করুন।'
              : lang === 'hi'
              ? 'अपनी बुकिंग देखने के लिए मोबाइल नंबर से OTP सत्यापित करें।'
              : 'Verify your mobile number with OTP to view bookings, approve orders & pay online.'}
          </p>

          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder={
              lang === 'bn'
                ? '১০ সংখ্যার মোবাইল নম্বর'
                : lang === 'hi'
                ? '10 अंकों का मोबाइल नंबर'
                : '10-digit Mobile Number'
            }
            className="w-full min-h-[50px] px-3.5 rounded-xl border border-[#DFCBB3] text-[16px]"
          />
          <input
            type="text"
            value={bookingIdFilter}
            onChange={(e) => setBookingIdFilter(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'বুকিং আইডি (ঐচ্ছিক)'
                : lang === 'hi'
                ? 'बुकिंग आईडी (वैकल्पिक)'
                : 'Booking ID (Optional)'
            }
            className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#DFCBB3] text-[15px]"
          />

          {!otpSent ? (
            <button
              type="button"
              onClick={handleSendLoginOtp}
              className="w-full min-h-[50px] rounded-2xl bg-[#8B1E2D] text-white font-bold text-[16px]"
            >
              {lang === 'bn' ? 'OTP পাঠান' : 'Send OTP'}
            </button>
          ) : (
            <div className="space-y-2.5">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6-digit OTP"
                className="w-full min-h-[50px] px-3 rounded-xl border-2 border-[#C89B3C] text-center font-bold tracking-widest text-[18px]"
              />
              <button
                type="button"
                onClick={handleVerifyLogin}
                className="w-full min-h-[50px] rounded-2xl bg-[#1F8E4D] text-white font-bold text-[16px]"
              >
                {lang === 'bn' ? 'প্রবেশ করুন' : 'Verify & View Bookings'}
              </button>
            </div>
          )}

        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-28">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[46px] px-3 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-semibold inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.home}
        </button>
        <div className="text-right">
          <p className="text-[13px] text-[#6E5D57]">{session.phone}</p>
          <button
            type="button"
            onClick={onLogout}
            className="text-[13px] font-bold text-[#8B1E2D] underline"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Zero cash banner */}
      <div className="rounded-2xl bg-[#FFF5DE] border border-[#C89B3C] p-3 flex items-start gap-2 text-[14px] font-semibold">
        <ShieldAlert className="w-5 h-5 text-[#8B1E2D] shrink-0" />
        <span>{t.zeroCashWarning}</span>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#8B1E2D]" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#EBDCC8] p-8 text-center text-[#6E5D57]">
          No bookings found for {session.phone}.
        </div>
      ) : (
        bookings.map((booking) => {
          const bd = getBookingBreakdown(booking);
          const settle = calculatePostEventSettlement(booking);
          const reviewSla = booking.review_deadline_iso
            ? getSLACountdown(booking.review_deadline_iso, lang)
            : null;
          const canReportComplaint = !reviewSla || !reviewSla.isOverdue;

          return (
            <article
              key={booking.booking_id}
              className="rounded-3xl bg-white border-2 border-[#E5C99E] overflow-hidden wedding-shadow-lg"
            >
              <div className="bg-[#8B1E2D] text-[#FFF9F2] px-4 py-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-bold text-[#F5D996]">
                    {booking.booking_id} • v{booking.order_version}
                  </p>
                  <h3 className="text-[18px] font-bold leading-tight">
                    {booking.event_type} — {formatLocalDate(booking.event_date, lang)}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#C89B3C] text-[#0D254C] text-[12px] font-bold shrink-0">
                  {STATUS_LABELS[booking.status][lang]}
                </span>
              </div>

              <div className="p-4 space-y-4">
                {/* Item List (NEVER show vendor names!) */}
                <div className="rounded-2xl border border-[#EBDCC8] divide-y divide-[#F4E9DA]">
                  {booking.items.map((item) => {
                    const title = pickText(lang, item.title_bn, item.title_hi, item.title_en);
                    const total = computeItemLineTotal(item);
                    const isDisputed = item.review_status === 'DISPUTED';
                    const isApproved = item.review_status === 'APPROVED';

                    return (
                      <div key={item.line_id} className="p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[12px] font-bold text-[#8B1E2D] bg-[#FBF1E4] px-1.5 py-0.5 rounded">
                              {item.code}
                            </span>
                            <p className="mt-1 font-bold text-[15.5px] text-[#0D254C]">
                              {title}
                            </p>
                            {item.note && (
                              <p className="text-[13px] text-[#6E5D57]">{item.note}</p>
                            )}
                          </div>
                          <span className="font-bold text-[#8B1E2D] shrink-0">
                            {formatINR(total, lang)}
                          </span>
                        </div>

                        {/* Completion Proof Photo (No Vendor Identity Shown!) */}
                        {item.completion_proof_url && (
                          <div className="rounded-xl bg-[#FFF9F2] border border-[#E5C99E] p-2 space-y-1.5">
                            <p className="text-[12px] font-bold text-[#6E5D57]">
                              {lang === 'bn' ? 'কাজের প্রমাণের ছবি (শুভক্ষণ)' : 'Work Proof (Shubhokkhon)'} •{' '}
                              {item.completion_proof_at_ist}
                            </p>
                            <img
                              src={item.completion_proof_url}
                              alt="Work proof"
                              className="w-full max-h-48 object-cover rounded-lg"
                            />
                          </div>
                        )}

                        {/* Post-event Review Buttons */}
                        {(booking.status === 'WORK_DONE_REVIEW_WINDOW' ||
                          booking.status === 'DISPUTE_UNDER_REVIEW' ||
                          item.completion_proof_url) && (
                          <div>
                            {isApproved ? (
                              <span className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#176E3B] bg-[#EEF8F2] px-3 py-1 rounded-full">
                                <CheckCircle2 className="w-4 h-4" />
                                {t.itemOk}
                              </span>
                            ) : isDisputed ? (
                              <div className="rounded-xl bg-[#FDF1F0] border border-[#B3261E]/40 p-3 text-[13.5px] space-y-1">
                                <p className="font-bold text-[#B3261E] inline-flex items-center gap-1">
                                  <AlertTriangle className="w-4 h-4" />
                                  {t.itemComplaint} (Dispute Under Review)
                                </p>
                                <p className="text-[#0D254C]">{item.complaint_reason}</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  disabled={busyId === `${booking.booking_id}-${item.line_id}`}
                                  onClick={() => handleApproveItem(booking.booking_id, item.line_id)}
                                  className="min-h-[44px] rounded-xl bg-[#1F8E4D] text-white text-[14px] font-bold"
                                >
                                  {t.itemOk}
                                </button>
                                <button
                                  type="button"
                                  disabled={!canReportComplaint}
                                  onClick={() =>
                                    setComplaintTarget({
                                      bookingId: booking.booking_id,
                                      lineId: item.line_id,
                                    })
                                  }
                                  className="min-h-[44px] rounded-xl bg-[#FDF1F0] border border-[#B3261E] text-[#B3261E] disabled:opacity-40 text-[14px] font-bold"
                                >
                                  {t.itemComplaint}
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Exact Payment Breakdown */}
                <PaymentBreakdownTable breakdown={bd} lang={lang} />

                {/* Stage 3: Customer OTP Order Approval */}
                {booking.status === 'PENDING_CUSTOMER_OTP' && !booking.order_otp_confirmed && (
                  <div className="rounded-2xl bg-[#FFF5DE] border-2 border-[#C89B3C] p-4 space-y-3">
                    <p className="text-[15px] font-bold text-[#8B1E2D]">
                      {lang === 'bn'
                        ? 'এক্সিকিউটিভ আপনার অর্ডার পাঠিয়েছেন — সব আইটেম ও দাম মিলিয়ে OTP দিয়ে নিশ্চিত করুন:'
                        : 'Inspect every item and confirm this order with OTP:'}
                    </p>
                    {activeOtpOrder === booking.booking_id ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={orderOtpInput}
                          onChange={(e) => setOrderOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="6-digit OTP"
                          className="flex-1 min-h-[48px] px-3 rounded-xl bg-white border border-[#8B1E2D] text-center font-bold tracking-widest"
                        />
                        <button
                          type="button"
                          disabled={busyId === booking.booking_id || orderOtpInput.length !== 6}
                          onClick={() => handleConfirmOrderOtp(booking)}
                          className="min-h-[48px] px-4 rounded-xl bg-[#1F8E4D] text-white font-bold"
                        >
                          Confirm
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStartOrderOtp(booking)}
                        className="w-full min-h-[50px] rounded-xl bg-[#8B1E2D] text-white font-bold text-[15.5px]"
                      >
                        {t.confirmOrderOTP}
                      </button>
                    )}
                  </div>
                )}

                {/* Stage 4: Pay Remaining Balance Online (Zero Cash) */}
                {booking.status === 'ORDER_CONFIRMED_DUE_90' && booking.paid_90_amount === 0 && (
                  <button
                    type="button"
                    disabled={busyId === booking.booking_id}
                    onClick={() => handlePay90(booking)}
                    className="w-full min-h-[52px] rounded-2xl bg-[#8B1E2D] text-white font-bold text-[16px] inline-flex items-center justify-center gap-2"
                  >
                    {busyId === booking.booking_id ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <ShieldCheck className="w-5 h-5" />
                    )}
                    {t.dueAtVisitLabel}: {formatINR(bd.dueAtVisit, lang)}
                  </button>
                )}

                {/* Stage 6 & 7: Smart Partial Hold & Undisputed Balance Payment */}
                {(booking.status === 'WORK_DONE_REVIEW_WINDOW' ||
                  booking.status === 'DISPUTE_UNDER_REVIEW') && (
                  <div className="rounded-2xl bg-[#FFF9F2] border border-[#C89B3C] p-4 space-y-2 text-[14.5px]">
                    {reviewSla && (
                      <p className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#8B1E2D]">
                        <Clock className="w-4 h-4" />
                        48h Review Window: {reviewSla.label}
                      </p>
                    )}
                    <div className="flex justify-between">
                      <span>Remaining Balance</span>
                      <strong>{formatINR(settle.remainingBalance, lang)}</strong>
                    </div>
                    {settle.heldAmount > 0 && (
                      <div className="flex justify-between text-[#B3261E]">
                        <span>Held for Disputed Item(s)</span>
                        <strong>− {formatINR(settle.heldAmount, lang)}</strong>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-[#DFCBB3] pt-2 text-[16px] font-bold">
                      <span>Payable Now (Undisputed)</span>
                      <span className="text-[#8B1E2D]">{formatINR(settle.payableNow, lang)}</span>
                    </div>
                    {settle.payableNow > 0 && (
                      <button
                        type="button"
                        disabled={busyId === `final-${booking.booking_id}`}
                        onClick={() => handlePayFinalBalance(booking, settle.payableNow)}
                        className="w-full min-h-[50px] mt-1 rounded-xl bg-[#1F8E4D] text-white font-bold"
                      >
                        Pay Undisputed {formatINR(settle.payableNow, lang)} In-App
                      </button>
                    )}
                  </div>
                )}

                {booking.admin_note && (
                  <div className="rounded-xl bg-[#EEF8F2] border border-[#1F8E4D]/40 p-3 text-[13.5px]">
                    <p className="font-bold text-[#176E3B]">Admin Written Decision:</p>
                    <p className="text-[#0D254C] mt-0.5">{booking.admin_note}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onOpenReceipt(booking)}
                  className="w-full min-h-[46px] rounded-xl border-2 border-[#8B1E2D] text-[#8B1E2D] font-bold inline-flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  {t.printReceipt}
                </button>
              </div>
            </article>
          );
        })
      )}

      {/* Complaint Proof Upload Modal */}
      {complaintTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#0D254C]/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setComplaintTarget(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 wedding-shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[19px] font-bold text-[#B3261E]">
              {t.itemComplaint}
            </h3>
            <p className="text-[13.5px] text-[#6E5D57]">
              Only this item&apos;s share will be held while Admin reviews within 7 days.
              Honest complaints are never treated as defamation.
            </p>
            <textarea
              rows={3}
              value={complaintReason}
              onChange={(e) => setComplaintReason(e.target.value)}
              placeholder="Describe the issue clearly..."
              className="w-full p-3 rounded-xl border border-[#DFCBB3] text-[15px]"
            />
            <label className="w-full min-h-[48px] px-4 rounded-xl bg-[#FBF1E4] border border-dashed border-[#C89B3C] text-[#8B1E2D] font-bold flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              {complaintProofUrl ? 'Proof Photo Attached ✓' : 'Upload Proof Photo'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleComplaintFile(e.target.files?.[0] || null)}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setComplaintTarget(null)}
                className="min-h-[48px] rounded-xl bg-[#F3EFEA] font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitComplaint}
                className="min-h-[48px] rounded-xl bg-[#B3261E] text-white font-bold"
              >
                Submit Dispute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
