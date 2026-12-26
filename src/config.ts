import type { AppSettings, StaffMember } from './types';

/**
 * Live Google Apps Script Web App URL.
 * Set VITE_APPS_SCRIPT_URL in your deployment environment (recommended) or paste
 * your deployed Apps Script Web App URL (ending in /exec) directly below.
 */
const ENV_APPS_SCRIPT_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_APPS_SCRIPT_URL
    ? String(import.meta.env.VITE_APPS_SCRIPT_URL).trim()
    : '';

export const APPS_SCRIPT_URL = ENV_APPS_SCRIPT_URL || '';

/**
 * Policy version recorded on every customer OTP consent & booking log.
 */
export const POLICY_VERSION = 'SHK-FAIR-POLICY-v2.0';

/**
 * Local-preview staff fixtures — strictly bypassed whenever APPS_SCRIPT_URL is configured.
 * In production, all authentication executes server-side inside Apps Script.
 */
export const DEMO_STAFF_ACCOUNTS: (StaffMember & { pin: string })[] = [
  {
    id: 'EX01',
    name: 'শুভঙ্কর ব্যানার্জি',
    role: 'exec',
    zone: 'দক্ষিণ ও মধ্য কলকাতা',
    phone: '9830011223',
    pin: '2026',
    active: true,
  },
  {
    id: 'EX02',
    name: 'সায়ন্তন ঘোষ',
    role: 'exec',
    zone: 'উত্তর কলকাতা ও সল্টলেক',
    phone: '9830044556',
    pin: '2027',
    active: true,
  },
  {
    id: 'VN01',
    name: 'কলকাতা রয়্যাল কিচেন ইউনিট',
    role: 'vendor',
    zone: 'সমগ্র কলকাতা',
    phone: '9831100112',
    specialty: 'Food_Dining',
    pin: '3030',
    active: true,
  },
  {
    id: 'VN02',
    name: 'মঙ্গলম ডেকর ও প্যান্ডেল ইউনিট',
    role: 'vendor',
    zone: 'সমগ্র কলকাতা',
    phone: '9831100223',
    specialty: 'Venue_Decor',
    pin: '4040',
    active: true,
  },
  {
    id: 'VN03',
    name: 'শিল্পী ব্রাইডাল ও ফটো ইউনিট',
    role: 'vendor',
    zone: 'সমগ্র কলকাতা',
    phone: '9831100334',
    specialty: 'Beauty_Memory',
    pin: '5050',
    active: true,
  },
  {
    id: 'ADMIN',
    name: 'শুভক্ষণ প্রধান প্রশাসক',
    role: 'admin',
    zone: 'সমগ্র কলকাতা',
    phone: '9800000000',
    pin: '9999',
    active: true,
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  Brand_Name_BN: 'শুভক্ষণ',
  Brand_Name_HI: 'शुभक्षण',
  Brand_Name_EN: 'Shubhokkhon',
  Tagline_BN: 'আপনার প্রতিটি ক্ষণ, আমাদের শুভক্ষণ।',
  Tagline_HI: 'आपका हर पल, हमारा शुभक्षण।',
  Tagline_EN: 'Your Every Moment, Our Shubhokkhon.',
  Logo_URL: '',
  WhatsApp_Number: '919800000000',
  UPI_ID: 'shubhokkhon@upi',
  UPI_Payee_Name: 'Shubhokkhon Kolkata',
  UPI_QR_Image_URL: '',
  Pencil_Fee: 10000,
  Min_Advance_Days: 10,
  Visit_SLA_Hours: 48,
  Review_Window_Hours: 48,
  Dispute_SLA_Days: 7,
  Max_Discount_Percent: 5,
  Payment_Mode: 'PA_GATEWAY',
  Razorpay_Key_ID: '',
  Active_Zones:
    'উত্তর কলকাতা,মধ্য কলকাতা,দক্ষিণ কলকাতা,সল্টলেক–নিউটাউন–রাজারহাট,হাওড়া–বেহালা–গড়িয়া,অন্যান্য',
};

export const STORAGE_KEYS = {
  LANGUAGE: 'shubhokkhon_lang_v2',
  SHORTLIST: 'shubhokkhon_shortlist_v2',
  SETTINGS: 'shubhokkhon_settings_v2',
  CATALOG: 'shubhokkhon_catalog_v2',
  MENU_ITEMS: 'shubhokkhon_menu_items_v2',
  BOOKINGS: 'shubhokkhon_bookings_v2',
  VENDOR_JOBS: 'shubhokkhon_vendor_jobs_v2',
  DISPUTES: 'shubhokkhon_disputes_v2',
  AUDIT_LOGS: 'shubhokkhon_audit_logs_v2',
  STAFF_LIST: 'shubhokkhon_staff_list_v2',
  PAYMENTS: 'shubhokkhon_payments_v2',
  CUSTOMER_SESSION: 'shubhokkhon_customer_session_v2',
  STAFF_SESSION: 'shubhokkhon_staff_session_v2',
  RATE_CARD_CATALOG: 'shubhokkhon_dynamic_ratecard_v3',
} as const;
