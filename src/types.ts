export type Language = 'bn' | 'hi' | 'en';

export type CategoryKey =
  | 'Food_Dining'
  | 'Venue_Decor'
  | 'Rituals'
  | 'Beauty_Memory'
  | 'Others'
  | 'Packages';

export type PriceUnit =
  | 'flat'
  | 'per_plate'
  | 'per_person'
  | 'per_session'
  | 'per_day'
  | 'per_hour'
  | 'per_piece'
  | 'per_set'
  | 'per_sqft';

export type DietaryMode = 'veg' | 'nonveg';

export type MenuCourseKey =
  | 'starters'
  | 'salads'
  | 'rice_breads'
  | 'dal_veg'
  | 'fish_meat'
  | 'chutney_papad'
  | 'desserts'
  | 'paan_refreshers'
  | 'live_counters';

export type PaymentMode = 'PA_GATEWAY' | 'UPI_QR';

export type WorkflowStatus =
  | 'PENCIL_BOOKED'
  | 'VISIT_SCHEDULED'
  | 'PENDING_CUSTOMER_OTP'
  | 'ORDER_CONFIRMED_DUE_90'
  | 'JOBS_BOOKED_IN_PROGRESS'
  | 'WORK_DONE_REVIEW_WINDOW'
  | 'DISPUTE_UNDER_REVIEW'
  | 'COMPLETED_CLOSED';

export type ItemReviewStatus = 'PENDING' | 'APPROVED' | 'DISPUTED';

export type LegalEscalationStage =
  | 'NONE'
  | 'APP_SMS_REMINDER'
  | 'LAWYERS_NOTICE'
  | 'MEDIATION_LOK_ADALAT'
  | 'KOLKATA_CIVIL_SUIT';

export type StaffRole = 'exec' | 'vendor' | 'admin';

export interface CatalogItem {
  code: string;
  category: CategoryKey;
  sub_category: string;
  title_bn: string;
  title_hi: string;
  title_en: string;
  desc_bn: string;
  desc_hi: string;
  desc_en: string;
  base_price: number;
  price_unit: PriceUnit;
  image_urls: string;
  video_url: string;
  badge_bn: string;
  badge_hi: string;
  badge_en: string;
  inclusions_bn: string[];
  inclusions_hi: string[];
  inclusions_en: string[];
  exclusions_bn: string[];
  exclusions_hi: string[];
  exclusions_en: string[];
  extra_meta_bn: string;
  extra_meta_hi: string;
  extra_meta_en: string;
  is_active: boolean;
  is_catering_builder?: boolean;
}

export type CatalogByCategory = Record<CategoryKey, CatalogItem[]>;

export interface MenuItem {
  id: string;
  course: MenuCourseKey;
  veg_type: 'veg' | 'nonveg';
  name_bn: string;
  name_hi: string;
  name_en: string;
  description_bn: string;
  description_hi: string;
  description_en: string;
  rate_per_plate: number;
  is_active: boolean;
}

export interface CustomMenuSelection {
  dietaryMode: DietaryMode;
  guestCount: number;
  selectedDishIds: string[];
  dishesSnapshot: {
    id: string;
    name_bn: string;
    name_hi: string;
    name_en: string;
    veg_type: 'veg' | 'nonveg';
    course: MenuCourseKey;
    rate_per_plate: number;
  }[];
  perPlateTotal: number;
}

export type OccasionKey =
  | 'বিয়ে'
  | 'জন্মদিন'
  | 'অন্নপ্রাশন'
  | 'বিবাহবার্ষিকী'
  | 'শ্রাদ্ধ'
  | 'গৃহপ্রবেশ'
  | 'ঘরোয়া অনুষ্ঠান';

export interface ShortlistItem {
  code: string;
  category: CategoryKey;
  title_bn: string;
  title_hi: string;
  title_en: string;
  base_price: number;
  price_unit: PriceUnit;
  qty: number;
  note: string;
  departmentId?: string;
  section?: string;
  fishName?: string;
  cookStyle?: string;
  vegType?: 'veg' | 'nonveg';
  isReadyMadePlate?: boolean;
  isDayMeal?: boolean;
  cakeEggless?: boolean;
  cakeMessage?: string;
  cakeWeight?: string;
  customMenu?: CustomMenuSelection;
}

export interface OrderLineItem extends ShortlistItem {
  line_id: string;
  review_status: ItemReviewStatus;
  completion_proof_url?: string;
  completion_proof_at_ist?: string;
  completion_proof_at_iso?: string;
  complaint_reason?: string;
  complaint_proof_url?: string;
  complaint_at_ist?: string;
  complaint_at_iso?: string;
  assigned_vendor_id?: string;
}

export interface PaymentEntry {
  id: string;
  booking_id: string;
  stage: 'PENCIL' | 'VISIT_90' | 'FINAL_BALANCE' | 'REFUND';
  amount: number;
  mode: PaymentMode;
  reference: string;
  status: 'SUCCESS' | 'PENDING_VERIFICATION' | 'REFUNDED' | 'FAILED';
  created_at_ist: string;
  created_at_iso: string;
  note?: string;
}

export interface Booking {
  booking_id: string;
  created_at_ist: string;
  created_at_iso: string;
  customer_name: string;
  phone: string;
  event_type: string;
  event_date: string; // YYYY-MM-DD
  address: string;
  landmark: string;
  pin_code: string;
  kolkata_zone: string;
  guest_count: number;
  makeup_time: string;
  makeup_count: number;
  visit_date: string; // YYYY-MM-DD
  visit_slot: string;
  visit_sla_deadline_iso: string;
  status: WorkflowStatus;
  assigned_exec_id: string;
  assigned_exec_name: string;
  items: OrderLineItem[];
  order_version: number;
  order_otp_confirmed: boolean;
  order_otp_timestamp_ist: string;
  consent_otp_verified: boolean;
  consent_otp_timestamp_ist: string;
  policy_version: string;
  discount_amount: number;
  discount_approval_needed: boolean;
  discount_approved_by_admin: boolean;
  pencil_fee: number;
  pencil_utr_or_ref: string;
  pencil_payment_mode: PaymentMode;
  paid_90_amount: number;
  paid_90_ref: string;
  paid_90_at_ist: string;
  paid_final_amount: number;
  paid_final_ref: string;
  paid_final_at_ist: string;
  refunded_amount: number;
  held_dispute_amount: number;
  work_completed_at_iso: string;
  review_deadline_iso: string;
  legal_escalation: LegalEscalationStage;
  legal_note: string;
  admin_note: string;
}

export type VendorJobStatus =
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'PROOF_UPLOADED'
  | 'APPROVED'
  | 'DISPUTED';

export interface VendorJob {
  job_id: string;
  booking_id: string;
  line_id: string;
  item_code: string;
  item_title_bn: string;
  item_title_hi: string;
  item_title_en: string;
  category: CategoryKey;
  vendor_id: string;
  vendor_name: string;
  event_date: string;
  kolkata_zone: string;
  qty: number;
  specs_note: string;
  payout_amount: number;
  payout_status: 'PENDING' | 'APPROVED' | 'HELD_DISPUTE' | 'RELEASED' | 'DEDUCTED';
  status: VendorJobStatus;
  decline_reason?: string;
  proof_url?: string;
  proof_timestamp_ist?: string;
  proof_timestamp_iso?: string;
  updated_at_ist: string;
}

export type DisputeResolutionType =
  | 'PENDING'
  | 'RELEASE_FULL'
  | 'PARTIAL_REFUND'
  | 'FULL_ITEM_REFUND';

export interface DisputeRecord {
  dispute_id: string;
  booking_id: string;
  line_id: string;
  item_code: string;
  item_title_bn: string;
  item_title_hi: string;
  item_title_en: string;
  customer_name: string;
  customer_phone: string;
  vendor_id: string;
  vendor_proof_url?: string;
  vendor_proof_at_ist?: string;
  customer_reason: string;
  customer_proof_url?: string;
  customer_complaint_at_ist: string;
  dispute_deadline_iso: string;
  item_amount: number;
  held_amount: number;
  resolution: DisputeResolutionType;
  refund_amount: number;
  written_decision: string;
  resolved_by?: string;
  resolved_at_ist?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp_ist: string;
  timestamp_iso: string;
  actor_role: 'customer' | 'exec' | 'vendor' | 'admin' | 'system';
  actor_name: string;
  booking_id?: string;
  action: string;
  details: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  zone: string;
  phone: string;
  specialty?: CategoryKey;
  active: boolean;
}

export interface StaffSession {
  id: string;
  name: string;
  role: StaffRole;
  zone: string;
  specialty?: CategoryKey;
  pin: string;
}

export interface CustomerSession {
  phone: string;
  verifiedAtIST: string;
}

export interface AppSettings {
  Brand_Name_BN: string;
  Brand_Name_HI: string;
  Brand_Name_EN: string;
  Tagline_BN?: string;
  Tagline_HI?: string;
  Tagline_EN?: string;
  Logo_URL?: string;
  WhatsApp_Number: string;
  UPI_ID: string;
  UPI_Payee_Name: string;
  UPI_QR_Image_URL: string;
  Pencil_Fee: number;
  Min_Advance_Days: number;
  Visit_SLA_Hours: number;
  Review_Window_Hours: number;
  Dispute_SLA_Days: number;
  Max_Discount_Percent: number;
  Payment_Mode: PaymentMode;
  Razorpay_Key_ID: string;
  Active_Zones: string;
}

export interface PaymentBreakdown {
  subtotal: number;
  discount: number;
  finalTotal: number;
  pencilFee: number;
  tenPercent: number;
  ninetyPercent: number;
  excessAdvance: number;
  dueAtVisit: number;
  dueAtEnd: number;
}

// ==================================================
// DYNAMIC 6-DEPARTMENT HOTEL-MENU-CARD SCHEMA
// ==================================================
export type DepartmentIconKey =
  | 'utensils'
  | 'building'
  | 'sparkles'
  | 'camera'
  | 'scroll'
  | 'briefcase'
  | 'crown'
  | 'gift'
  | 'music'
  | 'cake';

export interface RateCardDepartment {
  id: string;
  title_bn: string;
  title_hi: string;
  title_en: string;
  subtitle_bn: string;
  subtitle_hi: string;
  subtitle_en: string;
  icon: DepartmentIconKey;
  is_catering?: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface RateCardHeading {
  id: string;
  department_id: string;
  title_bn: string;
  title_hi: string;
  title_en: string;
  subtitle_bn?: string;
  veg_rule?: 'both' | 'veg_only' | 'nonveg_only';
  is_active: boolean;
  sort_order: number;
}

export interface RateCardItem {
  id: string;
  department_id: string;
  heading_id: string;
  code: string;
  title_bn: string;
  title_hi: string;
  title_en: string;
  desc_bn: string;
  desc_hi: string;
  desc_en: string;
  price: number;
  unit: PriceUnit;
  veg_type?: 'veg' | 'nonveg';
  badge_bn?: string;
  badge_hi?: string;
  badge_en?: string;
  image_url?: string;
  video_url?: string;
  inclusions_bn?: string[];
  exclusions_bn?: string[];
  meta_bn?: string;
  is_auto_included?: boolean;
  is_ready_made_plate?: boolean;
  is_day_meal?: boolean;
  is_fish_matrix?: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface FishMatrixData {
  fishes: string[];
  styles: string[];
  rates: Record<string, number[]>;
}

export interface DefaultInclusionItem {
  id: string;
  name_bn: string;
  note_bn?: string;
}

export interface FishSelectionEntry {
  id: string;
  fishName: string;
  cookStyle: string;
  price: number;
}

export interface SelectionOrderItem {
  department: string;
  section: string;
  itemId: string;
  name: string;
  unit: PriceUnit | 'জন';
  unitPrice: number;
  qty: number;
  lineTotal?: number;
  note: string;
  fishName?: string;
  cookStyle?: string;
  vegType?: 'veg' | 'nonveg';
  cakeEggless?: boolean;
  cakeMessage?: string;
}

export interface SelectionOrderPayload {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  executiveName: string;
  eventDate: string;
  mode: 'ESTIMATE' | 'ORDER_COPY';
  guestCount: number;
  discountAmount: number;
  pencilFee: number;
  utr: string;
  occasion?: OccasionKey | string;
  selectedArea?: string;
  nearestLocation?: string;
  guestOverride?: boolean;
  overrideReason?: string;
  overriddenBy?: string;
  perPlateTotal?: number;
  foodTotal?: number;
  otherDeptsTotal?: number;
  grandTotal?: number;
  pay?: {
    pencilFee: number;
    dueAtVisit: number;
    finalTotal: number;
  };
  items: SelectionOrderItem[];
}

export interface SelectionOrderResponse {
  ok: boolean;
  bookingId?: string;
  savedAtIST?: string;
  perPlateTotal?: number;
  foodTotal?: number;
  otherDeptsTotal?: number;
  grandTotal?: number;
  paymentSplit?: PaymentBreakdown;
  driveFileUrl?: string;
  error?: string;
  isLocal?: boolean;
}

export interface SavedSelectionOrder extends SelectionOrderPayload {
  bookingId: string;
  savedAtIST: string;
  perPlateTotal: number;
  foodTotal: number;
  otherDeptsTotal: number;
  grandTotal: number;
  paymentSplit: PaymentBreakdown;
  driveFileUrl: string;
}

export interface DynamicCatalogState {
  departments: RateCardDepartment[];
  headings: RateCardHeading[];
  items: RateCardItem[];
  fishMatrix?: FishMatrixData;
  defaultInclusions?: DefaultInclusionItem[];
  lastSavedIST: string;
}
