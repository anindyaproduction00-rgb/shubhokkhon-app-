import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  EVENT_TYPES_I18N,
  MAKEUP_TIMES_I18N,
  UI_TEXT,
  VISIT_SLOTS_I18N,
} from '../i18n/translations';
import {
  createPencilBooking,
  initiateDigitalPayment,
  isLiveBackendConfigured,
  sendOTP,
  verifyOTP,
} from '../services/api';
import type {
  AppSettings,
  Booking,
  Language,
  OrderLineItem,
  ShortlistItem,
} from '../types';
import {
  addDaysIST,
  diffDaysIST,
  formatINR,
  formatLocalDate,
  getMinEventDateIST,
  getNowISTTimestamp,
  getTodayIST,
  toLocalDigits,
} from '../utils/dateIST';

interface BookingFormScreenProps {
  lang: Language;
  settings: AppSettings;
  shortlist: ShortlistItem[];
  selectedArea?: string;
  nearestLocation?: string;
  initialGuestCount?: number;
  onBack: () => void;
  onBookingCreated: (booking: Booking) => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export function BookingFormScreen({
  lang,
  settings,
  shortlist,
  selectedArea = '',
  nearestLocation = '',
  initialGuestCount = 150,
  onBack,
  onBookingCreated,
  onToast,
}: BookingFormScreenProps) {
  const t = UI_TEXT[lang];
  const todayIST = getTodayIST();
  const minEventDate = getMinEventDateIST(settings.Min_Advance_Days);
  const minVisitDate = addDaysIST(todayIST, 1);

  const zones = useMemo(
    () =>
      String(settings.Active_Zones ?? '').split(',')
        .map((z) => z.trim())
        .filter(Boolean),
    [settings.Active_Zones]
  );

  const eventTypes = EVENT_TYPES_I18N[lang];
  const visitSlots = VISIT_SLOTS_I18N[lang];
  const makeupTimes = MAKEUP_TIMES_I18N[lang];

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState(eventTypes[0]);
  const [eventDate, setEventDate] = useState(minEventDate);
  const [address, setAddress] = useState(selectedArea || '');
  const [landmark, setLandmark] = useState(nearestLocation || '');
  const [pinCode, setPinCode] = useState('');
  const [kolkataZone, setKolkataZone] = useState(
    selectedArea && zones.some((z) => selectedArea.includes(z))
      ? zones.find((z) => selectedArea.includes(z)) || zones[0] || 'দক্ষিণ কলকাতা'
      : zones[0] || 'দক্ষিণ কলকাতা'
  );
  const [guestCount, setGuestCount] = useState(String(Math.max(150, initialGuestCount || 150)));
  const [makeupTime, setMakeupTime] = useState(makeupTimes[3] || makeupTimes[0]);
  const [makeupCount, setMakeupCount] = useState('2');
  const [visitDate, setVisitDate] = useState(minVisitDate);
  const [visitSlot, setVisitSlot] = useState('');

  // Step 2: Legal Consent + OTP Verification
  const [acceptedFairTerms, setAcceptedFairTerms] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpVerifiedTS, setOtpVerifiedTS] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);

  // Payment
  const [utrNo, setUtrNo] = useState('');
  const [copiedUPI, setCopiedUPI] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const needsMakeup = shortlist.some((i) => i.category === 'Beauty_Memory');
  const maxVisitDate = eventDate ? addDaysIST(eventDate, -2) : '';

  const bookingFee = 501;
  const upiLink = `upi://pay?pa=${encodeURIComponent(settings.UPI_ID)}&pn=${encodeURIComponent(
    settings.UPI_Payee_Name
  )}&am=${bookingFee}&cu=INR&tn=Shubhokkhon_Booking_501`;

  const handleSendOTP = async () => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrors((p) => ({
        ...p,
        phone:
          lang === 'bn'
            ? 'সঠিক ১০ সংখ্যার মোবাইল নম্বর দিন।'
            : lang === 'hi'
            ? 'सही 10 अंकों का मोबाइल नंबर दें।'
            : 'Enter a valid 10-digit Indian mobile number.',
      }));
      return;
    }
    setOtpBusy(true);
    try {
      const res = await sendOTP(cleanPhone, 'CONSENT');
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
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOTP = async () => {
    setOtpBusy(true);
    try {
      const res = await verifyOTP(phone, otpInput);
      if (!res.ok) {
        onToast(res.error || 'Invalid OTP', 'error');
        return;
      }
      setOtpVerified(true);
      setOtpVerifiedTS(getNowISTTimestamp());
      setErrors((p) => ({ ...p, otp: '' }));
      onToast(
        lang === 'bn' ? '✓ OTP সম্মতি সফলভাবে যাচাই হয়েছে' : '✓ Consent OTP verified'
      );
    } finally {
      setOtpBusy(false);
    }
  };

  const validateAll = (needUTR: boolean): boolean => {
    const errs: Record<string, string> = {};
    if (customerName.trim().length < 2) errs.customerName = 'Name required';
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, '')))
      errs.phone = 'Valid 10-digit mobile required';
    if (!eventDate || diffDaysIST(todayIST, eventDate) < settings.Min_Advance_Days) {
      errs.eventDate = `Must be at least ${settings.Min_Advance_Days} days ahead (IST).`;
    }
    if (address.trim().length < 5 || landmark.trim().length < 2)
      errs.address = 'Full address & landmark required';
    if (!/^\d{6}$/.test(pinCode.trim())) errs.pinCode = '6-digit PIN required';
    if (!visitDate || diffDaysIST(todayIST, visitDate) < 1 || diffDaysIST(visitDate, eventDate) < 1) {
      errs.visitDate = 'Visit date must be before event date.';
    }
    if (!visitSlot) errs.visitSlot = 'Select a visit slot';
    if (!acceptedFairTerms) errs.consent = 'Please accept the fair booking terms';
    if (!otpVerified) errs.otp = 'Please complete OTP verification first';
    if (needUTR && !/^\d{12}$/.test(utrNo.replace(/\D/g, ''))) {
      errs.utrNo = 'Enter exact 12-digit numeric UTR';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const finalizeBooking = async (mode: 'PA_GATEWAY' | 'UPI_QR', ref: string) => {
    const lineItems: OrderLineItem[] = shortlist.map((it, idx) => ({
      ...it,
      line_id: `L-${Date.now().toString().slice(-3)}-${idx + 1}`,
      review_status: 'PENDING',
    }));

    const res = await createPencilBooking(
      {
        customer_name: customerName.trim(),
        phone: phone.replace(/\D/g, '').slice(-10),
        event_type: eventType,
        event_date: eventDate,
        address: address.trim(),
        landmark: landmark.trim(),
        pin_code: pinCode.trim(),
        kolkata_zone: kolkataZone,
        guest_count: Math.max(150, Number(guestCount) || 150),
        makeup_time: needsMakeup ? makeupTime : '',
        makeup_count: needsMakeup ? Math.max(1, Number(makeupCount) || 1) : 0,
        visit_date: visitDate,
        visit_slot: visitSlot,
        items: lineItems,
        consent_otp_verified: true,
        consent_otp_timestamp_ist: otpVerifiedTS || getNowISTTimestamp(),
        policy_version: 'SHK-FAIR-POLICY-v2.0',
        pencil_fee: bookingFee,
        pencil_utr_or_ref: ref,
        pencil_payment_mode: mode,
      },
      settings
    );

    if (!res.ok || !res.booking) {
      setSubmitError(res.error || 'Could not create booking');
      onToast(res.error || 'Booking failed', 'error');
      return;
    }
    onBookingCreated(res.booking);
  };

  const handlePayGateway = async () => {
    setSubmitError('');
    if (!validateAll(false)) return;
    setIsSubmitting(true);
    try {
      const pay = await initiateDigitalPayment({
        amountINR: bookingFee,
        customerName: customerName.trim(),
        phone: phone.replace(/\D/g, ''),
        description: 'Shubhokkhon Flat ₹501 Home-Visit Booking Fee',
        razorpayKeyId: settings.Razorpay_Key_ID,
        brandName: settings.Brand_Name_EN,
      });
      if (!pay.ok || !pay.reference) {
        setSubmitError(pay.error || 'Payment failed');
        return;
      }
      if (pay.isDemo && !isLiveBackendConfigured() && !import.meta.env.PROD) {
        onToast(lang === 'bn' ? 'পেমেন্ট সফল হয়েছে' : 'Payment completed');
      }
      await finalizeBooking('PA_GATEWAY', pay.reference);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitUPI = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateAll(true)) return;
    setIsSubmitting(true);
    try {
      await finalizeBooking('UPI_QR', utrNo.replace(/\D/g, ''));
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls = (err?: string) =>
    `w-full min-h-[48px] px-3.5 rounded-xl bg-white border ${
      err ? 'border-[#B3261E]' : 'border-[#DFCBB3] focus:border-[#8B1E2D]'
    } focus:outline-none text-[15.5px] text-[#0D254C]`;

  return (
    <form onSubmit={handleSubmitUPI} noValidate className="space-y-4 pb-28">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] px-3 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-semibold text-[15px] inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-5 h-5" />
          {t.back}
        </button>
        <h2 className="text-[19px] font-bold text-[#0D254C]">
          {lang === 'bn'
            ? 'ফ্ল্যাট ₹৫০১ বুকিং ও OTP সম্মতি'
            : lang === 'hi'
            ? 'फ्लैट ₹501 बुकिंग व OTP सहमति'
            : 'Flat ₹501 Booking & OTP Consent'}
        </h2>
      </div>

      <div className="rounded-2xl bg-[#FFF5DE] border border-[#C89B3C] px-4 py-3 text-[14px] font-bold text-[#640E1A] leading-snug">
        {lang === 'bn'
          ? 'আপনার মোট বিল যতই হোক, এখন কেবলমাত্র ফ্ল্যাট ₹৫০১ বুকিং নেওয়া হবে (এর বেশি নয়)। বুকিংয়ের ৪৮ ঘণ্টার মধ্যে আমাদের এক্সিকিউটিভ আপনার বাড়িতে ভিজিট করবেন।'
          : lang === 'hi'
          ? 'आपका कुल बिल चाहे जितना भी हो, अभी केवल फ्लैट ₹501 बुकिंग ली जाएगी (इससे अधिक नहीं)। बुकिंग के 48 घंटे के भीतर हमारे एग्जीक्यूटिव आपके घर विज़िट करेंगे।'
          : 'No matter your total estimate, only a flat ₹501 booking fee is charged now (never more). Our executive will visit your home within 48 hours.'}
      </div>

      {/* Step 1: Details */}
      <section className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-3.5 wedding-shadow">
        <h3 className="text-[16.5px] font-bold text-[#8B1E2D] border-b border-[#F4E9DA] pb-2">
          1. {lang === 'bn' ? 'অনুষ্ঠান ও ঠিকানার তথ্য' : lang === 'hi' ? 'कार्यक्रम व पता विवरण' : 'Event & Home Visit Details'}
        </h3>

        <div>
          <label className="block text-[14.5px] font-semibold mb-1">
            {lang === 'bn' ? 'পুরো নাম *' : lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className={inputCls(errors.customerName)}
          />
          {errors.customerName && <p className="text-[13px] text-[#B3261E] mt-1">{errors.customerName}</p>}
        </div>

        <div>
          <label className="block text-[14.5px] font-semibold mb-1">
            {lang === 'bn' ? 'মোবাইল নম্বর (WhatsApp / OTP) *' : lang === 'hi' ? 'मोबाइल नंबर (OTP / WhatsApp) *' : '10-digit Mobile (OTP / WhatsApp) *'}
          </label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
              setOtpVerified(false);
            }}
            className={inputCls(errors.phone)}
          />
          {errors.phone && <p className="text-[13px] text-[#B3261E] mt-1">{errors.phone}</p>}
        </div>

        <div>
          <label className="block text-[14.5px] font-semibold mb-1.5">
            {lang === 'bn' ? 'অনুষ্ঠানের ধরন' : lang === 'hi' ? 'कार्यक्रम का प्रकार' : 'Event Type'}
          </label>
          <div className="flex flex-wrap gap-2">
            {eventTypes.map((et) => (
              <button
                key={et}
                type="button"
                onClick={() => setEventType(et)}
                className={`min-h-[44px] px-3.5 rounded-xl text-[14.5px] font-semibold border ${
                  eventType === et ? 'bg-[#8B1E2D] text-white border-[#8B1E2D]' : 'bg-[#FFF9F2] border-[#DFCBB3]'
                }`}
              >
                {et}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[14.5px] font-semibold mb-1">
              {lang === 'bn' ? 'অনুষ্ঠানের তারিখ *' : lang === 'hi' ? 'कार्यक्रम की तारीख *' : 'Event Date *'}
            </label>
            <input
              type="date"
              min={minEventDate}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={inputCls(errors.eventDate)}
            />
            <p className="text-[12.5px] text-[#6E5D57] mt-1">
              Min: <strong>{formatLocalDate(minEventDate, lang)}</strong> ({toLocalDigits(settings.Min_Advance_Days, lang)}d+)
            </p>
            {errors.eventDate && <p className="text-[13px] text-[#B3261E]">{errors.eventDate}</p>}
          </div>
          <div>
            <label className="block text-[14.5px] font-semibold mb-1">
              {t.guestCountLabel}
            </label>
            <input
              type="number"
              min={150}
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              onBlur={() => setGuestCount(String(Math.max(150, Number(guestCount) || 150)))}
              className={inputCls()}
            />
          </div>
        </div>

        {needsMakeup && (
          <div className="rounded-xl bg-[#FBF1E4] border border-[#E5C99E] p-3 grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[13px] font-semibold mb-1">Makeup Time</label>
              <select
                value={makeupTime}
                onChange={(e) => setMakeupTime(e.target.value)}
                className={inputCls()}
              >
                {makeupTimes.map((mt) => (
                  <option key={mt} value={mt}>{mt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold mb-1">Count</label>
              <input
                type="number"
                min={1}
                value={makeupCount}
                onChange={(e) => setMakeupCount(e.target.value)}
                className={inputCls()}
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-[14.5px] font-semibold mb-1">
            {lang === 'bn' ? 'পূর্ণ ঠিকানা *' : lang === 'hi' ? 'पूरा पता *' : 'Full Address *'}
          </label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={`${inputCls(errors.address)} py-2`}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[14px] font-semibold mb-1">
              {lang === 'bn'
                ? 'নিকটবর্তী পরিচিত স্থান (Nearest Location) *'
                : lang === 'hi'
                ? 'निकटतम प्रसिद्ध स्थान (Nearest Location) *'
                : 'Nearest Location / Landmark *'}
            </label>
            <input
              type="text"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'যেমন: মেট্রো গেট, মন্দির বা মোড়'
                  : lang === 'hi'
                  ? 'जैसे: मेट्रो गेट, मंदिर या मोड़'
                  : 'e.g. Metro gate, temple, crossing'
              }
              className={inputCls(errors.address)}
            />
          </div>
          <div>
            <label className="block text-[14px] font-semibold mb-1">PIN Code *</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className={inputCls(errors.pinCode)}
            />
          </div>
          <div>
            <label className="block text-[14px] font-semibold mb-1">Kolkata Zone *</label>
            <select
              value={kolkataZone}
              onChange={(e) => setKolkataZone(e.target.value)}
              className={inputCls()}
            >
              {zones.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[14.5px] font-semibold mb-1">
              {lang === 'bn' ? 'হোম ভিজিটের তারিখ *' : lang === 'hi' ? 'होम विज़िट की तारीख *' : 'Home Visit Date *'}
            </label>
            <input
              type="date"
              min={minVisitDate}
              max={maxVisitDate || undefined}
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className={inputCls(errors.visitDate)}
            />
            {errors.visitDate && <p className="text-[13px] text-[#B3261E]">{errors.visitDate}</p>}
          </div>
          <div>
            <label className="block text-[14.5px] font-semibold mb-1">
              {lang === 'bn' ? 'ভিজিটের সময় *' : lang === 'hi' ? 'विज़िट समय *' : 'Visit Slot *'}
            </label>
            <div className="flex flex-col gap-1.5">
              {visitSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setVisitSlot(slot)}
                  className={`min-h-[42px] px-3 rounded-xl text-[14px] font-semibold border text-left ${
                    visitSlot === slot ? 'bg-[#8B1E2D] text-white border-[#8B1E2D]' : 'bg-[#FFF9F2] border-[#DFCBB3]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            {errors.visitSlot && <p className="text-[13px] text-[#B3261E] mt-1">{errors.visitSlot}</p>}
          </div>
        </div>
      </section>

      {/* Step 2: Fair Legal Terms + OTP Consent Verification */}
      <section className="rounded-2xl bg-white border-2 border-[#C89B3C] p-4 space-y-3.5 wedding-shadow">
        <h3 className="text-[17px] font-bold text-[#8B1E2D]">
          2. {t.fairTermsHeading}
        </h3>
        <ul className="space-y-2 text-[14.5px] text-[#0D254C] leading-relaxed bg-[#FFF9F2] border border-[#E5C99E] rounded-2xl p-3.5">
          {t.fairTermsBullets.map((line, i) => (
            <li key={i} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1F8E4D] shrink-0 mt-1" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <label className="flex items-start gap-3 p-3 rounded-xl bg-[#FBF1E4] border border-[#C89B3C] cursor-pointer">
          <input
            type="checkbox"
            checked={acceptedFairTerms}
            onChange={(e) => setAcceptedFairTerms(e.target.checked)}
            className="w-6 h-6 mt-0.5 accent-[#8B1E2D] shrink-0"
          />
          <span className="text-[15px] font-semibold leading-snug">
            {lang === 'bn'
              ? `আমি উপরের ন্যায্য শর্তাবলী ও ফ্ল্যাট ${formatINR(bookingFee, lang)} বুকিং ফি-এর নিয়ম পড়ে সম্মত হলাম।`
              : lang === 'hi'
              ? `मैंने उपरोक्त शर्तें और फ्लैट ${formatINR(bookingFee, lang)} बुकिंग शुल्क का नियम पढ़कर सहमति दी।`
              : `I have read and accept the fair booking terms and flat ${formatINR(bookingFee, lang)} booking fee.`}
          </span>
        </label>
        {errors.consent && <p className="text-[13px] text-[#B3261E] font-semibold">{errors.consent}</p>}

        {/* OTP Verification Box */}
        <div className="rounded-xl bg-[#FFFDF9] border border-[#EBDCC8] p-3.5 space-y-2.5">
          {otpVerified ? (
            <div className="flex items-center gap-2 text-[#176E3B] font-bold text-[15px]">
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {lang === 'bn' ? 'OTP সম্মতি যাচাই সম্পন্ন' : 'OTP Consent Verified'} ({otpVerifiedTS})
              </span>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  disabled={!acceptedFairTerms || otpBusy}
                  onClick={handleSendOTP}
                  className="min-h-[48px] px-4 rounded-xl bg-[#8B1E2D] disabled:bg-[#CBBAB2] text-white text-[15px] font-bold inline-flex items-center justify-center gap-2"
                >
                  {otpBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                  {lang === 'bn' ? 'OTP পাঠান' : lang === 'hi' ? 'OTP भेजें' : 'Send OTP'}
                </button>
                {otpSent && (
                  <div className="flex gap-2 flex-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="6-digit OTP"
                      className="flex-1 min-h-[48px] px-3 rounded-xl bg-white border border-[#C89B3C] font-bold tracking-widest text-center text-[16px]"
                    />
                    <button
                      type="button"
                      disabled={otpBusy || otpInput.length !== 6}
                      onClick={handleVerifyOTP}
                      className="min-h-[48px] px-4 rounded-xl bg-[#1F8E4D] disabled:bg-[#CBBAB2] text-white text-[14.5px] font-bold"
                    >
                      Verify
                    </button>
                  </div>
                )}
              </div>
              {errors.otp && <p className="text-[13px] text-[#B3261E] font-semibold">{errors.otp}</p>}
            </>
          )}
        </div>
      </section>

      {/* Step 3: Payment */}
      <section className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-4 wedding-shadow">
        <div className="flex items-center justify-between border-b border-[#F4E9DA] pb-2">
          <h3 className="text-[16.5px] font-bold text-[#8B1E2D]">
            3. {t.pencilFeeLabel}
          </h3>
          <span className="px-3 py-1 rounded-full bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] font-bold">
            {formatINR(bookingFee, lang)}
          </span>
        </div>

        <p className="text-[13.5px] font-semibold text-[#8B1E2D] bg-[#FFF5DE] border border-[#C89B3C]/60 rounded-xl p-2.5">
          {t.zeroCashWarning}
        </p>

        {submitError && (
          <div className="rounded-xl bg-[#FDF1F0] border border-[#B3261E]/40 p-3 flex items-start gap-2 text-[14px] text-[#B3261E]">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {settings.Payment_Mode === 'PA_GATEWAY' ? (
          <div className="text-center space-y-3 py-2">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FBF1E4] text-[#8B1E2D] flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <p className="text-[14.5px] text-[#6E5D57]">
              {lang === 'bn'
                ? 'RBI-অনুমোদিত পেমেন্ট গেটওয়ে (UPI / কার্ড / নেটব্যাংকিং)'
                : lang === 'hi'
                ? 'RBI-अधिकृत पेमेंट गेटवे (UPI / कार्ड / नेटबैंकिंग)'
                : 'RBI-authorized Payment Aggregator Flow (UPI / Card / NetBanking)'}
            </p>
            <button
              type="button"
              disabled={!otpVerified || isSubmitting}
              onClick={handlePayGateway}
              className="w-full min-h-[54px] rounded-2xl bg-[#8B1E2D] disabled:bg-[#CBBAB2] text-white text-[16.5px] font-bold inline-flex items-center justify-center gap-2"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
              {t.payNowOnline} ({formatINR(bookingFee, lang)})
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#FFF9F2] border border-[#E5C99E] p-4 flex flex-col items-center gap-3">
              <div className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#8B1E2D]">
                <QrCode className="w-4 h-4" />
                UPI QR Pilot Mode
              </div>
              <div className="p-3 bg-white rounded-2xl border border-[#DFCBB3]">
                <QRCodeSVG value={upiLink} size={160} fgColor="#0D254C" bgColor="#FFFFFF" />
              </div>
              <div className="flex items-center gap-2 bg-white border border-[#DFCBB3] rounded-xl px-3 py-1.5">
                <span className="text-[14px] font-semibold">{settings.UPI_ID}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(settings.UPI_ID).catch(() => {});
                    setCopiedUPI(true);
                    setTimeout(() => setCopiedUPI(false), 1800);
                  }}
                  className="text-[#8B1E2D] text-[13px] font-bold inline-flex items-center gap-1"
                >
                  {copiedUPI ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  Copy
                </button>
              </div>
              <a
                href={upiLink}
                className="min-h-[46px] px-5 rounded-xl bg-[#1F8E4D] text-white font-bold inline-flex items-center gap-2"
              >
                <Smartphone className="w-4 h-4" />
                Pay via UPI App
              </a>
            </div>
            <div>
              <label className="block text-[14.5px] font-semibold mb-1">12-Digit UTR Number *</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={12}
                value={utrNo}
                onChange={(e) => setUtrNo(e.target.value.replace(/\D/g, '').slice(0, 12))}
                className={inputCls(errors.utrNo)}
                placeholder="601234567890"
              />
              {errors.utrNo && <p className="text-[13px] text-[#B3261E] mt-1">{errors.utrNo}</p>}
            </div>
            <button
              type="submit"
              disabled={!otpVerified || isSubmitting}
              className="w-full min-h-[54px] rounded-2xl bg-[#8B1E2D] disabled:bg-[#CBBAB2] text-white text-[16.5px] font-bold inline-flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
              {lang === 'bn' ? 'ফ্ল্যাট ₹৫০১ বুকিং সম্পন্ন করুন' : lang === 'hi' ? 'फ्लैट ₹501 बुकिंग पूरी करें' : 'Complete Flat ₹501 Booking'}
            </button>
          </div>
        )}
      </section>
    </form>
  );
}
