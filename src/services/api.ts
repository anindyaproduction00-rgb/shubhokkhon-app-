import {
  APPS_SCRIPT_URL,
  DEFAULT_SETTINGS,
  DEMO_STAFF_ACCOUNTS,
  POLICY_VERSION,
  STORAGE_KEYS,
} from '../config';
import { buildDefaultDynamicCatalog } from '../data/demoCatalog';
import {
  DEMO_CATALOG,
  DEMO_MENU_ITEMS,
  buildSeedDemoState,
} from '../data/demoData';
import type {
  AppSettings,
  AuditLogEntry,
  Booking,
  CatalogByCategory,
  DisputeRecord,
  DisputeResolutionType,
  DynamicCatalogState,
  LegalEscalationStage,
  MenuItem,
  OrderLineItem,
  PaymentEntry,
  StaffMember,
  StaffSession,
  VendorJob,
} from '../types';
import {
  addHoursISO,
  diffDaysIST,
  getNowISTTimestamp,
  getTodayIST,
} from '../utils/dateIST';
import {
  calculatePostEventSettlement,
  computeItemLineTotal,
  getBookingBreakdown,
} from '../utils/payments';

export const isLiveBackendConfigured = () => APPS_SCRIPT_URL.trim().length > 0;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function ensureDemoSeeded() {
  if (isLiveBackendConfigured()) return;
  if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
    const seed = buildSeedDemoState();
    writeJSON(STORAGE_KEYS.BOOKINGS, seed.bookings);
    writeJSON(STORAGE_KEYS.VENDOR_JOBS, seed.vendorJobs);
    writeJSON(STORAGE_KEYS.DISPUTES, seed.disputes);
    writeJSON(STORAGE_KEYS.PAYMENTS, seed.payments);
    writeJSON(STORAGE_KEYS.AUDIT_LOGS, seed.auditLogs);
  }
  if (!localStorage.getItem(STORAGE_KEYS.STAFF_LIST)) {
    writeJSON(STORAGE_KEYS.STAFF_LIST, DEMO_STAFF_ACCOUNTS);
  }
}

function appendAudit(entry: Omit<AuditLogEntry, 'id' | 'timestamp_ist' | 'timestamp_iso'>) {
  const logs = readJSON<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS, []);
  const newEntry: AuditLogEntry = {
    ...entry,
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`,
    timestamp_ist: getNowISTTimestamp(),
    timestamp_iso: new Date().toISOString(),
  };
  writeJSON(STORAGE_KEYS.AUDIT_LOGS, [newEntry, ...logs].slice(0, 200));
}

async function postAppsScript<T>(payload: Record<string, unknown>): Promise<T> {
  const res = await fetch(APPS_SCRIPT_URL.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

// ==================================================
// OTP STORE (local demo mode)
// ==================================================
const demoOtpStore = new Map<string, string>();

export async function sendOTP(phone: string, purpose: string): Promise<{ ok: boolean; demoOtp?: string; error?: string }> {
  const clean = phone.replace(/\D/g, '').slice(-10);
  if (!/^[6-9]\d{9}$/.test(clean)) {
    return { ok: false, error: 'সঠিক ১০ সংখ্যার মোবাইল নম্বর দিন।' };
  }
  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'send_otp', phone: clean, purpose });
    } catch {
      return { ok: false, error: 'OTP পাঠানো যায়নি। ইন্টারনেট পরীক্ষা করুন।' };
    }
  }
  const code = '123456';
  demoOtpStore.set(clean, code);
  await new Promise((r) => setTimeout(r, 250));
  return { ok: true, demoOtp: code };
}

export async function verifyOTP(phone: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const clean = phone.replace(/\D/g, '').slice(-10);
  const trimmed = code.replace(/\D/g, '');
  if (trimmed.length !== 6) {
    return { ok: false, error: 'সঠিক ৬ সংখ্যার OTP দিন।' };
  }
  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'verify_otp', phone: clean, otp: trimmed });
    } catch {
      return { ok: false, error: 'OTP যাচাই করা যায়নি।' };
    }
  }
  await new Promise((r) => setTimeout(r, 200));
  const expected = demoOtpStore.get(clean) || '123456';
  if (trimmed !== expected) {
    return { ok: false, error: 'OTP নম্বরটি মেলেনি। আবার চেষ্টা করুন।' };
  }
  return { ok: true };
}

// ==================================================
// CATALOG, MENU & SETTINGS
// ==================================================
export async function loadAppData(): Promise<{
  settings: AppSettings;
  catalog: CatalogByCategory;
  menuItems: MenuItem[];
  isDemo: boolean;
}> {
  ensureDemoSeeded();
  if (isLiveBackendConfigured()) {
    try {
      const res = await fetch(`${APPS_SCRIPT_URL.trim()}?action=catalog&_ts=${Date.now()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          settings?: Partial<AppSettings>;
          categories?: Partial<CatalogByCategory>;
          menuItems?: MenuItem[];
        };
        return {
          settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
          catalog: { ...DEMO_CATALOG, ...(data.categories || {}) },
          menuItems: data.menuItems?.length ? data.menuItems : DEMO_MENU_ITEMS,
          isDemo: false,
        };
      }
    } catch {
      // fall through to demo/local fallback
    }
  }
  return {
    settings: readJSON<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
    catalog: readJSON<CatalogByCategory>(STORAGE_KEYS.CATALOG, DEMO_CATALOG),
    menuItems: readJSON<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, DEMO_MENU_ITEMS),
    isDemo: true,
  };
}

export async function adminUpdateSettings(settings: AppSettings, pin: string): Promise<{ ok: boolean }> {
  if (isLiveBackendConfigured()) {
    try {
      await postAppsScript({ action: 'admin_update_settings', pin, settings });
    } catch {
      return { ok: false };
    }
  }
  writeJSON(STORAGE_KEYS.SETTINGS, settings);
  appendAudit({
    actor_role: 'admin',
    actor_name: 'Admin',
    action: 'SETTINGS_UPDATED',
    details: `Pencil Fee ₹${settings.Pencil_Fee}, Min Days ${settings.Min_Advance_Days}, Max Discount ${settings.Max_Discount_Percent}%, Mode ${settings.Payment_Mode}`,
  });
  return { ok: true };
}

export async function adminSaveCatalog(catalog: CatalogByCategory, menuItems: MenuItem[]): Promise<void> {
  writeJSON(STORAGE_KEYS.CATALOG, catalog);
  writeJSON(STORAGE_KEYS.MENU_ITEMS, menuItems);
  appendAudit({
    actor_role: 'admin',
    actor_name: 'Admin',
    action: 'CATALOG_MENU_UPDATED',
    details: `Catalog & ${menuItems.length} catering dishes updated.`,
  });
}

// ==================================================
// DYNAMIC 6-DEPARTMENT RATE-CARD CATALOG CRUD
// ==================================================
export function loadDynamicCatalog(): DynamicCatalogState {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RATE_CARD_CATALOG);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DynamicCatalogState>;
      if (
        Array.isArray(parsed.departments) &&
        parsed.departments.length > 0 &&
        Array.isArray(parsed.headings) &&
        Array.isArray(parsed.items)
      ) {
        return {
          departments: parsed.departments,
          headings: parsed.headings,
          items: parsed.items,
          lastSavedIST: parsed.lastSavedIST || getNowISTTimestamp(),
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  const seeded = buildDefaultDynamicCatalog();
  writeJSON(STORAGE_KEYS.RATE_CARD_CATALOG, seeded);
  return seeded;
}

export async function saveDynamicCatalog(
  next: DynamicCatalogState,
  actionNote = 'RATE_CARD_UPDATED',
  syncPayload?: Record<string, unknown>
): Promise<DynamicCatalogState> {
  const stamped: DynamicCatalogState = {
    ...next,
    lastSavedIST: getNowISTTimestamp(),
  };
  writeJSON(STORAGE_KEYS.RATE_CARD_CATALOG, stamped);
  if (isLiveBackendConfigured() && syncPayload) {
    try {
      await postAppsScript(syncPayload);
    } catch {
      // keep local saved state safely
    }
  }
  appendAudit({
    actor_role: 'admin',
    actor_name: 'Admin',
    action: actionNote,
    details: `${stamped.departments.length} departments, ${stamped.headings.length} headings, ${stamped.items.length} items saved.`,
  });
  return stamped;
}

export function resetDynamicCatalogToDefault(): DynamicCatalogState {
  const seeded = buildDefaultDynamicCatalog();
  writeJSON(STORAGE_KEYS.RATE_CARD_CATALOG, seeded);
  appendAudit({
    actor_role: 'admin',
    actor_name: 'Admin',
    action: 'RATE_CARD_RESET_DEFAULT',
    details: 'Dynamic rate-card restored to default Kolkata demo seed.',
  });
  return seeded;
}

export function roundPriceValue(price: number, roundTo: 0 | 5 | 10): number {
  const safe = Math.max(0, price);
  if (!roundTo) return Math.round(safe);
  return Math.max(0, Math.round(safe / roundTo) * roundTo);
}

export function applyBulkPercentPriceUpdate(
  current: DynamicCatalogState,
  params: {
    scope: 'heading' | 'department' | 'all';
    targetId?: string;
    percentDelta: number;
    roundTo: 0 | 5 | 10;
  }
): { next: DynamicCatalogState; updatedCount: number } {
  const multiplier = 1 + params.percentDelta / 100;
  let updatedCount = 0;
  const items = current.items.map((item) => {
    const match =
      params.scope === 'all' ||
      (params.scope === 'department' && item.department_id === params.targetId) ||
      (params.scope === 'heading' && item.heading_id === params.targetId);
    if (!match) return item;
    updatedCount++;
    return {
      ...item,
      price: roundPriceValue(item.price * multiplier, params.roundTo),
    };
  });
  return {
    next: {
      ...current,
      items,
      lastSavedIST: getNowISTTimestamp(),
    },
    updatedCount,
  };
}

// ==================================================
// PAYMENT AGGREGATOR HOOK (PA_GATEWAY / UPI_QR)
// ==================================================
export async function initiateDigitalPayment(params: {
  amountINR: number;
  customerName: string;
  phone: string;
  description: string;
  razorpayKeyId: string;
  brandName: string;
}): Promise<{ ok: boolean; reference?: string; isDemo?: boolean; error?: string }> {
  if (!params.razorpayKeyId.trim()) {
    await new Promise((r) => setTimeout(r, 700));
    const ref = `PA_SIM_${Date.now().toString().slice(-6)}_${Math.floor(100 + Math.random() * 899)}`;
    return { ok: true, reference: ref, isDemo: true };
  }
  const w = window as unknown as {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  };
  if (!w.Razorpay) {
    await new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('load failed'));
      document.body.appendChild(s);
    }).catch(() => {});
  }
  if (!w.Razorpay) {
    return { ok: false, error: 'পেমেন্ট গেটওয়ে লোড করা যায়নি।' };
  }
  return new Promise((resolve) => {
    const rzp = new w.Razorpay!({
      key: params.razorpayKeyId.trim(),
      amount: Math.round(params.amountINR * 100),
      currency: 'INR',
      name: params.brandName,
      description: params.description,
      prefill: { name: params.customerName, contact: params.phone },
      theme: { color: '#8B1E2D' },
      handler: (resp: { razorpay_payment_id?: string }) =>
        resolve({ ok: true, reference: resp.razorpay_payment_id || `PA_${Date.now()}`, isDemo: false }),
      modal: { ondismiss: () => resolve({ ok: false, error: 'পেমেন্ট বাতিল হয়েছে।' }) },
    });
    rzp.open();
  });
}

// ==================================================
// BOOKINGS & WORKFLOW
// ==================================================
function getAllBookingsLocal(): Booking[] {
  ensureDemoSeeded();
  return readJSON<Booking[]>(STORAGE_KEYS.BOOKINGS, []);
}

function saveAllBookingsLocal(bookings: Booking[]): void {
  writeJSON(STORAGE_KEYS.BOOKINGS, bookings);
}

function nextBookingId(existing: Booking[]): string {
  let max = 2600;
  for (const b of existing) {
    const m = b.booking_id.match(/SHK-(\d+)/i);
    if (m && Number(m[1]) > max) max = Number(m[1]);
  }
  return `SHK-${max + 1}`;
}

export async function createPencilBooking(
  draft: Omit<
    Booking,
    | 'booking_id'
    | 'created_at_ist'
    | 'created_at_iso'
    | 'visit_sla_deadline_iso'
    | 'status'
    | 'assigned_exec_id'
    | 'assigned_exec_name'
    | 'order_version'
    | 'order_otp_confirmed'
    | 'order_otp_timestamp_ist'
    | 'discount_amount'
    | 'discount_approval_needed'
    | 'discount_approved_by_admin'
    | 'paid_90_amount'
    | 'paid_90_ref'
    | 'paid_90_at_ist'
    | 'paid_final_amount'
    | 'paid_final_ref'
    | 'paid_final_at_ist'
    | 'refunded_amount'
    | 'held_dispute_amount'
    | 'work_completed_at_iso'
    | 'review_deadline_iso'
    | 'legal_escalation'
    | 'legal_note'
    | 'admin_note'
  >,
  settings: AppSettings
): Promise<{ ok: boolean; booking?: Booking; error?: string }> {
  const todayIST = getTodayIST();
  if (diffDaysIST(todayIST, draft.event_date) < settings.Min_Advance_Days) {
    return {
      ok: false,
      error: `অনুষ্ঠানের অন্তত ${settings.Min_Advance_Days} দিন আগে পেন্সিল বুকিং করতে হয়।`,
    };
  }

  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'create_pencil_booking', booking: draft });
    } catch {
      return { ok: false, error: 'সার্ভারে বুকিং পাঠানো যায়নি।' };
    }
  }

  const existing = getAllBookingsLocal();
  if (
    draft.pencil_payment_mode === 'UPI_QR' &&
    draft.pencil_utr_or_ref.trim() &&
    existing.some(
      (b) => b.pencil_payment_mode === 'UPI_QR' && b.pencil_utr_or_ref === draft.pencil_utr_or_ref.trim()
    )
  ) {
    return { ok: false, error: 'এই ১২ সংখ্যার UTR নম্বরটি আগেই ব্যবহৃত হয়েছে।' };
  }

  const nowISO = new Date().toISOString();
  const nowIST = getNowISTTimestamp();
  const staff = readJSON<(StaffMember & { pin?: string })[]>(STORAGE_KEYS.STAFF_LIST, DEMO_STAFF_ACCOUNTS);
  const exec = staff.find((s) => s.role === 'exec' && s.active) || DEMO_STAFF_ACCOUNTS[0];

  const booking: Booking = {
    ...draft,
    booking_id: nextBookingId(existing),
    created_at_ist: nowIST,
    created_at_iso: nowISO,
    visit_sla_deadline_iso: addHoursISO(nowISO, settings.Visit_SLA_Hours),
    status: 'PENCIL_BOOKED',
    assigned_exec_id: exec.id,
    assigned_exec_name: exec.name,
    order_version: 1,
    order_otp_confirmed: false,
    order_otp_timestamp_ist: '',
    policy_version: POLICY_VERSION,
    discount_amount: 0,
    discount_approval_needed: false,
    discount_approved_by_admin: false,
    paid_90_amount: 0,
    paid_90_ref: '',
    paid_90_at_ist: '',
    paid_final_amount: 0,
    paid_final_ref: '',
    paid_final_at_ist: '',
    refunded_amount: 0,
    held_dispute_amount: 0,
    work_completed_at_iso: '',
    review_deadline_iso: '',
    legal_escalation: 'NONE',
    legal_note: '',
    admin_note: '',
  };

  saveAllBookingsLocal([booking, ...existing]);
  const payments = readJSON<PaymentEntry[]>(STORAGE_KEYS.PAYMENTS, []);
  writeJSON(STORAGE_KEYS.PAYMENTS, [
    {
      id: `PAY-${Date.now()}`,
      booking_id: booking.booking_id,
      stage: 'PENCIL',
      amount: booking.pencil_fee,
      mode: booking.pencil_payment_mode,
      reference: booking.pencil_utr_or_ref,
      status: booking.pencil_payment_mode === 'PA_GATEWAY' ? 'SUCCESS' : 'PENDING_VERIFICATION',
      created_at_ist: nowIST,
      created_at_iso: nowISO,
    },
    ...payments,
  ]);
  appendAudit({
    actor_role: 'customer',
    actor_name: booking.customer_name,
    booking_id: booking.booking_id,
    action: 'PENCIL_BOOKING_CREATED',
    details: `OTP consent (${POLICY_VERSION}) verified. Pencil ₹${booking.pencil_fee} (${booking.pencil_payment_mode}).`,
  });
  return { ok: true, booking };
}

export async function listCustomerBookings(phone: string, bookingIdFilter?: string): Promise<Booking[]> {
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  if (isLiveBackendConfigured()) {
    try {
      const res = await postAppsScript<{ ok?: boolean; bookings?: Booking[] }>({
        action: 'list_customer_bookings',
        phone: cleanPhone,
        bookingId: bookingIdFilter?.trim().toUpperCase() || '',
      });
      return Array.isArray(res.bookings) ? res.bookings : [];
    } catch {
      return [];
    }
  }
  const all = getAllBookingsLocal();
  return all.filter((b) => {
    const phoneMatch = b.phone.replace(/\D/g, '').slice(-10) === cleanPhone;
    if (bookingIdFilter?.trim()) {
      return phoneMatch && b.booking_id.toUpperCase() === bookingIdFilter.trim().toUpperCase();
    }
    return phoneMatch;
  });
}

export async function customerConfirmOrderOTP(
  bookingId: string,
  phone: string,
  otp: string
): Promise<{ ok: boolean; booking?: Booking; error?: string }> {
  const check = await verifyOTP(phone, otp);
  if (!check.ok) return { ok: false, error: check.error };

  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({
        action: 'confirm_order_otp',
        bookingId,
        phone: phone.replace(/\D/g, '').slice(-10),
        otp: otp.replace(/\D/g, ''),
      });
    } catch {
      return { ok: false, error: 'সার্ভারে অর্ডার নিশ্চিত করা যায়নি।' };
    }
  }

  const all = getAllBookingsLocal();
  const target = all.find((b) => b.booking_id === bookingId);
  if (!target) return { ok: false, error: 'বুকিং পাওয়া যায়নি।' };

  const nowIST = getNowISTTimestamp();
  const updated: Booking = {
    ...target,
    order_otp_confirmed: true,
    order_otp_timestamp_ist: nowIST,
    status: 'ORDER_CONFIRMED_DUE_90',
  };
  saveAllBookingsLocal(all.map((b) => (b.booking_id === bookingId ? updated : b)));
  appendAudit({
    actor_role: 'customer',
    actor_name: updated.customer_name,
    booking_id: bookingId,
    action: 'ORDER_OTP_CONFIRMED',
    details: `Order v${updated.order_version} confirmed via OTP by customer.`,
  });
  return { ok: true, booking: updated };
}

/**
 * Auto-dispatch matching vendor jobs immediately after 90% payment succeeds.
 */
function autoDispatchVendorJobs(booking: Booking): void {
  const staff = readJSON<(StaffMember & { pin?: string })[]>(STORAGE_KEYS.STAFF_LIST, DEMO_STAFF_ACCOUNTS);
  const vendors = staff.filter((s) => s.role === 'vendor' && s.active);
  const existingJobs = readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []);
  const nowIST = getNowISTTimestamp();

  const createdJobs: VendorJob[] = [];
  for (const item of booking.items) {
    if (existingJobs.some((j) => j.booking_id === booking.booking_id && j.line_id === item.line_id)) {
      continue;
    }
    const matchedVendor =
      vendors.find((v) => v.specialty === item.category) || vendors[0] || DEMO_STAFF_ACCOUNTS[2];
    const lineAmt = computeItemLineTotal(item);
    createdJobs.push({
      job_id: `JOB-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`,
      booking_id: booking.booking_id,
      line_id: item.line_id,
      item_code: item.code,
      item_title_bn: item.title_bn,
      item_title_hi: item.title_hi,
      item_title_en: item.title_en,
      category: item.category,
      vendor_id: matchedVendor.id,
      vendor_name: matchedVendor.name,
      event_date: booking.event_date,
      kolkata_zone: booking.kolkata_zone,
      qty: item.qty,
      specs_note: item.note || '',
      payout_amount: Math.round(lineAmt * 0.8),
      payout_status: 'PENDING',
      status: 'ASSIGNED',
      updated_at_ist: nowIST,
    });
  }

  if (createdJobs.length > 0) {
    writeJSON(STORAGE_KEYS.VENDOR_JOBS, [...createdJobs, ...existingJobs]);
  }
}

export async function record90PercentPayment(
  bookingId: string,
  paymentRef: string
): Promise<{ ok: boolean; booking?: Booking; error?: string }> {
  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'record_90_payment', bookingId, paymentRef });
    } catch {
      return { ok: false, error: 'সার্ভারে পেমেন্ট নথিভুক্ত করা যায়নি।' };
    }
  }
  const all = getAllBookingsLocal();
  const target = all.find((b) => b.booking_id === bookingId);
  if (!target) return { ok: false, error: 'বুকিং পাওয়া যায়নি।' };

  const bd = getBookingBreakdown(target);
  const nowIST = getNowISTTimestamp();
  const nowISO = new Date().toISOString();

  const updated: Booking = {
    ...target,
    paid_90_amount: bd.dueAtVisit,
    paid_90_ref: paymentRef,
    paid_90_at_ist: nowIST,
    status: 'JOBS_BOOKED_IN_PROGRESS',
  };
  saveAllBookingsLocal(all.map((b) => (b.booking_id === bookingId ? updated : b)));

  const payments = readJSON<PaymentEntry[]>(STORAGE_KEYS.PAYMENTS, []);
  writeJSON(STORAGE_KEYS.PAYMENTS, [
    {
      id: `PAY-${Date.now()}`,
      booking_id: bookingId,
      stage: 'VISIT_90',
      amount: bd.dueAtVisit,
      mode: 'PA_GATEWAY',
      reference: paymentRef,
      status: 'SUCCESS',
      created_at_ist: nowIST,
      created_at_iso: nowISO,
    },
    ...payments,
  ]);

  autoDispatchVendorJobs(updated);
  appendAudit({
    actor_role: 'customer',
    actor_name: updated.customer_name,
    booking_id: bookingId,
    action: 'PAYMENT_90_RECEIVED_AND_DISPATCHED',
    details: `₹${bd.dueAtVisit} collected digitally (Ref: ${paymentRef}). Jobs auto-dispatched to units.`,
  });
  return { ok: true, booking: updated };
}

export async function submitItemFeedback(params: {
  bookingId: string;
  lineId: string;
  decision: 'APPROVED' | 'DISPUTED';
  reason?: string;
  proofUrl?: string;
  disputeSlaDays: number;
}): Promise<{ ok: boolean; booking?: Booking; error?: string }> {
  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'submit_item_feedback', ...params });
    } catch {
      return { ok: false, error: 'সার্ভারে মতামত জমা দেওয়া যায়নি।' };
    }
  }
  const all = getAllBookingsLocal();
  const target = all.find((b) => b.booking_id === params.bookingId);
  if (!target) return { ok: false, error: 'বুকিং পাওয়া যায়নি।' };

  const nowIST = getNowISTTimestamp();
  const nowISO = new Date().toISOString();

  const nextItems: OrderLineItem[] = target.items.map((it) => {
    if (it.line_id !== params.lineId) return it;
    if (params.decision === 'APPROVED') {
      return { ...it, review_status: 'APPROVED' };
    }
    return {
      ...it,
      review_status: 'DISPUTED',
      complaint_reason: params.reason || '',
      complaint_proof_url: params.proofUrl || '',
      complaint_at_ist: nowIST,
      complaint_at_iso: nowISO,
    };
  });

  const nextTemp: Booking = { ...target, items: nextItems };
  const settle = calculatePostEventSettlement(nextTemp);

  let nextStatus = target.status;
  if (params.decision === 'DISPUTED') {
    nextStatus = 'DISPUTE_UNDER_REVIEW';
    const disputedItem = nextItems.find((i) => i.line_id === params.lineId)!;
    const disputes = readJSON<DisputeRecord[]>(STORAGE_KEYS.DISPUTES, []);
    const jobs = readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []);
    const matchedJob = jobs.find((j) => j.booking_id === target.booking_id && j.line_id === params.lineId);

    const newDispute: DisputeRecord = {
      dispute_id: `DSP-${Date.now().toString().slice(-4)}`,
      booking_id: target.booking_id,
      line_id: params.lineId,
      item_code: disputedItem.code,
      item_title_bn: disputedItem.title_bn,
      item_title_hi: disputedItem.title_hi,
      item_title_en: disputedItem.title_en,
      customer_name: target.customer_name,
      customer_phone: target.phone,
      vendor_id: matchedJob?.vendor_id || disputedItem.assigned_vendor_id || 'VN02',
      vendor_proof_url: matchedJob?.proof_url || disputedItem.completion_proof_url,
      vendor_proof_at_ist: matchedJob?.proof_timestamp_ist || disputedItem.completion_proof_at_ist,
      customer_reason: params.reason || '',
      customer_proof_url: params.proofUrl,
      customer_complaint_at_ist: nowIST,
      dispute_deadline_iso: addHoursISO(nowISO, params.disputeSlaDays * 24),
      item_amount: computeItemLineTotal(disputedItem),
      held_amount: settle.heldAmount,
      resolution: 'PENDING',
      refund_amount: 0,
      written_decision: '',
    };
    writeJSON(STORAGE_KEYS.DISPUTES, [newDispute, ...disputes]);
    writeJSON(
      STORAGE_KEYS.VENDOR_JOBS,
      jobs.map((j) =>
        j.booking_id === target.booking_id && j.line_id === params.lineId
          ? { ...j, status: 'DISPUTED', payout_status: 'HELD_DISPUTE', updated_at_ist: nowIST }
          : j
      )
    );
  } else {
    const jobs = readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []);
    writeJSON(
      STORAGE_KEYS.VENDOR_JOBS,
      jobs.map((j) =>
        j.booking_id === target.booking_id && j.line_id === params.lineId
          ? { ...j, status: 'APPROVED', payout_status: 'APPROVED', updated_at_ist: nowIST }
          : j
      )
    );
  }

  const updated: Booking = {
    ...nextTemp,
    status: nextStatus,
    held_dispute_amount: settle.heldAmount,
  };
  saveAllBookingsLocal(all.map((b) => (b.booking_id === params.bookingId ? updated : b)));

  appendAudit({
    actor_role: 'customer',
    actor_name: updated.customer_name,
    booking_id: params.bookingId,
    action: params.decision === 'APPROVED' ? 'ITEM_APPROVED' : 'ITEM_DISPUTE_OPENED',
    details:
      params.decision === 'APPROVED'
        ? `Item ${params.lineId} approved by customer.`
        : `Item ${params.lineId} disputed. Reason: ${params.reason}. Held ₹${settle.heldAmount}.`,
  });
  return { ok: true, booking: updated };
}

export async function recordFinalBalancePayment(
  bookingId: string,
  amount: number,
  paymentRef: string
): Promise<{ ok: boolean; booking?: Booking; error?: string }> {
  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'record_final_payment', bookingId, amount: Math.round(amount), paymentRef });
    } catch {
      return { ok: false, error: 'সার্ভারে বাকি পেমেন্ট নথিভুক্ত করা যায়নি।' };
    }
  }
  const all = getAllBookingsLocal();
  const target = all.find((b) => b.booking_id === bookingId);
  if (!target) return { ok: false, error: 'বুকিং পাওয়া যায়নি।' };

  const nowIST = getNowISTTimestamp();
  const nowISO = new Date().toISOString();
  const totalFinalPaid = (target.paid_final_amount || 0) + Math.round(amount);
  const hasOpenDispute = target.items.some((i) => i.review_status === 'DISPUTED');

  const updated: Booking = {
    ...target,
    paid_final_amount: totalFinalPaid,
    paid_final_ref: paymentRef,
    paid_final_at_ist: nowIST,
    status: hasOpenDispute ? 'DISPUTE_UNDER_REVIEW' : 'COMPLETED_CLOSED',
  };
  saveAllBookingsLocal(all.map((b) => (b.booking_id === bookingId ? updated : b)));

  const payments = readJSON<PaymentEntry[]>(STORAGE_KEYS.PAYMENTS, []);
  writeJSON(STORAGE_KEYS.PAYMENTS, [
    {
      id: `PAY-${Date.now()}`,
      booking_id: bookingId,
      stage: 'FINAL_BALANCE',
      amount: Math.round(amount),
      mode: 'PA_GATEWAY',
      reference: paymentRef,
      status: 'SUCCESS',
      created_at_ist: nowIST,
      created_at_iso: nowISO,
    },
    ...payments,
  ]);
  appendAudit({
    actor_role: 'customer',
    actor_name: updated.customer_name,
    booking_id: bookingId,
    action: 'FINAL_BALANCE_PAID',
    details: `₹${Math.round(amount)} paid digitally (Ref: ${paymentRef}).`,
  });
  return { ok: true, booking: updated };
}

// ==================================================
// STAFF AUTH (Exec / Vendor / Admin)
// ==================================================
export async function staffLogin(
  id: string,
  pin: string
): Promise<{ ok: boolean; session?: StaffSession; error?: string }> {
  const cleanId = id.trim().toUpperCase();
  const cleanPin = pin.trim();
  if (!cleanId || !cleanPin) {
    return { ok: false, error: 'আইডি ও পিন নম্বর দিন।' };
  }

  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'staff_login', id: cleanId, pin: cleanPin });
    } catch {
      return { ok: false, error: 'লগইন সার্ভারে সংযোগ ব্যর্থ।' };
    }
  }

  ensureDemoSeeded();
  const staff = readJSON<(StaffMember & { pin: string })[]>(STORAGE_KEYS.STAFF_LIST, DEMO_STAFF_ACCOUNTS);
  const found = staff.find(
    (s) => s.id.toUpperCase() === cleanId && s.pin === cleanPin && s.active
  );
  if (!found) {
    return { ok: false, error: 'ভুল আইডি অথবা পিন নম্বর।' };
  }
  return {
    ok: true,
    session: {
      id: found.id,
      name: found.name,
      role: found.role,
      zone: found.zone,
      specialty: found.specialty,
      pin: cleanPin,
    },
  };
}

// ==================================================
// EXECUTIVE ACTIONS
// ==================================================
export async function execListBookings(): Promise<Booking[]> {
  if (isLiveBackendConfigured()) {
    try {
      const res = await postAppsScript<{ ok?: boolean; bookings?: Booking[] }>({
        action: 'exec_list_bookings',
      });
      return Array.isArray(res.bookings) ? res.bookings : [];
    } catch {
      return [];
    }
  }
  return getAllBookingsLocal();
}

export async function execSaveOrder(params: {
  bookingId: string;
  items: OrderLineItem[];
  discountAmount: number;
  discountApprovalNeeded: boolean;
  execName: string;
  sendForOtp: boolean;
}): Promise<{ ok: boolean; booking?: Booking; versionIncremented?: boolean; error?: string }> {
  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'exec_save_order', ...params });
    } catch {
      return { ok: false, error: 'সার্ভারে অর্ডার সংরক্ষণ করা যায়নি।' };
    }
  }
  const all = getAllBookingsLocal();
  const target = all.find((b) => b.booking_id === params.bookingId);
  if (!target) return { ok: false, error: 'বুকিং পাওয়া যায়নি।' };

  const wasConfirmed = target.order_otp_confirmed;
  const nextVersion = wasConfirmed || params.sendForOtp ? target.order_version + 1 : target.order_version;

  const updated: Booking = {
    ...target,
    items: params.items,
    discount_amount: Math.max(0, Math.round(params.discountAmount)),
    discount_approval_needed: params.discountApprovalNeeded,
    order_version: nextVersion,
    order_otp_confirmed: false, // AUDIT LOCK: any change invalidates prior OTP confirmation!
    order_otp_timestamp_ist: '',
    status: params.sendForOtp ? 'PENDING_CUSTOMER_OTP' : target.status === 'PENCIL_BOOKED' ? 'VISIT_SCHEDULED' : target.status,
  };
  saveAllBookingsLocal(all.map((b) => (b.booking_id === params.bookingId ? updated : b)));

  appendAudit({
    actor_role: 'exec',
    actor_name: params.execName,
    booking_id: params.bookingId,
    action: wasConfirmed ? 'CONFIRMED_ORDER_MODIFIED_RELOCKED' : params.sendForOtp ? 'ORDER_SENT_FOR_OTP' : 'ORDER_DRAFT_SAVED',
    details: wasConfirmed
      ? `Modified previously OTP-confirmed order -> Version bumped to v${nextVersion}. Fresh Customer OTP required!`
      : `Saved v${nextVersion} (${params.items.length} items, discount ₹${updated.discount_amount}).`,
  });

  return { ok: true, booking: updated, versionIncremented: wasConfirmed };
}

export async function execRequest90Payment(bookingId: string, execName: string): Promise<{ ok: boolean; booking?: Booking }> {
  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({ action: 'exec_request_90', bookingId, execName });
    } catch {
      return { ok: false };
    }
  }
  const all = getAllBookingsLocal();
  const target = all.find((b) => b.booking_id === bookingId);
  if (!target) return { ok: false };
  const updated: Booking = { ...target, status: 'ORDER_CONFIRMED_DUE_90' };
  saveAllBookingsLocal(all.map((b) => (b.booking_id === bookingId ? updated : b)));
  appendAudit({
    actor_role: 'exec',
    actor_name: execName,
    booking_id: bookingId,
    action: 'REQUESTED_90_DIGITAL_PAYMENT',
    details: 'In-app 90% payment request sent to customer (Zero Cash policy enforced).',
  });
  return { ok: true, booking: updated };
}

// ==================================================
// VENDOR ACTIONS
// ==================================================
export async function vendorListJobs(vendorId: string): Promise<VendorJob[]> {
  if (isLiveBackendConfigured()) {
    try {
      const res = await postAppsScript<{ ok?: boolean; jobs?: VendorJob[] }>({
        action: 'vendor_list_jobs',
        vendorId,
      });
      return Array.isArray(res.jobs) ? res.jobs : [];
    } catch {
      return [];
    }
  }
  ensureDemoSeeded();
  const jobs = readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []);
  return jobs.filter((j) => j.vendor_id === vendorId);
}

export async function vendorRespondJob(
  jobId: string,
  action: 'ACCEPT' | 'DECLINE',
  vendorName: string,
  declineReason?: string
): Promise<VendorJob[]> {
  if (isLiveBackendConfigured()) {
    try {
      const res = await postAppsScript<{ ok?: boolean; jobs?: VendorJob[] }>({
        action: 'vendor_respond_job',
        jobId,
        decision: action,
        vendorName,
        declineReason: declineReason || '',
      });
      return Array.isArray(res.jobs) ? res.jobs : [];
    } catch {
      return [];
    }
  }
  const jobs = readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []);
  const nowIST = getNowISTTimestamp();
  const next = jobs.map((j) =>
    j.job_id === jobId
      ? {
          ...j,
          status: action === 'ACCEPT' ? ('ACCEPTED' as const) : ('DECLINED' as const),
          decline_reason: declineReason || '',
          updated_at_ist: nowIST,
        }
      : j
  );
  writeJSON(STORAGE_KEYS.VENDOR_JOBS, next);
  const job = next.find((j) => j.job_id === jobId);
  appendAudit({
    actor_role: 'vendor',
    actor_name: vendorName,
    booking_id: job?.booking_id,
    action: action === 'ACCEPT' ? 'VENDOR_JOB_ACCEPTED' : 'VENDOR_JOB_DECLINED',
    details: action === 'ACCEPT' ? `${jobId} accepted.` : `${jobId} declined: ${declineReason}`,
  });
  return next.filter((j) => j.vendor_id === job?.vendor_id);
}

export async function vendorUploadProof(params: {
  jobId: string;
  vendorName: string;
  proofUrl: string;
  timestampIST: string;
  reviewWindowHours: number;
}): Promise<{ ok: boolean; jobs: VendorJob[] }> {
  if (isLiveBackendConfigured()) {
    try {
      const res = await postAppsScript<{ ok?: boolean; jobs?: VendorJob[] }>({
        action: 'vendor_upload_proof',
        ...params,
      });
      return { ok: Boolean(res.ok), jobs: Array.isArray(res.jobs) ? res.jobs : [] };
    } catch {
      return { ok: false, jobs: [] };
    }
  }
  const jobs = readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []);
  const nowISO = new Date().toISOString();
  const targetJob = jobs.find((j) => j.job_id === params.jobId);
  if (!targetJob) return { ok: false, jobs: [] };

  const updatedJobs = jobs.map((j) =>
    j.job_id === params.jobId
      ? {
          ...j,
          status: 'PROOF_UPLOADED' as const,
          proof_url: params.proofUrl,
          proof_timestamp_ist: params.timestampIST,
          proof_timestamp_iso: nowISO,
          updated_at_ist: params.timestampIST,
        }
      : j
  );
  writeJSON(STORAGE_KEYS.VENDOR_JOBS, updatedJobs);

  // Sync proof onto booking line item & open 48h review window
  const all = getAllBookingsLocal();
  const updatedBookings = all.map((b) => {
    if (b.booking_id !== targetJob.booking_id) return b;
    const items = b.items.map((it) =>
      it.line_id === targetJob.line_id
        ? {
            ...it,
            completion_proof_url: params.proofUrl,
            completion_proof_at_ist: params.timestampIST,
            completion_proof_at_iso: nowISO,
          }
        : it
    );
    return {
      ...b,
      items,
      status: b.status === 'JOBS_BOOKED_IN_PROGRESS' ? 'WORK_DONE_REVIEW_WINDOW' : b.status,
      work_completed_at_iso: b.work_completed_at_iso || nowISO,
      review_deadline_iso: b.review_deadline_iso || addHoursISO(nowISO, params.reviewWindowHours),
    };
  });
  saveAllBookingsLocal(updatedBookings);

  appendAudit({
    actor_role: 'vendor',
    actor_name: params.vendorName,
    booking_id: targetJob.booking_id,
    action: 'VENDOR_PROOF_UPLOADED',
    details: `Timestamped proof attached for ${targetJob.item_code} (${params.timestampIST}). 48h customer review window active.`,
  });

  return { ok: true, jobs: updatedJobs.filter((j) => j.vendor_id === targetJob.vendor_id) };
}

// ==================================================
// ADMIN ACTIONS
// ==================================================
export interface AdminRecordsBundle {
  bookings: Booking[];
  vendorJobs: VendorJob[];
  disputes: DisputeRecord[];
  payments: PaymentEntry[];
  auditLogs: AuditLogEntry[];
  staff: (StaffMember & { pin: string })[];
}

export function adminLoadAllRecords(): AdminRecordsBundle {
  if (isLiveBackendConfigured()) {
    return {
      bookings: [],
      vendorJobs: [],
      disputes: [],
      payments: [],
      auditLogs: [],
      staff: [],
    };
  }
  ensureDemoSeeded();
  return {
    bookings: readJSON<Booking[]>(STORAGE_KEYS.BOOKINGS, []),
    vendorJobs: readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []),
    disputes: readJSON<DisputeRecord[]>(STORAGE_KEYS.DISPUTES, []),
    payments: readJSON<PaymentEntry[]>(STORAGE_KEYS.PAYMENTS, []),
    auditLogs: readJSON<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS, []),
    staff: readJSON<(StaffMember & { pin: string })[]>(STORAGE_KEYS.STAFF_LIST, DEMO_STAFF_ACCOUNTS),
  };
}

export async function adminFetchAllRecords(pin: string): Promise<AdminRecordsBundle> {
  if (isLiveBackendConfigured()) {
    try {
      const res = await postAppsScript<{
        ok?: boolean;
        bookings?: Booking[];
        vendorJobs?: VendorJob[];
        disputes?: DisputeRecord[];
        payments?: PaymentEntry[];
        auditLogs?: AuditLogEntry[];
        staff?: (StaffMember & { pin: string })[];
      }>({ action: 'admin_load_all', pin });
      return {
        bookings: Array.isArray(res.bookings) ? res.bookings : [],
        vendorJobs: Array.isArray(res.vendorJobs) ? res.vendorJobs : [],
        disputes: Array.isArray(res.disputes) ? res.disputes : [],
        payments: Array.isArray(res.payments) ? res.payments : [],
        auditLogs: Array.isArray(res.auditLogs) ? res.auditLogs : [],
        staff: Array.isArray(res.staff) ? res.staff : [],
      };
    } catch {
      return {
        bookings: [],
        vendorJobs: [],
        disputes: [],
        payments: [],
        auditLogs: [],
        staff: [],
      };
    }
  }
  return adminLoadAllRecords();
}

export async function adminSaveStaff(
  staffList: (StaffMember & { pin: string })[],
  pin?: string
): Promise<{ ok: boolean; error?: string }> {
  if (isLiveBackendConfigured()) {
    try {
      const res = await postAppsScript<{ ok?: boolean; error?: string }>({
        action: 'admin_save_staff',
        pin: pin || '',
        staff: staffList,
      });
      if (res && res.ok === false) {
        return { ok: false, error: res.error || 'Staff sync failed' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Apps Script-এ স্টাফ সংরক্ষণ করা যায়নি।' };
    }
  }
  writeJSON(STORAGE_KEYS.STAFF_LIST, staffList);
  appendAudit({
    actor_role: 'admin',
    actor_name: 'Admin',
    action: 'STAFF_UPDATED',
    details: `Total staff/vendors updated: ${staffList.length}`,
  });
  return { ok: true };
}

export async function adminReassignJob(jobId: string, newVendorId: string, pin?: string): Promise<void> {
  if (isLiveBackendConfigured()) {
    try {
      await postAppsScript({ action: 'admin_reassign_job', pin: pin || '', jobId, newVendorId });
    } catch {
      // handled on refresh
    }
    return;
  }
  const staff = readJSON<(StaffMember & { pin: string })[]>(STORAGE_KEYS.STAFF_LIST, DEMO_STAFF_ACCOUNTS);
  const vendor = staff.find((s) => s.id === newVendorId);
  if (!vendor) return;
  const jobs = readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []);
  const nowIST = getNowISTTimestamp();
  writeJSON(
    STORAGE_KEYS.VENDOR_JOBS,
    jobs.map((j) =>
      j.job_id === jobId
        ? { ...j, vendor_id: vendor.id, vendor_name: vendor.name, status: 'ASSIGNED', updated_at_ist: nowIST }
        : j
    )
  );
  appendAudit({
    actor_role: 'admin',
    actor_name: 'Admin',
    action: 'JOB_REASSIGNED',
    details: `${jobId} reassigned to ${vendor.name} (${vendor.id}).`,
  });
}

export async function adminApproveDiscount(bookingId: string, pin?: string): Promise<void> {
  if (isLiveBackendConfigured()) {
    try {
      await postAppsScript({ action: 'admin_approve_discount', pin: pin || '', bookingId });
    } catch {
      // handled on refresh
    }
    return;
  }
  const all = getAllBookingsLocal();
  saveAllBookingsLocal(
    all.map((b) =>
      b.booking_id === bookingId
        ? { ...b, discount_approved_by_admin: true, discount_approval_needed: false }
        : b
    )
  );
  appendAudit({
    actor_role: 'admin',
    actor_name: 'Admin',
    booking_id: bookingId,
    action: 'DISCOUNT_OVERRIDE_APPROVED',
    details: 'Admin approved executive discount above cap.',
  });
}

export async function adminResolveDispute(params: {
  disputeId: string;
  resolution: DisputeResolutionType;
  refundAmount: number;
  writtenDecision: string;
  adminName: string;
  pin?: string;
}): Promise<void> {
  if (isLiveBackendConfigured()) {
    try {
      await postAppsScript({ action: 'admin_resolve_dispute', ...params });
    } catch {
      // handled on refresh
    }
    return;
  }
  const disputes = readJSON<DisputeRecord[]>(STORAGE_KEYS.DISPUTES, []);
  const target = disputes.find((d) => d.dispute_id === params.disputeId);
  if (!target) return;

  const nowIST = getNowISTTimestamp();
  const nowISO = new Date().toISOString();
  const refund = Math.max(0, Math.round(params.refundAmount));

  writeJSON(
    STORAGE_KEYS.DISPUTES,
    disputes.map((d) =>
      d.dispute_id === params.disputeId
        ? {
            ...d,
            resolution: params.resolution,
            refund_amount: refund,
            written_decision: params.writtenDecision,
            resolved_by: params.adminName,
            resolved_at_ist: nowIST,
          }
        : d
    )
  );

  // Update booking & refund ledger
  const all = getAllBookingsLocal();
  saveAllBookingsLocal(
    all.map((b) => {
      if (b.booking_id !== target.booking_id) return b;
      const items = b.items.map((it) =>
        it.line_id === target.line_id ? { ...it, review_status: 'APPROVED' as const } : it
      );
      return {
        ...b,
        items,
        held_dispute_amount: Math.max(0, (b.held_dispute_amount || 0) - target.held_amount),
        refunded_amount: (b.refunded_amount || 0) + refund,
        admin_note: params.writtenDecision,
        status: 'COMPLETED_CLOSED',
      };
    })
  );

  // Update vendor payout status
  const jobs = readJSON<VendorJob[]>(STORAGE_KEYS.VENDOR_JOBS, []);
  writeJSON(
    STORAGE_KEYS.VENDOR_JOBS,
    jobs.map((j) =>
      j.booking_id === target.booking_id && j.line_id === target.line_id
        ? {
            ...j,
            payout_status:
              params.resolution === 'FULL_ITEM_REFUND'
                ? 'DEDUCTED'
                : params.resolution === 'PARTIAL_REFUND'
                ? 'RELEASED'
                : 'RELEASED',
            status: 'APPROVED',
            updated_at_ist: nowIST,
          }
        : j
    )
  );

  if (refund > 0) {
    const payments = readJSON<PaymentEntry[]>(STORAGE_KEYS.PAYMENTS, []);
    writeJSON(STORAGE_KEYS.PAYMENTS, [
      {
        id: `PAY-REF-${Date.now()}`,
        booking_id: target.booking_id,
        stage: 'REFUND',
        amount: refund,
        mode: 'PA_GATEWAY',
        reference: `REF_${target.dispute_id}`,
        status: 'REFUNDED',
        created_at_ist: nowIST,
        created_at_iso: nowISO,
        note: params.writtenDecision,
      },
      ...payments,
    ]);
  }

  appendAudit({
    actor_role: 'admin',
    actor_name: params.adminName,
    booking_id: target.booking_id,
    action: 'DISPUTE_RESOLVED',
    details: `${params.disputeId} -> ${params.resolution} (Refund ₹${refund}). Decision: ${params.writtenDecision}`,
  });
}

export async function adminUpdateEscalation(
  bookingId: string,
  stage: LegalEscalationStage,
  note: string,
  pin?: string
): Promise<void> {
  if (isLiveBackendConfigured()) {
    try {
      await postAppsScript({ action: 'admin_update_escalation', pin: pin || '', bookingId, stage, note });
    } catch {
      // handled on refresh
    }
    return;
  }
  const all = getAllBookingsLocal();
  saveAllBookingsLocal(
    all.map((b) =>
      b.booking_id === bookingId
        ? { ...b, legal_escalation: stage, legal_note: note }
        : b
    )
  );
  appendAudit({
    actor_role: 'admin',
    actor_name: 'Admin',
    booking_id: bookingId,
    action: 'LEGAL_ESCALATION_UPDATED',
    details: `Stage: ${stage}. Note: ${note}`,
  });
}
