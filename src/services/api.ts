import {
  APPS_SCRIPT_URL,
  BOOKING_FEE,
  DEFAULT_SETTINGS,
  DEMO_STAFF_ACCOUNTS,
  POLICY_VERSION,
  STORAGE_KEYS,
} from '../config';
import {
  BALLOON_DECOR_ITEMS,
  CAKE_ITEMS,
  DEFAULT_FISH_MATRIX,
  DEFAULT_INCLUSIONS,
  SHRADDHA_DECOR_ITEMS,
  SHRADDHA_FOOD_ITEMS,
  buildDefaultDynamicCatalog,
  convertDynamicFoodToMenuItems,
  isCakeItem,
  isDayMealCode,
  isDayMealItem,
  isShraddhaDecorItem,
  isShraddhaFoodItem,
} from '../data/demoCatalog';
import {
  DEMO_CATALOG,
  buildSeedDemoState,
} from '../data/demoData';
import type {
  AppSettings,
  AuditLogEntry,
  Booking,
  CatalogByCategory,
  DefaultInclusionItem,
  DisputeRecord,
  DisputeResolutionType,
  DynamicCatalogState,
  FishMatrixData,
  LegalEscalationStage,
  MenuItem,
  OrderLineItem,
  PaymentEntry,
  PriceUnit,
  RateCardHeading,
  RateCardItem,
  SavedSelectionOrder,
  SelectionOrderPayload,
  SelectionOrderResponse,
  StaffMember,
  StaffRole,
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
  calculatePaymentBreakdown,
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
const STALE_CATALOG_CACHE_KEYS = [
  'shubhokkhon_dynamic_ratecard_v1',
  'shubhokkhon_dynamic_ratecard_v2',
  'shubhokkhon_dynamic_ratecard_v3',
  'shubhokkhon_dynamic_ratecard_v4',
  'shubhokkhon_menu_items_v1',
  'shubhokkhon_menu_items_v2',
  'shubhokkhon_catalog_v1',
  'shubhokkhon_catalog_v2',
  'shubhokkhon_catalog_v3',
  'shubhokkhon_catalog_v4',
  'shubhokkhon_catalog_v5',
  'shubhokkhon_catalog_v6',
  'shubhokkhon_shortlist_v2',
];

function hasStaleOldFoodData(items: RateCardItem[]): boolean {
  if (!Array.isArray(items) || items.length === 0) return true;
  const foodItems = items.filter((i) => i.department_id === 'food');
  if (foodItems.length === 0) return true;
  // Detect legacy MN-* demo food rows, stale Basanti Pulao ₹65 snapshot, or removed hall-rental rows
  return items.some(
    (i) =>
      i.id.startsWith('MN-') ||
      i.code.startsWith('MN-') ||
      i.title_bn.includes('কাজু-কিশমিশ সহ') ||
      i.heading_id === 'decor-hall' ||
      i.title_bn.includes('এসি কমিউনিটি হল') ||
      i.title_bn.includes('হেরিটেজ বাগানবাড়ি ও লন')
  );
}

export function purgeStaleCatalogCaches(): void {
  try {
    for (const key of STALE_CATALOG_CACHE_KEYS) {
      localStorage.removeItem(key);
    }
    // Also clean any stale cached shortlist entry created from old MN-* demo menu
    const rawShortlist = localStorage.getItem(STORAGE_KEYS.SHORTLIST);
    if (rawShortlist && (rawShortlist.includes('"MN-') || rawShortlist.includes('কাজু-কিশমিশ সহ'))) {
      const parsed = JSON.parse(rawShortlist);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter((entry: { customMenu?: { selectedDishIds?: string[] } }) => {
          const ids = entry?.customMenu?.selectedDishIds;
          if (!Array.isArray(ids)) return true;
          return !ids.some((id) => String(id).startsWith('MN-'));
        });
        localStorage.setItem(STORAGE_KEYS.SHORTLIST, JSON.stringify(cleaned));
      }
    }
  } catch {
    // ignore storage errors
  }
}

export function normalizeSettings(raw?: Partial<AppSettings> | null): AppSettings {
  const merged = { ...DEFAULT_SETTINGS, ...(raw || {}) };
  const cleanTagline = (value: unknown, fallback: string, legacyMarker: string) => {
    const str = String(value ?? '').trim();
    if (!str || str.includes(legacyMarker)) return fallback;
    if (
      (str.includes('আপনার পাশে') || str.includes('आपके साथ') || str.toLowerCase().includes('every moment')) &&
      /\.{2,}$/.test(str)
    ) {
      return str.replace(/\.{2,}$/, '...');
    }
    return str;
  };
  return {
    ...merged,
    Brand_Name_BN: String(merged.Brand_Name_BN ?? DEFAULT_SETTINGS.Brand_Name_BN),
    Brand_Name_HI: String(merged.Brand_Name_HI ?? DEFAULT_SETTINGS.Brand_Name_HI),
    Brand_Name_EN: String(merged.Brand_Name_EN ?? DEFAULT_SETTINGS.Brand_Name_EN),
    Tagline_BN: cleanTagline(merged.Tagline_BN, DEFAULT_SETTINGS.Tagline_BN || '', 'আপনার প্রতিটি ক্ষণ'),
    Tagline_HI: cleanTagline(merged.Tagline_HI, DEFAULT_SETTINGS.Tagline_HI || '', 'आपका हर पल'),
    Tagline_EN: cleanTagline(merged.Tagline_EN, DEFAULT_SETTINGS.Tagline_EN || '', 'Your Every Moment'),
    Logo_URL: String(merged.Logo_URL ?? ''),
    WhatsApp_Number: String(merged.WhatsApp_Number ?? DEFAULT_SETTINGS.WhatsApp_Number),
    UPI_ID: String(merged.UPI_ID ?? DEFAULT_SETTINGS.UPI_ID),
    UPI_Payee_Name: String(merged.UPI_Payee_Name ?? DEFAULT_SETTINGS.UPI_Payee_Name),
    UPI_QR_Image_URL: String(merged.UPI_QR_Image_URL ?? ''),
    Razorpay_Key_ID: String(merged.Razorpay_Key_ID ?? ''),
    Active_Zones: String(merged.Active_Zones ?? DEFAULT_SETTINGS.Active_Zones),
    Pencil_Fee: Number(merged.Pencil_Fee) || DEFAULT_SETTINGS.Pencil_Fee,
    Min_Advance_Days: Number(merged.Min_Advance_Days) || DEFAULT_SETTINGS.Min_Advance_Days,
    Visit_SLA_Hours: Number(merged.Visit_SLA_Hours) || DEFAULT_SETTINGS.Visit_SLA_Hours,
    Review_Window_Hours: Number(merged.Review_Window_Hours) || DEFAULT_SETTINGS.Review_Window_Hours,
    Dispute_SLA_Days: Number(merged.Dispute_SLA_Days) || DEFAULT_SETTINGS.Dispute_SLA_Days,
    Max_Discount_Percent: Number(merged.Max_Discount_Percent) || DEFAULT_SETTINGS.Max_Discount_Percent,
    Payment_Mode: merged.Payment_Mode === 'UPI_QR' ? 'UPI_QR' : 'PA_GATEWAY',
  };
}

export async function loadAppData(): Promise<{
  settings: AppSettings;
  catalog: CatalogByCategory;
  menuItems: MenuItem[];
  isDemo: boolean;
}> {
  ensureDemoSeeded();
  purgeStaleCatalogCaches();
  const dynamicSeed = loadDynamicCatalog();
  const foodMenuItems = convertDynamicFoodToMenuItems(dynamicSeed);

  if (isLiveBackendConfigured()) {
    try {
      const res = await fetch(`${APPS_SCRIPT_URL.trim()}?action=catalog&_ts=${Date.now()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          settings?: Partial<AppSettings>;
          categories?: Partial<CatalogByCategory>;
          catalog?: unknown;
          fishMatrix?: FishMatrixData;
          defaultInclusions?: DefaultInclusionItem[];
        };
        const mergedDynamic = mergeLiveCatalogIntoDynamic(dynamicSeed, data);
        writeJSON(STORAGE_KEYS.RATE_CARD_CATALOG, mergedDynamic);
        return {
          settings: normalizeSettings(data.settings),
          catalog: { ...DEMO_CATALOG, ...(data.categories || {}) },
          menuItems: convertDynamicFoodToMenuItems(mergedDynamic),
          isDemo: false,
        };
      }
    } catch {
      // fall through to local 163-item fallback
    }
  }
  return {
    settings: normalizeSettings(readJSON<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)),
    catalog: readJSON<CatalogByCategory>(STORAGE_KEYS.CATALOG, DEMO_CATALOG),
    menuItems: foodMenuItems,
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
  purgeStaleCatalogCaches();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RATE_CARD_CATALOG);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DynamicCatalogState>;
      if (
        Array.isArray(parsed.departments) &&
        parsed.departments.length > 0 &&
        Array.isArray(parsed.headings) &&
        Array.isArray(parsed.items) &&
        !hasStaleOldFoodData(parsed.items) &&
        parsed.departments.some((d) => d.id === 'cake_balloon') &&
        parsed.items.some((i) => i.code === 'SR-01') &&
        !parsed.departments.some(
          (d) =>
            d.title_bn.includes('ডেকোরেশন ও জায়গা') ||
            d.subtitle_bn.includes('জায়গায়') ||
            (d.id === 'food' &&
              (d.subtitle_bn.includes('হোটেল-স্টাইল মেনু') ||
                d.subtitle_bn.includes('মেনু, নিরামিষ/আমিষ')))
        )
      ) {
        return {
          departments: parsed.departments,
          headings: parsed.headings,
          items: parsed.items,
          fishMatrix:
            parsed.fishMatrix?.fishes?.length && parsed.fishMatrix?.styles?.length
              ? parsed.fishMatrix
              : DEFAULT_FISH_MATRIX,
          defaultInclusions: parsed.defaultInclusions?.length
            ? parsed.defaultInclusions
            : DEFAULT_INCLUSIONS,
          lastSavedIST: parsed.lastSavedIST || getNowISTTimestamp(),
        };
      }
      // Remove incompatible legacy cache written under shubhokkhon_catalog_v2
      localStorage.removeItem(STORAGE_KEYS.RATE_CARD_CATALOG);
    }
  } catch {
    // ignore storage errors
  }
  const seeded = buildDefaultDynamicCatalog();
  writeJSON(STORAGE_KEYS.RATE_CARD_CATALOG, seeded);
  return seeded;
}

function normalizeUnitFromSheet(rawUnit: unknown): PriceUnit {
  const u = String(rawUnit || '').trim().toLowerCase();
  if (u.includes('plate') || u.includes('প্লেট') || u.includes('प्लेट')) return 'per_plate';
  if (u.includes('person') || u.includes('জন') || u.includes('head')) return 'per_person';
  if (u.includes('day') || u.includes('দিন')) return 'per_day';
  if (u.includes('session') || u.includes('সেশন')) return 'per_session';
  if (u.includes('hour') || u.includes('ঘণ্টা') || u.includes('ঘন্টা')) return 'per_hour';
  if (u.includes('piece') || u.includes('পিস') || u.includes('pc')) return 'per_piece';
  if (u.includes('set') || u.includes('সেট')) return 'per_set';
  if (u.includes('sqft') || u.includes('বর্গফুট') || u.includes('sq')) return 'per_sqft';
  return 'flat';
}

function normalizeVegFromSheet(rawVeg: unknown): 'veg' | 'nonveg' | undefined {
  const v = String(rawVeg ?? '').trim().toLowerCase();
  if (!v || v === 'na' || v === 'n/a' || v === 'none' || v === '-') return undefined;
  if (v.includes('non') || v.includes('আমিষ') || v === 'nv') return 'nonveg';
  if (v.includes('veg') || v.includes('নিরামিষ') || v === 'v') return 'veg';
  return undefined;
}

function slugifySectionId(deptId: string, sectionTitle: string): string {
  const clean = sectionTitle
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^\u0980-\u09FF\u0900-\u097Fa-z0-9_]/g, '')
    .slice(0, 48);
  return `${deptId}-${clean || 'general'}`;
}

function normalizeDeptIdFromSheet(rawDept: unknown): string {
  const d = String(rawDept || '').trim().toLowerCase();
  if (!d) return 'food';
  if (
    d === 'cake_balloon' ||
    d.includes('cake') ||
    d.includes('balloon') ||
    d.includes('কেক') ||
    d.includes('বেলুন')
  ) {
    return 'cake_balloon';
  }
  if (d === 'food' || d.includes('food') || d.includes('cater') || d.includes('খাওয়া')) return 'food';
  if (d === 'decor' || d.includes('decor') || d.includes('venue') || d.includes('ডেকোর')) return 'decor';
  if (d === 'makeup' || d.includes('makeup') || d.includes('মেকআপ') || d.includes('beauty')) return 'makeup';
  if (d === 'photo' || d.includes('photo') || d.includes('video') || d.includes('ফটো')) return 'photo';
  if (d === 'rituals' || d.includes('ritual') || d.includes('আচার')) return 'rituals';
  if (d === 'others' || d.includes('other') || d.includes('package') || d.includes('অন্যান্য')) return 'others';
  return d;
}

/**
 * Critical Merge Rule:
 * Live Master_Catalog rows from Google Sheet ONLY replace the departments returned by the sheet
 * (e.g. `food`). Departments NOT returned by the sheet (`decor`, `makeup`, `photo`, `rituals`,
 * `others`) remain completely intact so no Home department card ever becomes empty!
 */
export function mergeLiveCatalogIntoDynamic(
  base: DynamicCatalogState,
  livePayload: {
    catalog?: unknown;
    fishMatrix?: FishMatrixData;
    defaultInclusions?: DefaultInclusionItem[];
  }
): DynamicCatalogState {
  const nextFishMatrix =
    livePayload.fishMatrix?.fishes?.length && livePayload.fishMatrix?.styles?.length
      ? livePayload.fishMatrix
      : base.fishMatrix || DEFAULT_FISH_MATRIX;
  const nextDefaultInclusions =
    Array.isArray(livePayload.defaultInclusions) && livePayload.defaultInclusions.length > 0
      ? livePayload.defaultInclusions
      : base.defaultInclusions || DEFAULT_INCLUSIONS;

  const rawCatalog = livePayload.catalog;
  if (!rawCatalog) {
    return {
      ...base,
      fishMatrix: nextFishMatrix,
      defaultInclusions: nextDefaultInclusions,
    };
  }

  let flatRows: Record<string, unknown>[] = [];
  if (Array.isArray(rawCatalog)) {
    flatRows = rawCatalog.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'));
  } else if (typeof rawCatalog === 'object') {
    const obj = rawCatalog as Record<string, unknown>;
    if (Array.isArray(obj.items)) {
      flatRows = obj.items.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'));
    } else {
      // Handle department-keyed object { food: [...], decor: [...] }
      for (const [key, val] of Object.entries(obj)) {
        if (Array.isArray(val)) {
          for (const row of val) {
            if (row && typeof row === 'object') {
              flatRows.push({ Department: key, ...(row as Record<string, unknown>) });
            }
          }
        }
      }
    }
  }

  if (flatRows.length === 0) {
    return {
      ...base,
      fishMatrix: nextFishMatrix,
      defaultInclusions: nextDefaultInclusions,
    };
  }

  // Group parsed live items by normalized department id
  const replacedDepts = new Set<string>();
  const liveItems: RateCardItem[] = [];
  const headingLookup = new Map<string, RateCardHeading>();

  // Map existing heading titles -> heading_id so live sheet rows reuse existing heading ids cleanly
  const existingHeadingByTitle = new Map<string, RateCardHeading>();
  for (const h of base.headings) {
    existingHeadingByTitle.set(`${h.department_id}::${h.title_bn.trim()}`, h);
    existingHeadingByTitle.set(`${h.department_id}::${h.title_en.trim().toLowerCase()}`, h);
  }

  // Key by `${deptId}::${codeOrId}` so cake_balloon `CK-01` NEVER collides with food Chicken `CK-01`!
  const baseItemByDeptKey = new Map<string, RateCardItem>();
  for (const bi of base.items) {
    baseItemByDeptKey.set(`${bi.department_id}::${bi.id}`, bi);
    baseItemByDeptKey.set(`${bi.department_id}::${bi.code}`, bi);
  }

  let sortCounter = 1;
  for (const row of flatRows) {
    const itemId = String(row.Item_ID ?? row.itemId ?? row.id ?? row.code ?? '').trim();
    const nameBn = String(row.Item_Name_BN ?? row.title_bn ?? row.name_bn ?? row.name ?? '').trim();
    if (!itemId && !nameBn) continue;

    const rawDept = row.Department ?? row.department_id;
    let deptId = normalizeDeptIdFromSheet(rawDept ?? 'food');
    if (/^SD-\d+/i.test(itemId)) deptId = 'decor';
    if (/^BL-\d+/i.test(itemId)) deptId = 'cake_balloon';
    if (/^SR-\d+/i.test(itemId)) deptId = 'food';

    const existing = itemId ? baseItemByDeptKey.get(`${deptId}::${itemId}`) : undefined;
    replacedDepts.add(deptId);

    const sectionBn = String(row.Section_BN ?? row.section ?? row.Section ?? '').trim();
    const resolvedCode = itemId || existing?.code || `${deptId.toUpperCase()}-${sortCounter}`;
    const resolvedId =
      deptId === 'cake_balloon' && /^CK-\d+/i.test(resolvedCode)
        ? `CAKE-${resolvedCode.replace(/^CK-/i, '')}`
        : resolvedCode;
    const isDayMeal =
      isDayMealCode(resolvedCode) ||
      Boolean(existing?.is_day_meal) ||
      sectionBn.startsWith('সকালের জলখাবার') ||
      sectionBn.startsWith('দুপুরের নিরামিষ খাবার') ||
      sectionBn.startsWith('দুপুরের আমিষ খাবার');

    const dayMealHeadingId = isDayMeal
      ? resolvedCode.toUpperCase().startsWith('BF-') || sectionBn.startsWith('সকালের জলখাবার')
        ? 'food-day_breakfast'
        : resolvedCode.toUpperCase().startsWith('NL-') || sectionBn.startsWith('দুপুরের আমিষ খাবার')
        ? 'food-day_nonveg_lunch'
        : 'food-day_veg_lunch'
      : '';

    const specialHeadingId =
      deptId === 'food' && /^SR-\d+/i.test(resolvedCode)
        ? 'food-shraddha_veg'
        : deptId === 'decor' && /^SD-\d+/i.test(resolvedCode)
        ? 'decor-shraddha_white'
        : deptId === 'cake_balloon' && /^BL-\d+/i.test(resolvedCode)
        ? 'cake_balloon-balloon_decor'
        : deptId === 'cake_balloon' && /^CK-\d+/i.test(resolvedCode)
        ? 'cake_balloon-cakes'
        : '';

    const isReadyMadePlate =
      !isDayMeal &&
      deptId === 'food' &&
      !specialHeadingId &&
      (sectionBn.startsWith('রেডিমেড প্লেট') ||
        Boolean(existing?.is_ready_made_plate) ||
        /^(PV|NV)-0\d$/i.test(resolvedCode));

    const matchedHeading =
      (dayMealHeadingId
        ? base.headings.find((h) => h.id === dayMealHeadingId)
        : undefined) ||
      (specialHeadingId
        ? base.headings.find((h) => h.id === specialHeadingId)
        : undefined) ||
      (isReadyMadePlate
        ? base.headings.find((h) => h.id === 'food-ready_made_plates')
        : undefined) ||
      (sectionBn && existingHeadingByTitle.get(`${deptId}::${sectionBn}`)) ||
      (existing ? base.headings.find((h) => h.id === existing.heading_id) : undefined);

    const headingId = dayMealHeadingId
      ? dayMealHeadingId
      : specialHeadingId
      ? specialHeadingId
      : isReadyMadePlate
      ? 'food-ready_made_plates'
      : matchedHeading
      ? matchedHeading.id
      : String(row.heading_id || '').trim() || slugifySectionId(deptId, sectionBn || 'অন্যান্য');

    if (!headingLookup.has(headingId)) {
      headingLookup.set(
        headingId,
        matchedHeading || {
          id: headingId,
          department_id: isDayMeal ? 'food' : deptId,
          title_bn: isReadyMadePlate ? 'প্যাকেজ প্লেট' : sectionBn || 'অন্যান্য',
          title_hi: isReadyMadePlate ? 'पैकेज प्लेट' : sectionBn || 'अन्य',
          title_en: isReadyMadePlate ? 'Package Plates' : sectionBn || 'Other',
          veg_rule:
            headingId === 'food-day_nonveg_lunch'
              ? 'nonveg_only'
              : headingId === 'food-day_breakfast' ||
                headingId === 'food-day_veg_lunch' ||
                headingId === 'food-shraddha_veg'
              ? 'veg_only'
              : 'both',
          is_active: true,
          sort_order: isReadyMadePlate ? 0 : isDayMeal ? -1 : headingLookup.size + 1,
        }
      );
    }

    const rawActive = row.Is_Active ?? row.is_active;
    const isActive =
      rawActive === undefined || rawActive === null || rawActive === ''
        ? true
        : rawActive === true || String(rawActive).trim().toLowerCase() === 'true' || String(rawActive).trim() === '1' || String(rawActive).trim().toLowerCase() === 'yes';

    const rawPrice = row.Dummy_Price_INR ?? row.price ?? row.Price_INR ?? existing?.price ?? 0;
    const numericPrice = Math.max(0, Math.round(Number(String(rawPrice).replace(/[^\d.-]/g, '')) || 0));
    const includedNote = String(row.Included_Note ?? row.note ?? '').trim();
    const isAutoIncluded =
      existing?.is_auto_included ||
      itemId.startsWith('DF-') ||
      (numericPrice === 0 && includedNote.includes('বিনামূল্যে'));

    const rawVegVal = row.Veg_Type ?? row.veg_type;
    const parsedVeg = normalizeVegFromSheet(rawVegVal);
    const isExplicitNA = (() => {
      const v = String(rawVegVal ?? '').trim().toLowerCase();
      return v === 'na' || v === 'n/a' || v === 'none' || v === '-';
    })();
    const vegType = isExplicitNA
      ? undefined
      : parsedVeg ??
        existing?.veg_type ??
        (isDayMeal
          ? headingId === 'food-day_nonveg_lunch'
            ? 'nonveg'
            : 'veg'
          : deptId === 'food'
          ? 'veg'
          : undefined);

    const rawDescBn = String(row.Desc_BN ?? row.desc_bn ?? '').trim();
    const finalDescBn =
      isReadyMadePlate || isDayMeal
        ? includedNote || rawDescBn || existing?.desc_bn || ''
        : rawDescBn || includedNote || existing?.desc_bn || '';

    liveItems.push({
      id: resolvedId,
      department_id: isDayMeal ? 'food' : deptId,
      heading_id: headingId,
      code: resolvedCode,
      title_bn: nameBn || existing?.title_bn || resolvedCode,
      title_hi: String(row.Item_Name_HI ?? row.title_hi ?? existing?.title_hi ?? nameBn),
      title_en: String(row.Item_Name_EN ?? row.title_en ?? existing?.title_en ?? nameBn),
      desc_bn: finalDescBn,
      desc_hi: String(row.Desc_HI ?? row.desc_hi ?? existing?.desc_hi ?? ''),
      desc_en: String(row.Desc_EN ?? row.desc_en ?? existing?.desc_en ?? ''),
      price: numericPrice,
      unit: isDayMeal
        ? 'per_person'
        : normalizeUnitFromSheet(row.Unit ?? row.unit ?? existing?.unit ?? (deptId === 'food' ? 'per_plate' : 'flat')),
      veg_type: vegType,
      badge_bn: includedNote || existing?.badge_bn,
      badge_hi: existing?.badge_hi,
      badge_en: existing?.badge_en,
      image_url: String(row.Image_URL ?? row.image_url ?? existing?.image_url ?? ''),
      video_url: String(row.Video_URL ?? row.video_url ?? existing?.video_url ?? ''),
      inclusions_bn: existing?.inclusions_bn,
      exclusions_bn: existing?.exclusions_bn,
      meta_bn: existing?.meta_bn,
      is_auto_included: isAutoIncluded,
      is_ready_made_plate: isReadyMadePlate,
      is_day_meal: isDayMeal,
      is_fish_matrix: existing?.is_fish_matrix,
      is_active: isActive,
      sort_order: sortCounter++,
    });
  }

  if (replacedDepts.size === 0 || liveItems.length === 0) {
    return {
      ...base,
      fishMatrix: nextFishMatrix,
      defaultInclusions: nextDefaultInclusions,
    };
  }

  // Keep ALL items and headings belonging to departments NOT returned by the sheet!
  // Also preserve day meals, Shraddha veg/decor, balloons & cakes if live sheet hasn't added them yet.
  const hasLiveDayMeals = liveItems.some((i) => isDayMealItem(i));
  const hasLiveShraddhaFood = liveItems.some((i) => isShraddhaFoodItem(i));
  const hasLiveShraddhaDecor = liveItems.some((i) => isShraddhaDecorItem(i));
  const hasLiveBalloons = liveItems.some((i) => i.heading_id === 'cake_balloon-balloon_decor');
  const hasLiveCakes = liveItems.some((i) => isCakeItem(i));

  const preservedHeadings = base.headings.filter((h) => {
    if (!replacedDepts.has(h.department_id)) return true;
    if (
      !hasLiveDayMeals &&
      (h.id === 'food-day_breakfast' ||
        h.id === 'food-day_veg_lunch' ||
        h.id === 'food-day_nonveg_lunch')
    ) {
      return true;
    }
    if (!hasLiveShraddhaFood && h.id === 'food-shraddha_veg') return true;
    if (!hasLiveShraddhaDecor && h.id === 'decor-shraddha_white') return true;
    if (!hasLiveBalloons && h.id === 'cake_balloon-balloon_decor') return true;
    if (!hasLiveCakes && h.id === 'cake_balloon-cakes') return true;
    return false;
  });
  const preservedItems = base.items.filter((i) => {
    if (!replacedDepts.has(i.department_id)) return true;
    if (!hasLiveDayMeals && isDayMealItem(i)) return true;
    if (!hasLiveShraddhaFood && isShraddhaFoodItem(i)) return true;
    if (!hasLiveShraddhaDecor && isShraddhaDecorItem(i)) return true;
    if (!hasLiveBalloons && i.heading_id === 'cake_balloon-balloon_decor') return true;
    if (!hasLiveCakes && isCakeItem(i)) return true;
    return false;
  });
  const mergedHeadings = [...Array.from(headingLookup.values()), ...preservedHeadings];
  const mergedItems = [
    ...liveItems,
    ...preservedItems,
    ...(!hasLiveShraddhaFood && !preservedItems.some((i) => isShraddhaFoodItem(i)) ? SHRADDHA_FOOD_ITEMS : []),
    ...(!hasLiveShraddhaDecor && !preservedItems.some((i) => isShraddhaDecorItem(i)) ? SHRADDHA_DECOR_ITEMS : []),
    ...(!hasLiveBalloons && !preservedItems.some((i) => i.heading_id === 'cake_balloon-balloon_decor') ? BALLOON_DECOR_ITEMS : []),
    ...(!hasLiveCakes && !preservedItems.some((i) => isCakeItem(i)) ? CAKE_ITEMS : []),
  ];

  return {
    departments: base.departments,
    headings: mergedHeadings,
    items: mergedItems,
    fishMatrix: nextFishMatrix,
    defaultInclusions: nextDefaultInclusions,
    lastSavedIST: getNowISTTimestamp(),
  };
}

export async function fetchLiveDynamicCatalog(base: DynamicCatalogState): Promise<{
  catalog: DynamicCatalogState;
  settings?: Partial<AppSettings>;
  serverTimeIST?: string;
  isLive: boolean;
}> {
  if (!isLiveBackendConfigured()) {
    return { catalog: base, isLive: false };
  }
  try {
    const res = await fetch(`${APPS_SCRIPT_URL.trim()}?action=catalog&_ts=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return { catalog: base, isLive: false };
    const data = (await res.json()) as {
      ok?: boolean;
      serverTimeIST?: string;
      settings?: Partial<AppSettings>;
      catalog?: unknown;
      fishMatrix?: FishMatrixData;
      defaultInclusions?: DefaultInclusionItem[];
    };
    const merged = mergeLiveCatalogIntoDynamic(base, data);
    const hasLiveRows = merged.items !== base.items;
    if (hasLiveRows) {
      writeJSON(STORAGE_KEYS.RATE_CARD_CATALOG, merged);
    }
    return {
      catalog: merged,
      settings: data.settings ? normalizeSettings(data.settings) : undefined,
      serverTimeIST: data.serverTimeIST,
      isLive: hasLiveRows,
    };
  } catch {
    return { catalog: base, isLive: false };
  }
}

export function listSavedSelectionOrders(): SavedSelectionOrder[] {
  return readJSON<SavedSelectionOrder[]>(STORAGE_KEYS.SAVED_SELECTION_ORDERS, []);
}

export async function saveSelectionOrder(
  payload: SelectionOrderPayload
): Promise<SelectionOrderResponse> {
  const minGuests = payload.guestOverride ? 1 : 150;
  const safeGuests = Math.max(minGuests, Math.round(payload.guestCount || 150));
  const isDayMealOrderItem = (it: { department: string; itemId: string }) =>
    it.department === 'day_meals' || isDayMealCode(it.itemId);

  // Normalize every line item explicitly so Apps Script receives unitPrice (per plate/unit), qty, and exact lineTotal = unitPrice * qty (NO double multiplication).
  const normalizedItems = payload.items.map((it) => {
    const unitPrice = Math.max(0, Math.round(it.unitPrice || 0));
    const isCustomFood = !isDayMealOrderItem(it) && (it.department === 'food' || it.unit === 'per_plate');
    const qty = isCustomFood ? safeGuests : Math.max(1, Math.round(it.qty || 1));
    return {
      ...it,
      unitPrice,
      qty,
      lineTotal: unitPrice * qty,
    };
  });

  const foodItems = normalizedItems.filter(
    (it) => !isDayMealOrderItem(it) && (it.department === 'food' || it.unit === 'per_plate')
  );
  const otherItems = normalizedItems.filter(
    (it) => isDayMealOrderItem(it) || (it.department !== 'food' && it.unit !== 'per_plate')
  );

  const perPlateTotal = foodItems.reduce((sum, it) => sum + it.unitPrice, 0);
  const foodTotal = foodItems.length > 0 ? perPlateTotal * safeGuests : 0;
  const otherDeptsTotal = otherItems.reduce((sum, it) => sum + it.lineTotal, 0);
  const subtotal = foodTotal + otherDeptsTotal;
  const discount = Math.max(0, Math.round(payload.discountAmount || 0));
  const grandTotal = Math.max(0, subtotal - discount);
  const paymentSplit = calculatePaymentBreakdown(grandTotal, BOOKING_FEE, discount, subtotal);

  const enrichedPayload: SelectionOrderPayload = {
    ...payload,
    guestCount: safeGuests,
    pencilFee: BOOKING_FEE,
    discountAmount: discount,
    perPlateTotal,
    foodTotal,
    otherDeptsTotal,
    grandTotal,
    pay: {
      pencilFee: BOOKING_FEE,
      dueAtVisit: paymentSplit.dueAtVisit,
      finalTotal: grandTotal,
    },
    items: normalizedItems,
  };

  if (isLiveBackendConfigured()) {
    try {
      const res = await postAppsScript<SelectionOrderResponse>({
        action: 'save_selection_order',
        ...enrichedPayload,
      });
      if (res && res.ok) {
        const localRecord: SavedSelectionOrder = {
          ...enrichedPayload,
          bookingId: res.bookingId || `SHK-${Date.now().toString().slice(-4)}`,
          savedAtIST: res.savedAtIST || getNowISTTimestamp(),
          perPlateTotal: res.perPlateTotal ?? perPlateTotal,
          foodTotal: res.foodTotal ?? foodTotal,
          otherDeptsTotal: res.otherDeptsTotal ?? otherDeptsTotal,
          grandTotal: res.grandTotal ?? grandTotal,
          paymentSplit: res.paymentSplit || paymentSplit,
          driveFileUrl: res.driveFileUrl || '',
        };
        const prev = listSavedSelectionOrders();
        writeJSON(STORAGE_KEYS.SAVED_SELECTION_ORDERS, [localRecord, ...prev].slice(0, 50));
        return { ...res, isLocal: false };
      }
      return {
        ok: false,
        error: res?.error || 'Google Sheet-এ অর্ডার সেভ করা যায়নি।',
      };
    } catch {
      return {
        ok: false,
        error: 'সার্ভারে সংযোগ ব্যর্থ। ইন্টারনেট পরীক্ষা করে আবার চেষ্টা করুন।',
      };
    }
  }

  // Seamless local fallback when APPS_SCRIPT_URL is empty
  const prev = listSavedSelectionOrders();
  const nextNum = 2601 + prev.length;
  const bookingId = `SHK-${nextNum}`;
  const savedAtIST = getNowISTTimestamp();
  const record: SavedSelectionOrder = {
    ...enrichedPayload,
    bookingId,
    savedAtIST,
    perPlateTotal,
    foodTotal,
    otherDeptsTotal,
    grandTotal,
    paymentSplit,
    driveFileUrl: '',
  };
  writeJSON(STORAGE_KEYS.SAVED_SELECTION_ORDERS, [record, ...prev].slice(0, 50));
  appendAudit({
    actor_role: payload.executiveName ? 'exec' : 'customer',
    actor_name: payload.executiveName || payload.customerName || 'Guest',
    booking_id: bookingId,
    action: payload.mode === 'ORDER_COPY' ? 'SELECTION_ORDER_COPY_SAVED' : 'SELECTION_ESTIMATE_SAVED',
    details: `${payload.items.length} items, ${safeGuests} guests, Grand Total ₹${grandTotal}.`,
  });
  return {
    ok: true,
    bookingId,
    savedAtIST,
    perPlateTotal,
    foodTotal,
    otherDeptsTotal,
    grandTotal,
    paymentSplit,
    driveFileUrl: '',
    isLocal: true,
  };
}

export async function adminUpdatePrice(
  adminId: string,
  adminPin: string,
  itemId: string,
  newPrice: number
): Promise<{ ok: boolean; error?: string }> {
  if (!isLiveBackendConfigured()) {
    return { ok: true };
  }
  try {
    return await postAppsScript({
      action: 'admin_update_price',
      adminId,
      adminPin,
      itemId,
      newPrice: Math.max(0, Math.round(newPrice)),
    });
  } catch {
    return { ok: false, error: 'দাম সার্ভারে আপডেট করা যায়নি।' };
  }
}

export async function adminSaveItem(
  adminId: string,
  adminPin: string,
  item: RateCardItem
): Promise<{ ok: boolean; error?: string }> {
  if (!isLiveBackendConfigured()) {
    return { ok: true };
  }
  try {
    return await postAppsScript({
      action: 'admin_save_item',
      adminId,
      adminPin,
      item,
    });
  } catch {
    return { ok: false, error: 'আইটেম সার্ভারে সংরক্ষণ করা যায়নি।' };
  }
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
  pin: string,
  role?: StaffRole
): Promise<{ ok: boolean; session?: StaffSession; error?: string }> {
  const cleanId = id.trim().toUpperCase();
  const cleanPin = pin.trim();
  if (!cleanId || !cleanPin) {
    return { ok: false, error: 'আইডি ও পিন নম্বর দিন।' };
  }

  if (isLiveBackendConfigured()) {
    try {
      return await postAppsScript({
        action: 'staff_login',
        id: cleanId,
        pin: cleanPin,
        ...(role ? { role } : {}),
      });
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
