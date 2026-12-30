import type { AppSettings, CategoryKey, Language, MenuCourseKey, WorkflowStatus, LegalEscalationStage } from '../types';

export function pickText(
  lang: Language,
  bn?: string,
  hi?: string,
  en?: string
): string {
  if (lang === 'hi') return hi || bn || en || '';
  if (lang === 'en') return en || bn || hi || '';
  return bn || en || hi || '';
}

export const BRAND_NAMES: Record<Language, string> = {
  bn: 'শুভক্ষণ',
  hi: 'शुभक्षण',
  en: 'Shubhokkhon',
};

export const BRAND_TAGLINES: Record<Language, string> = {
  bn: 'প্রতিটি মুহূর্তে "শুভক্ষণ" আপনার পাশে ...',
  hi: 'हर पल "शुभक्षण" आपके साथ ...',
  en: '"Shubhokkhon" by your side in every moment ...',
};

const LEGACY_TAGLINE_MARKERS = ['আপনার প্রতিটি ক্ষণ', 'आपका हर पल', 'Your Every Moment'];

function isLegacyTagline(val?: string): boolean {
  if (!val) return false;
  return LEGACY_TAGLINE_MARKERS.some((marker) => val.includes(marker));
}

export const BRAND_MONOGRAMS: Record<Language, string> = {
  bn: 'শু',
  hi: 'श',
  en: 'S',
};

export function getBrandTagline(
  lang: Language,
  settings?: Partial<AppSettings>
): string {
  const override =
    lang === 'hi'
      ? settings?.Tagline_HI
      : lang === 'en'
      ? settings?.Tagline_EN
      : settings?.Tagline_BN;
  const trimmed = override?.trim();
  if (!trimmed || isLegacyTagline(trimmed)) {
    return BRAND_TAGLINES[lang];
  }
  return trimmed;
}

export const UNIT_LABELS: Record<
  import('../types').PriceUnit,
  Record<Language, string>
> = {
  per_plate: { bn: 'প্লেট', hi: 'प्लेट', en: 'plate' },
  flat: { bn: 'প্যাকেজ', hi: 'पैकेज', en: 'package' },
  per_person: { bn: 'জন', hi: 'व्यक्ति', en: 'person' },
  per_session: { bn: 'সেশন', hi: 'सेशन', en: 'session' },
  per_day: { bn: 'দিন', hi: 'दिन', en: 'day' },
  per_hour: { bn: 'ঘণ্টা', hi: 'घंटा', en: 'hour' },
  per_piece: { bn: 'পিচ', hi: 'पीस', en: 'piece' },
  per_set: { bn: 'সেট', hi: 'सेट', en: 'set' },
  per_sqft: { bn: 'বর্গফুট', hi: 'वर्ग फुट', en: 'sq.ft' },
};

export function formatUnitLabel(
  unit: import('../types').PriceUnit,
  lang: Language
): string {
  const lbl = UNIT_LABELS[unit]?.[lang] || unit;
  return lang === 'en' ? `/${lbl}` : `/ ${lbl}`;
}

export const CATEGORY_TITLES: Record<CategoryKey, Record<Language, string>> = {
  Food_Dining: {
    bn: 'খাওয়াদাওয়া',
    hi: 'खान-पान',
    en: 'Food & Dining',
  },
  Venue_Decor: {
    bn: 'ডেকোরেশন ও ব্যবস্থাপনা',
    hi: 'डेकोरेशन और व्यवस्था',
    en: 'Decor & Management',
  },
  Rituals: {
    bn: 'আচার-অনুষ্ঠান',
    hi: 'रीति-रिवाज',
    en: 'Rituals & Traditions',
  },
  Beauty_Memory: {
    bn: 'সাজগোজ ও স্মৃতি',
    hi: 'साज-सज्जा और यादें',
    en: 'Beauty & Memories',
  },
  Others: {
    bn: 'অন্যান্য',
    hi: 'अन्य सेवाएँ',
    en: 'Other Services',
  },
  Packages: {
    bn: 'বাজেট প্যাকেজ',
    hi: 'बजट पैकेज',
    en: 'Budget Packages',
  },
};

export const CATEGORY_SUBTITLES: Record<CategoryKey, Record<Language, string>> = {
  Food_Dining: {
    bn: 'মেনু নির্ধারণ, নিরামিষ/আমিষ।',
    hi: 'मेनू, शाकाहारी/मांसाहारी',
    en: 'Menu, Veg/Non-Veg',
  },
  Venue_Decor: {
    bn: 'প্যান্ডেল, মঞ্চ, ছাদনাতলা, গেট, আলো, সাউন্ড, ডিজে, সানাই ও জেনারেটর — আপনার প্যান্ডেল বা স্থানে সম্পূর্ণ সেটআপ (হল ভাড়া নয়)',
    hi: 'पंडाल, मंच, मंडप, गेट, लाइट, साउंड, डीजे, शहनाई और जनरेटर — आपके पंडाल या स्थान पर संपूर्ण सेटअप (हॉल किराया नहीं)',
    en: 'Pandal, stage, mandap, gate, lights, sound, DJ, shehnai & generator — complete setup at your pandal or venue (no hall rental)',
  },
  Rituals: {
    bn: 'পুরোহিত, তত্ত্ব সাজানো, সামগ্রী ও সানাই',
    hi: 'पुरोहित, तत्व सज्जा, सामग्री और शहनाई',
    en: 'Priest, Essentials, Tatta & Shehnai',
  },
  Beauty_Memory: {
    bn: 'মেকআপ, মেহেন্দি, ফটো ও সিনেম্যাটিক ভিডিও',
    hi: 'मेकअप, मेहँदी, फोटो और वीडियो',
    en: 'Makeup, Mehendi, Photo & Video',
  },
  Others: {
    bn: 'নিমন্ত্রণ কার্ড, গাড়ি ও আপ্যায়ন কর্মী',
    hi: 'निमंत्रण कार्ड, कार और स्टाफ',
    en: 'Invitations, Cars & Hospitality',
  },
  Packages: {
    bn: 'সাবেকি, মিডিয়াম ও গ্র্যান্ড কম্বো',
    hi: 'साधारण, मध्यम और भव्य कॉम्बो',
    en: 'Ready-made Value Combos',
  },
};

export const MENU_COURSE_LABELS: Record<MenuCourseKey, Record<Language, string>> = {
  starters: {
    bn: '১. স্বাগত পানীয় ও স্টার্টার',
    hi: '1. वेलकम ड्रिंक्स और स्टार्टर',
    en: '1. Welcome Drinks & Starters',
  },
  salads: {
    bn: '২. স্যালাড ও স্যুপ / সাইড',
    hi: '2. सलाद और सूप / साइड',
    en: '2. Salads, Soups & Sides',
  },
  rice_breads: {
    bn: '৩. মূল পর্ব: ভাত, পোলাও ও রুটি',
    hi: '3. मुख्य: चावल, पुलाव और रोटी',
    en: '3. Rice, Pulao & Breads',
  },
  dal_veg: {
    bn: '৪. ডাল ও নিরামিষ পদ',
    hi: '4. दाल और शाकाहारी व्यंजन',
    en: '4. Dal & Veg Curries',
  },
  fish_meat: {
    bn: '৫. মাছ, চিংড়ি ও মাংস',
    hi: '5. मछली, झींगा और मांस',
    en: '5. Fish, Prawn, Chicken & Mutton',
  },
  chutney_papad: {
    bn: '৬. চাটনি ও পাপড়',
    hi: '6. चटनी और पापड़',
    en: '6. Chutney & Papad',
  },
  desserts: {
    bn: '৭. মিষ্টি ও শেষপাত',
    hi: '7. मिठाइयाँ और डेज़र्ट',
    en: '7. Desserts & Mishti',
  },
  paan_refreshers: {
    bn: '৮. পান ও মুখশুদ্ধি',
    hi: '8. पान और मुखशुद्धि',
    en: '8. Paan & Refreshers',
  },
  live_counters: {
    bn: '৯. লাইভ কাউন্টার',
    hi: '9. लाइव काउंटर',
    en: '9. Live Counters',
  },
};

export const STATUS_LABELS: Record<WorkflowStatus, Record<Language, string>> = {
  PENCIL_BOOKED: {
    bn: 'পেন্সিল বুকড',
    hi: 'पेंसिल बुक किया गया',
    en: 'Pencil Booked',
  },
  VISIT_SCHEDULED: {
    bn: 'হোম ভিজিট নির্ধারিত',
    hi: 'होम विज़िट तय',
    en: 'Visit Scheduled',
  },
  PENDING_CUSTOMER_OTP: {
    bn: 'আপনার OTP অনুমোদন বাকি',
    hi: 'आपकी OTP पुष्टि बाकी',
    en: 'Awaiting Customer OTP',
  },
  ORDER_CONFIRMED_DUE_90: {
    bn: 'ভিজিট-পরবর্তী অনলাইন পেমেন্ট বাকি',
    hi: 'विज़िट के बाद ऑनलाइन भुगतान बाकी',
    en: 'Post-Visit Payment Due',
  },
  JOBS_BOOKED_IN_PROGRESS: {
    bn: 'কাজ বুক ও চলছে',
    hi: 'काम बुक और प्रगति पर',
    en: 'Jobs Booked & In Progress',
  },
  WORK_DONE_REVIEW_WINDOW: {
    bn: 'কাজ যাচাই ও বাকি পেমেন্ট',
    hi: 'काम जाँच और शेष भुगतान',
    en: 'Review & Final Payment',
  },
  DISPUTE_UNDER_REVIEW: {
    bn: 'অভিযোগ পর্যালোচনা চলছে',
    hi: 'शिकायत समीक्षाधीन',
    en: 'Dispute Under Review',
  },
  COMPLETED_CLOSED: {
    bn: 'সম্পন্ন ও চূড়ান্ত রসিদ',
    hi: 'पूर्ण और अंतिम रसीद',
    en: 'Completed & Closed',
  },
};

export const ESCALATION_LABELS: Record<LegalEscalationStage, Record<Language, string>> = {
  NONE: { bn: 'কোনো বকেয়া ব্যবস্থা নেই', hi: 'कोई कार्यवाही नहीं', en: 'No Escalation' },
  APP_SMS_REMINDER: { bn: 'অ্যাপ / SMS রিমাইন্ডার', hi: 'ऐप / SMS रिमाइंडर', en: 'App/SMS Reminder' },
  LAWYERS_NOTICE: { bn: 'আইনজীবীর নোটিশ', hi: 'वकील का नोटिस', en: "Lawyer's Notice" },
  MEDIATION_LOK_ADALAT: { bn: 'মধ্যস্থতা / লোক আদালত', hi: 'मध्यस्थता / लोक अदालत', en: 'Mediation / Lok Adalat' },
  KOLKATA_CIVIL_SUIT: { bn: 'কলকাতা দেওয়ানি মামলা', hi: 'कोलकाता सिविल रिकवरी सूट', en: 'Kolkata Civil Recovery Suit' },
};

export const EVENT_TYPES_I18N: Record<Language, string[]> = {
  bn: ['বিয়ে', 'বৌভাত', 'গায়ে হলুদ', 'অন্নপ্রাশন', 'জন্মদিন', 'গৃহপ্রবেশ', 'অন্যান্য'],
  hi: ['शादी', 'रिसेप्शन', 'हल्दी', 'अन्नप्राशन', 'जन्मदिन', 'गृह प्रवेश', 'अन्य'],
  en: ['Wedding', 'Reception', 'Gaye Holud', 'Annaprashan', 'Birthday', 'Grihapravesh', 'Other'],
};

export const VISIT_SLOTS_I18N: Record<Language, string[]> = {
  bn: ['সকাল ১০টা–১টা', 'দুপুর ২টা–৫টা', 'সন্ধ্যা ৬টা–৮টা'],
  hi: ['सुबह 10–1 बजे', 'दोपहर 2–5 बजे', 'शाम 6–8 बजे'],
  en: ['10 AM – 1 PM', '2 PM – 5 PM', '6 PM – 8 PM'],
};

export const MAKEUP_TIMES_I18N: Record<Language, string[]> = {
  bn: ['সকাল', 'দুপুর', 'বিকেল', 'সন্ধ্যা'],
  hi: ['सुबह', 'दोपहर', 'शाम', 'रात्रि'],
  en: ['Morning', 'Afternoon', 'Evening', 'Night'],
};

export interface Translations {
  tagline: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  talkDirect: string;
  home: string;
  myBookings: string;
  shortlist: string;
  buildMenuCTA: string;
  buildMenuSub: string;
  back: string;
  viewDetails: string;
  addToList: string;
  addedToList: string;
  remove: string;
  allItems: string;
  onlyNonVeg: string;
  vegLabel: string;
  nonVegLabel: string;
  dishesSelected: string;
  perPlateTotal: string;
  guestCountLabel: string;
  estimatedCatering: string;
  menuVisitNote: string;
  addMenuToShortlist: string;
  updateMenuInShortlist: string;
  trustBanner1: string;
  trustBanner2: string;
  trustBanner3: string;
  zeroCashWarning: string;
  policyHighlightTitle: string;
  policyHighlightBody: string;
  fairTermsHeading: string;
  fairTermsBullets: string[];
  proceedToBooking: string;
  emptyShortlistTitle: string;
  emptyShortlistSub: string;
  exploreGallery: string;
  staffPortal: string;
  printReceipt: string;
  sendWhatsApp: string;
  singleBannerNote: string;
  pencilFeeLabel: string;
  tenPercentLabel: string;
  ninetyPercentLabel: string;
  dueAtVisitLabel: string;
  dueAtEndLabel: string;
  subtotalLabel: string;
  discountLabel: string;
  finalTotalLabel: string;
  excessAdjustedNote: string;
  confirmOrderOTP: string;
  payNowOnline: string;
  itemOk: string;
  itemComplaint: string;
}

export const UI_TEXT: Record<Language, Translations> = {
  bn: {
    tagline: 'প্রতিটি মুহূর্তে "শুভক্ষণ" আপনার পাশে ...',
    welcomeTitle: 'বাড়ি বসে পছন্দ করুন পুরো বিয়েবাড়ির সব আয়োজন—সব কিছু শুভক্ষণ-এর নিজস্ব তত্ত্বাবধানে।',
    welcomeSubtitle: 'খাবার, প্যান্ডেল, সাজ, পুরোহিত, মেকআপ, ছবি ও গাড়ি—একটিই বিশ্বস্ত ঠিকানা।',
    talkDirect: 'সরাসরি কথা',
    home: 'হোম',
    myBookings: 'আমার বুকিং',
    shortlist: 'পছন্দের তালিকা',
    buildMenuCTA: 'মেনু কার্ড তৈরি করুন',
    buildMenuSub: 'নিরামিষ / আমিষ হোটেল-স্টাইল প্লেট ক্যালকুলেটর',
    back: 'ফিরে যান',
    viewDetails: 'বিস্তারিত',
    addToList: 'তালিকায় রাখুন',
    addedToList: 'রাখা হয়েছে',
    remove: 'বাদ দিন',
    allItems: 'সব আইটেম',
    onlyNonVeg: 'শুধু আমিষ',
    vegLabel: 'নিরামিষ',
    nonVegLabel: 'আমিষ',
    dishesSelected: 'নির্বাচিত পদ',
    perPlateTotal: 'প্রতি প্লেট মোট',
    guestCountLabel: 'অতিথি সংখ্যা',
    estimatedCatering: 'মোট আনুমানিক ক্যাটারিং',
    menuVisitNote: 'হোম ভিজিটে এক্সিকিউটিভ আপনার সাথে বসে আইটেম অদলবদল করে চূড়ান্ত প্রতি-প্লেট দাম ঠিক করবেন।',
    addMenuToShortlist: 'মেনু পছন্দের তালিকায় যোগ করুন',
    updateMenuInShortlist: 'মেনু আপডেট করুন',
    trustBanner1: 'শুভক্ষণ-এর একক দায়িত্ব ও নিজস্ব তত্ত্বাবধান',
    trustBanner2: '৪৮ ঘণ্টার মধ্যে কলকাতা জুড়ে হোম ভিজিট',
    trustBanner3: 'ন্যায্য হিসাব ও OTP-নিশ্চিত অর্ডার সুরক্ষা',
    zeroCashWarning: 'এক্সিকিউটিভ কোনো নগদ টাকা গ্রহণ করেন না — সব পেমেন্ট শুধু অ্যাপের মাধ্যমে নিরাপদে করুন।',
    policyHighlightTitle: 'সহজ ও ন্যায্য বুকিং নিয়ম',
    policyHighlightBody: 'অনুষ্ঠানের অন্তত ১০ দিন আগে ফ্ল্যাট ₹৫০১ বুকিং করতে হয়। ৪৮ ঘণ্টার মধ্যে আমাদের এক্সিকিউটিভ আপনার বাড়ি গিয়ে সব চূড়ান্ত করবেন।',
    fairTermsHeading: 'ন্যায্য ও স্বচ্ছ শর্তাবলী (বুকিং সুরক্ষা)',
    fairTermsBullets: [
      'আপনার মোট বিল যতই হোক, এখন কেবলমাত্র ফ্ল্যাট ₹৫০১ বুকিং নেওয়া হয় এবং এটি চূড়ান্ত বিল থেকে পুরোপুরি বাদ দেওয়া হয়।',
      'হোম ভিজিটে চূড়ান্ত অর্ডার নিশ্চিত করার আগে বাতিল করলে ₹৫০১ সম্পূর্ণ ফেরতযোগ্য (প্রযোজ্য নীতি অনুযায়ী)।',
      'সরকারি নিষেধাজ্ঞা বা পরিবারে আকস্মিক শোকের কারণে কোনো জরিমানা ছাড়াই তারিখ বদল করা যাবে।',
      'বুকিং কনফার্মের পর গ্রাহক বাতিল করলে শুধু প্রকৃত খরচ বাদ দিয়ে বাকি টাকা ফেরত দেওয়া হবে (কখনোই ১০০% বাজেয়াপ্ত হবে না)।',
      'গ্রাহকের কনজিউমার কমিশন (Consumer Commission) সংক্রান্ত সমস্ত আইনি অধিকার অক্ষুণ্ণ থাকবে।',
      'সৎ ও প্রমাণভিত্তিক অভিযোগ কখনোই মানহানি (Defamation) হিসেবে গণ্য করা হবে না।',
    ],
    proceedToBooking: 'পরের ধাপ: ফ্ল্যাট ₹৫০১ বুকিং ও OTP সম্মতি →',
    emptyShortlistTitle: 'আপনার পছন্দের তালিকা এখন ফাঁকা',
    emptyShortlistSub: 'সাজগোজ, ক্যাটারিং মেনু, পুরোহিত, মেকআপ বা প্যাকেজ থেকে পছন্দ করে তালিকায় রাখুন।',
    exploreGallery: 'গ্যালারি ঘুরে দেখুন',
    staffPortal: 'স্টাফ পোর্টাল',
    printReceipt: 'রসিদ প্রিন্ট / PDF সেভ করুন',
    sendWhatsApp: 'WhatsApp-এ স্লিপ পাঠান',
    singleBannerNote: 'সব সার্ভিস শুধুমাত্র শুভক্ষণ-এর নিজস্ব চুক্তি ও তত্ত্বাবধানে সরবরাহ করা হয়।',
    pencilFeeLabel: 'ফ্ল্যাট বুকিং ফি',
    tenPercentLabel: 'হোম ভিজিট বুকিং (ফ্ল্যাট)',
    ninetyPercentLabel: 'ভিজিট-পরবর্তী আনুমানিক বাকি',
    dueAtVisitLabel: 'বাকি আনুমানিক মূল্য (হোম ভিজিটে)',
    dueAtEndLabel: 'কাজ শেষে দিতে হবে (অ্যাপে)',
    subtotalLabel: 'মোট মূল্য (Subtotal)',
    discountLabel: 'ছাড় (Discount)',
    finalTotalLabel: 'চূড়ান্ত বিল (Final Total)',
    excessAdjustedNote: 'ফ্ল্যাট ₹৫০১ বুকিং ফি চূড়ান্ত বিল থেকে বাদ দেওয়া হয়েছে।',
    confirmOrderOTP: 'OTP দিয়ে অর্ডার নিশ্চিত করুন',
    payNowOnline: 'অ্যাপে নিরাপদে পেমেন্ট করুন',
    itemOk: '✓ ঠিক আছে',
    itemComplaint: '⚠ অভিযোগ আছে',
  },
  hi: {
    tagline: 'हर पल "शुभक्षण" आपके साथ ...',
    welcomeTitle: 'घर बैठे चुनें पूरी शादी का सारा इंतज़ाम—सब कुछ शुभक्षण की अपनी निगरानी में।',
    welcomeSubtitle: 'खाना, पंडाल, सजावट, पुरोहित, मेकअप, फोटो और कार—एक ही भरोसेमंद नाम।',
    talkDirect: 'सीधी बात',
    home: 'होम',
    myBookings: 'मेरी बुकिंग',
    shortlist: 'पसंद सूची',
    buildMenuCTA: 'मेनू कार्ड बनाएँ',
    buildMenuSub: 'शाकाहारी / मांसाहारी लाइव प्लेट कैलकुलेटर',
    back: 'वापस जाएँ',
    viewDetails: 'विवरण',
    addToList: 'सूची में जोड़ें',
    addedToList: 'जुड़ गया',
    remove: 'हटाएँ',
    allItems: 'सभी आइटम',
    onlyNonVeg: 'केवल मांसाहारी',
    vegLabel: 'शाकाहारी',
    nonVegLabel: 'मांसाहारी',
    dishesSelected: 'चुने गए व्यंजन',
    perPlateTotal: 'प्रति प्लेट कुल',
    guestCountLabel: 'मेहमान संख्या',
    estimatedCatering: 'अनुमानित कैटरिंग कुल',
    menuVisitNote: 'होम विज़िट में एग्जीक्यूटिव आपके साथ बैठकर आइटम बदलकर अंतिम प्रति-प्लेट दर तय करेंगे।',
    addMenuToShortlist: 'मेनू पसंद सूची में जोड़ें',
    updateMenuInShortlist: 'मेनू अपडेट करें',
    trustBanner1: 'शुभक्षण की एकल ज़िम्मेदारी और निगरानी',
    trustBanner2: '48 घंटे के अंदर कोलकाता में होम विज़िट',
    trustBanner3: 'पारदर्शी हिसाब और OTP-सुरक्षित ऑर्डर',
    zeroCashWarning: 'एग्जीक्यूटिव कोई नकद राशि स्वीकार नहीं करते — सभी भुगतान केवल ऐप में सुरक्षित रूप से करें।',
    policyHighlightTitle: 'आसान और न्यायसंगत बुकिंग नियम',
    policyHighlightBody: 'कार्यक्रम से कम से कम 10 दिन पहले फ्लैट ₹501 बुकिंग अनिवार्य है। 48 घंटे के भीतर हमारे एग्जीक्यूटिव आपके घर आएँगे।',
    fairTermsHeading: 'न्यायसंगत व पारदर्शी शर्तें (बुकिंग सुरक्षा)',
    fairTermsBullets: [
      'आपका कुल बिल चाहे जितना भी हो, अभी केवल फ्लैट ₹501 बुकिंग ली जाती है और यह अंतिम बिल से घटाई जाती है।',
      'यदि शुभक्षण सेवा देने में असमर्थ रहता है तो 100% राशि वापस की जाएगी।',
      'सरकारी प्रतिबंध या पारिवारिक शोक की स्थिति में बिना शुल्क तारीख बदली जा सकेगी।',
      'बुकिंग कन्फर्म होने के बाद रद्द करने पर केवल वास्तविक लागत काटकर शेष राशि लौटाई जाएगी (कभी 100% ज़ब्त नहीं)।',
      'उपभोक्ता आयोग (Consumer Commission) के सभी कानूनी अधिकार सुरक्षित रहेंगे।',
      'ईमानदार शिकायतों को कभी मानहानि नहीं माना जाएगा।',
    ],
    proceedToBooking: 'अगला चरण: फ्लैट ₹501 बुकिंग व OTP सहमति →',
    emptyShortlistTitle: 'आपकी पसंद सूची अभी खाली है',
    emptyShortlistSub: 'सजावट, कैटरिंग मेनू, पुरोहित, मेकअप या पैकेज में से चुनकर जोड़ें।',
    exploreGallery: 'गैलरी देखें',
    staffPortal: 'स्टाफ पोर्टल',
    printReceipt: 'रसीद प्रिंट / PDF सेव करें',
    sendWhatsApp: 'WhatsApp पर स्लिप भेजें',
    singleBannerNote: 'सभी सेवाएँ केवल शुभक्षण के अपने अनुबंध और निगरानी में दी जाती हैं।',
    pencilFeeLabel: 'फ्लैट बुकिंग शुल्क',
    tenPercentLabel: 'होम विज़िट बुकिंग (फ्लैट)',
    ninetyPercentLabel: 'विज़िट के बाद अनुमानित शेष',
    dueAtVisitLabel: 'शेष अनुमानित राशि (होम विज़िट पर)',
    dueAtEndLabel: 'काम पूरा होने पर देय (ऐप में)',
    subtotalLabel: 'कुल मूल्य (Subtotal)',
    discountLabel: 'छूट (Discount)',
    finalTotalLabel: 'अंतिम बिल (Final Total)',
    excessAdjustedNote: 'फ्लैट ₹501 बुकिंग शुल्क अंतिम बिल से घटाया गया है।',
    confirmOrderOTP: 'OTP से ऑर्डर पक्का करें',
    payNowOnline: 'ऐप में सुरक्षित भुगतान करें',
    itemOk: '✓ ठीक है',
    itemComplaint: '⚠ शिकायत है',
  },
  en: {
    tagline: '"Shubhokkhon" by your side in every moment ...',
    welcomeTitle: 'Plan every wedding service from home — all delivered under Shubhokkhon supervision.',
    welcomeSubtitle: 'Catering, pandel, decor, priest, makeup, photo & cars — one trusted contract.',
    talkDirect: 'Talk Now',
    home: 'Home',
    myBookings: 'My Bookings',
    shortlist: 'Shortlist',
    buildMenuCTA: 'Build Menu Card',
    buildMenuSub: 'Veg / Non-Veg hotel-style live plate calculator',
    back: 'Back',
    viewDetails: 'Details',
    addToList: 'Add to List',
    addedToList: 'Added',
    remove: 'Remove',
    allItems: 'All Items',
    onlyNonVeg: 'Only Non-Veg',
    vegLabel: 'Veg',
    nonVegLabel: 'Non-Veg',
    dishesSelected: 'Dishes Selected',
    perPlateTotal: 'Per Plate Total',
    guestCountLabel: 'Guest Count',
    estimatedCatering: 'Est. Catering Total',
    menuVisitNote: 'During the home visit, our executive will finalize dishes and exact per-plate pricing with you.',
    addMenuToShortlist: 'Add Menu to Shortlist',
    updateMenuInShortlist: 'Update Menu',
    trustBanner1: 'Single Shubhokkhon contract & supervision',
    trustBanner2: 'Kolkata-wide home visit within 48 hours',
    trustBanner3: 'Fair terms & OTP-locked order protection',
    zeroCashWarning: 'Executives do NOT accept cash — pay securely inside the app only.',
    policyHighlightTitle: 'Simple & Fair Booking Rules',
    policyHighlightBody: 'Flat ₹501 booking must be made at least 10 days before the event. Our executive visits your home within 48 hours.',
    fairTermsHeading: 'Fair & Balanced Terms (Customer Protection)',
    fairTermsBullets: [
      'No matter your total estimate, only a flat ₹501 booking fee is charged now and fully adjusted against your final bill.',
      '100% full refund if Shubhokkhon fails to deliver promised services.',
      'Penalty-free date rescheduling for government restrictions or family bereavement.',
      'After order confirmation, cancellation deducts only actual incurred costs and refunds the remainder (never 100% forfeiture).',
      'Your Consumer Commission rights are fully preserved (no waiver or forced pre-dispute arbitration).',
      'Honest, evidence-based complaints are never treated as defamation.',
    ],
    proceedToBooking: 'Next: Flat ₹501 Booking & OTP Consent →',
    emptyShortlistTitle: 'Your shortlist is empty',
    emptyShortlistSub: 'Explore decor, catering menu, rituals, makeup, or budget packages to add your favorites.',
    exploreGallery: 'Explore Gallery',
    staffPortal: 'Staff Portal',
    printReceipt: 'Print Receipt / Save PDF',
    sendWhatsApp: 'Send Slip on WhatsApp',
    singleBannerNote: 'All services are delivered strictly under the Shubhokkhon banner.',
    pencilFeeLabel: 'Flat Booking Fee',
    tenPercentLabel: 'Home-Visit Booking (Flat)',
    ninetyPercentLabel: 'Est. Remaining (Post-Visit)',
    dueAtVisitLabel: 'Est. Remaining (At Home Visit)',
    dueAtEndLabel: 'Due After Completion (In-App)',
    subtotalLabel: 'Subtotal',
    discountLabel: 'Discount',
    finalTotalLabel: 'Final Total',
    excessAdjustedNote: 'Flat ₹501 booking fee is deducted from your final total.',
    confirmOrderOTP: 'Confirm Order with OTP',
    payNowOnline: 'Pay Securely In-App',
    itemOk: '✓ Looks Good',
    itemComplaint: '⚠ Report Issue',
  },
};
