import type {
  DefaultInclusionItem,
  DynamicCatalogState,
  FishMatrixData,
  MenuCourseKey,
  MenuItem,
  RateCardDepartment,
  RateCardHeading,
  RateCardItem,
} from '../types';
import { getNowISTTimestamp } from '../utils/dateIST';

export const DEMO_DEPARTMENTS: RateCardDepartment[] = [
  {
    id: 'food',
    title_bn: 'খাওয়াদাওয়া',
    title_hi: 'खान-पान',
    title_en: 'Food & Dining',
    subtitle_bn: 'মেনু নির্ধারণ, নিরামিষ/আমিষ।',
    subtitle_hi: 'मेनू, शाकाहारी/मांसाहारी',
    subtitle_en: 'Menu, Veg/Non-Veg',
    icon: 'utensils',
    is_catering: true,
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'decor',
    title_bn: 'ডেকোরেশন',
    title_hi: 'डेकोरेशन',
    title_en: 'Decoration',
    subtitle_bn: 'প্যান্ডেল, মঞ্চ, আলো ও সজ্জা',
    subtitle_hi: 'पंडाल, मंच, लाइट व सजावट',
    subtitle_en: 'Pandal, stage, lights & decor',
    icon: 'building',
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'makeup',
    title_bn: 'মেকআপ',
    title_hi: 'मेकअप',
    title_en: 'Makeup',
    subtitle_bn: 'কনে, বর ও অতিথি মেকআপ',
    subtitle_hi: 'दुल्हन, दूल्हा व परिवार मेकअप',
    subtitle_en: 'Bridal, groom & guest makeup',
    icon: 'sparkles',
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'photo',
    title_bn: 'ফটো ও ভিডিও',
    title_hi: 'फोटो और वीडियो',
    title_en: 'Photo & Video',
    subtitle_bn: 'সিনেমাটিক ও ট্র্যাডিশনাল',
    subtitle_hi: 'सिनेमैटिक व पारंपरिक',
    subtitle_en: 'Cinematic & traditional',
    icon: 'camera',
    is_active: true,
    sort_order: 4,
  },
  {
    id: 'rituals',
    title_bn: 'আচার-অনুষ্ঠান',
    title_hi: 'रीति-रिवाज',
    title_en: 'Rituals',
    subtitle_bn: 'পুরোহিত ও দশকর্মা সামগ্রী',
    subtitle_hi: 'पुरोहित व पूजा सामग्री',
    subtitle_en: 'Priest & ritual essentials',
    icon: 'scroll',
    is_active: true,
    sort_order: 5,
  },
  {
    id: 'cake_balloon',
    title_bn: 'কেক ও বেলুন',
    title_hi: 'केक और बैलून',
    title_en: 'Cake & Balloon',
    subtitle_bn: 'কেক, বেলুন, গাড়ি ও অন্যান্য',
    subtitle_hi: 'केक, बैलून, गाड़ी व अन्य',
    subtitle_en: 'Cakes, balloons, cars & more',
    icon: 'cake',
    is_active: true,
    sort_order: 6,
  },
  {
    id: 'others',
    title_bn: 'গাড়ি, কার্ড ও অন্যান্য',
    title_hi: 'गाड़ी, कार्ड व अन्य',
    title_en: 'Cars, Cards & Others',
    subtitle_bn: 'কার্ড, গাড়ি, আপ্যায়ন কর্মী ও প্যাকেজ',
    subtitle_hi: 'कार्ड, गाड़ी, स्टाफ व पैकेज',
    subtitle_en: 'Invites, cars, staff & packages',
    icon: 'crown',
    is_active: true,
    sort_order: 7,
  },
];

export const DEFAULT_INCLUSIONS: DefaultInclusionItem[] = [
  { id: 'DF-01', name_bn: 'জল (৫০০ ml)', note_bn: 'বিনামূল্যে অন্তর্ভুক্ত' },
  { id: 'DF-02', name_bn: 'স্যালাড', note_bn: 'বিনামূল্যে অন্তর্ভুক্ত' },
  { id: 'DF-03', name_bn: 'রায়তা', note_bn: 'বিনামূল্যে অন্তর্ভুক্ত' },
  { id: 'DF-04', name_bn: 'আচার', note_bn: 'বিনামূল্যে অন্তর্ভুক্ত' },
  { id: 'DF-05', name_bn: 'কাসুন্দি', note_bn: 'বিনামূল্যে অন্তর্ভুক্ত' },
  { id: 'DF-06', name_bn: 'নুন', note_bn: 'বিনামূল্যে অন্তর্ভুক্ত' },
  { id: 'DF-07', name_bn: 'লেবু', note_bn: 'বিনামূল্যে অন্তর্ভুক্ত' },
];

export const DEFAULT_FISH_MATRIX: FishMatrixData = {
  fishes: ['রুই', 'কাতলা', 'ভেটকি', 'পাবদা', 'পার্সে', 'তোপসে', 'চিংড়ি', 'ইলিশ', 'বাসা মাছ'],
  styles: ['ভাপা', 'সর্ষে পোস্ত', 'কালিয়া', 'ব্যাটার ফ্রাই', 'কবিরাজি', 'মালাইকারি', 'পাতুরি', 'দই', 'কাটলেট'],
  rates: {
    'রুই': [80, 75, 85, 80, 95, 110, 95, 85, 75],
    'কাতলা': [95, 90, 105, 95, 110, 125, 110, 105, 90],
    'ভেটকি': [130, 125, 135, 120, 145, 155, 150, 130, 125],
    'পাবদা': [110, 115, 105, 100, 120, 135, 120, 110, 100],
    'পার্সে': [100, 105, 95, 95, 115, 125, 110, 100, 95],
    'তোপসে': [120, 115, 110, 125, 140, 145, 130, 115, 120],
    'চিংড়ি': [150, 145, 150, 140, 165, 190, 170, 155, 140],
    'ইলিশ': [210, 200, 190, 175, 220, 230, 220, 205, 180],
    'বাসা মাছ': [90, 85, 90, 95, 110, 115, 105, 90, 90],
  },
};

export const DEMO_HEADINGS: RateCardHeading[] = [
  // ---- FOOD (3 Small-Batch Day Meal Headings + Ready-Made Plates + 19 custom sections totaling 163 custom items) ----
  { id: 'food-day_breakfast', department_id: 'food', title_bn: 'সকালের জলখাবার (২৫–৫০ জন)', title_hi: 'सुबह का नाश्ता (25–50 मेहमान)', title_en: 'Morning Breakfast (25–50 Guests)', subtitle_bn: '২৫–৫০ জনের ঘরোয়া ব্যাচ • নিরামিষ', veg_rule: 'veg_only', is_active: true, sort_order: -3 },
  { id: 'food-day_veg_lunch', department_id: 'food', title_bn: 'দুপুরের নিরামিষ খাবার (২৫–৫০ জন)', title_hi: 'दोपहर का शाकाहारी भोजन (25–50 मेहमान)', title_en: 'Daytime Pure Veg Lunch (25–50 Guests)', subtitle_bn: '২৫–৫০ জনের ঘরোয়া ব্যাচ • নিরামিষ', veg_rule: 'veg_only', is_active: true, sort_order: -2 },
  { id: 'food-day_nonveg_lunch', department_id: 'food', title_bn: 'দুপুরের আমিষ খাবার (২৫–৫০ জন)', title_hi: 'दोपहर का मांसाहारी भोजन (25–50 मेहमान)', title_en: 'Daytime Non-Veg Lunch (25–50 Guests)', subtitle_bn: '২৫–৫০ জনের ঘরোয়া ব্যাচ • আমিষ', veg_rule: 'nonveg_only', is_active: true, sort_order: -1 },
  { id: 'food-ready_made_plates', department_id: 'food', title_bn: 'প্যাকেজ প্লেট', title_hi: 'पैकेज प्लेट', title_en: 'Package Plates', veg_rule: 'both', is_active: true, sort_order: 0 },
  { id: 'food-evening_starters', department_id: 'food', title_bn: 'সন্ধ্যার স্টার্টার', title_hi: 'शाम के स्टार्टर', title_en: 'Evening Starters', veg_rule: 'both', is_active: true, sort_order: 1 },
  { id: 'food-default_inclusions', department_id: 'food', title_bn: 'প্রতিটি মেনুতে বাধ্যতামূলক', title_hi: 'हर मेनू में निःशुल्क शामिल', title_en: 'Auto-Included Free (₹0)', subtitle_bn: 'প্রতিটি প্লেটে বিনামূল্যে স্বয়ংক্রিয়ভাবে যুক্ত থাকে', veg_rule: 'veg_only', is_active: true, sort_order: 2 },
  { id: 'food-mutton', department_id: 'food', title_bn: 'মাটন', title_hi: 'मटन', title_en: 'Mutton', veg_rule: 'nonveg_only', is_active: true, sort_order: 3 },
  { id: 'food-chicken', department_id: 'food', title_bn: 'চিকেন', title_hi: 'चिकन', title_en: 'Chicken', veg_rule: 'nonveg_only', is_active: true, sort_order: 4 },
  { id: 'food-egg', department_id: 'food', title_bn: 'ডিম', title_hi: 'अंडा', title_en: 'Egg', veg_rule: 'nonveg_only', is_active: true, sort_order: 5 },
  { id: 'food-rice_pulao', department_id: 'food', title_bn: 'রাইস (লং গ্রেন) ও পোলাও-বিরিয়ানি', title_hi: 'चावल, पुलाव व बिरयानी', title_en: 'Rice, Pulao & Biryani', veg_rule: 'both', is_active: true, sort_order: 6 },
  { id: 'food-breads', department_id: 'food', title_bn: 'ময়দা ও রুটি', title_hi: 'रोटी व पूड़ी', title_en: 'Breads & Puris', veg_rule: 'veg_only', is_active: true, sort_order: 7 },
  { id: 'food-dal', department_id: 'food', title_bn: 'ডাল', title_hi: 'दाल', title_en: 'Dal', veg_rule: 'both', is_active: true, sort_order: 8 },
  { id: 'food-chana_stuffed', department_id: 'food', title_bn: 'চানা ও স্টাফড পদ', title_hi: 'चना व स्टफ्ड व्यंजन', title_en: 'Chana & Stuffed Items', veg_rule: 'both', is_active: true, sort_order: 9 },
  { id: 'food-noodles_pasta_nv', department_id: 'food', title_bn: 'চাউ ও পাস্তা (নন-ভেজ)', title_hi: 'चाऊमीन व पास्ता (नॉन-वेज)', title_en: 'Noodles & Pasta (Non-Veg)', veg_rule: 'nonveg_only', is_active: true, sort_order: 10 },
  { id: 'food-paneer', department_id: 'food', title_bn: 'পনির', title_hi: 'पनीर', title_en: 'Paneer', veg_rule: 'veg_only', is_active: true, sort_order: 11 },
  { id: 'food-kofta', department_id: 'food', title_bn: 'কোফতা', title_hi: 'कोफ्ता', title_en: 'Kofta', veg_rule: 'veg_only', is_active: true, sort_order: 12 },
  { id: 'food-special_veg', department_id: 'food', title_bn: 'বিশেষ নিরামিষ ও আঞ্চলিক পদ', title_hi: 'विशेष शाकाहारी व क्षेत्रीय व्यंजन', title_en: 'Special Veg & Regional', veg_rule: 'veg_only', is_active: true, sort_order: 13 },
  { id: 'food-south_indian_veg', department_id: 'food', title_bn: 'সাউথ ইন্ডিয়ান ও ভেজ চাউ-পাস্তা', title_hi: 'साउथ इंडियन व वेज चाऊ-पास्ता', title_en: 'South Indian & Veg Noodles/Pasta', veg_rule: 'veg_only', is_active: true, sort_order: 14 },
  { id: 'food-chutney', department_id: 'food', title_bn: 'চাটনি', title_hi: 'चटनी', title_en: 'Chutney', veg_rule: 'veg_only', is_active: true, sort_order: 15 },
  { id: 'food-papad', department_id: 'food', title_bn: 'পাপড়', title_hi: 'पापड़', title_en: 'Papad', veg_rule: 'veg_only', is_active: true, sort_order: 16 },
  { id: 'food-sweets', department_id: 'food', title_bn: 'মিষ্টি', title_hi: 'मिठाई', title_en: 'Sweets', veg_rule: 'veg_only', is_active: true, sort_order: 17 },
  { id: 'food-desserts', department_id: 'food', title_bn: 'শেষপাত ও ডেজার্ট', title_hi: 'डेज़र्ट व आइसक्रीम', title_en: 'Desserts & Ice Cream', veg_rule: 'veg_only', is_active: true, sort_order: 18 },
  { id: 'food-paan', department_id: 'food', title_bn: 'পান ও মুখশুদ্ধি', title_hi: 'पान व मुखशुद्धि', title_en: 'Paan & Refreshers', veg_rule: 'veg_only', is_active: true, sort_order: 19 },
  { id: 'food-shraddha_veg', department_id: 'food', title_bn: 'শ্রাদ্ধানুষ্ঠান বিশেষ (নিরামিষ)', title_hi: 'श्राद्धानुष्ठान विशेष (शाकाहारी)', title_en: 'Shraddha Special (Pure Veg)', subtitle_bn: 'পেঁয়াজ-রসুন ছাড়া সাত্ত্বিক নিরামিষ রান্না', veg_rule: 'veg_only', is_active: true, sort_order: 20 },

  // ---- DECOR (6 setup-only headings — no hall rental) ----
  { id: 'decor-shraddha_white', department_id: 'decor', title_bn: 'সাদা থিমের শ্রাদ্ধ প্যান্ডেল ও সাজসজ্জা', title_hi: 'सफेद थीम श्राद्ध पंडाल व सजावट', title_en: 'White-Theme Shraddha Pandal & Decor', subtitle_bn: 'সাদা কাপড়, রজনীগন্ধা ও শান্ত পরিবেশের ব্যবস্থা', is_active: true, sort_order: 0 },
  { id: 'decor-pandal', department_id: 'decor', title_bn: 'প্যান্ডেল ও মঞ্চ', title_hi: 'पंडाल व मंच', title_en: 'Pandal & Main Stage', is_active: true, sort_order: 1 },
  { id: 'decor-chhadnatola', department_id: 'decor', title_bn: 'ছাদনাতলা ও গায়ে হলুদ', title_hi: 'मंडप व हल्दी सजावट', title_en: 'Chhadnatola & Haldi Decor', is_active: true, sort_order: 2 },
  { id: 'decor-floral', department_id: 'decor', title_bn: 'ফুল ও গেট সাজ', title_hi: 'फूल व गेट सजावट', title_en: 'Floral Gate & Walkway', is_active: true, sort_order: 3 },
  { id: 'decor-lights', department_id: 'decor', title_bn: 'চন্দননগর ও ফেয়ারি আলো', title_hi: 'चंदननगर व फेयरी लाइट', title_en: 'Chandannagar & Fairy Lights', is_active: true, sort_order: 4 },
  { id: 'decor-sound', department_id: 'decor', title_bn: 'সাউন্ড ও জেনারেটর', title_hi: 'साउंड व जनरेटर', title_en: 'Sound System & DG Backup', is_active: true, sort_order: 5 },

  // ---- MAKEUP (5 headings) ----
  { id: 'makeup-bridal', department_id: 'makeup', title_bn: 'কনের সাজ (বিয়ে ও বৌভাত)', title_hi: 'दुल्हन का श्रृंगार (शादी व रिसेप्शन)', title_en: 'Bridal Makeup (Wedding & Reception)', is_active: true, sort_order: 1 },
  { id: 'makeup-haldi', department_id: 'makeup', title_bn: 'গায়ে হলুদের সাজ', title_hi: 'हल्दी लुक व फूल आभूषण', title_en: 'Gaye Holud & Haldi Styling', is_active: true, sort_order: 2 },
  { id: 'makeup-groom', department_id: 'makeup', title_bn: 'বরের সাজ', title_hi: 'दूल्हे का श्रृंगार', title_en: 'Groom Styling', is_active: true, sort_order: 3 },
  { id: 'makeup-family', department_id: 'makeup', title_bn: 'পরিবারের সাজ ও শাড়ি ড্রেপিং', title_hi: 'परिवार मेकअप व साड़ी ड्रेपिंग', title_en: 'Family Makeup & Saree Draping', is_active: true, sort_order: 4 },
  { id: 'makeup-mehendi', department_id: 'makeup', title_bn: 'মেহেন্দি ও আলতা-চন্দন', title_hi: 'मेहंदी व आलता-चंदन', title_en: 'Bridal Mehendi & Alta-Chandan', is_active: true, sort_order: 5 },

  // ---- PHOTO (4 headings) ----
  { id: 'photo-wedding', department_id: 'photo', title_bn: 'বিয়ের ফটো ও ভিডিও কভারেজ', title_hi: 'शादी फोटो व वीडियो कवरेज', title_en: 'Wedding Photo & Video Coverage', is_active: true, sort_order: 1 },
  { id: 'photo-prewedding', department_id: 'photo', title_bn: 'প্রি-ওয়েডিং শ্যুট', title_hi: 'प्री-वेडिंग शूट', title_en: 'Pre-Wedding Shoots', is_active: true, sort_order: 2 },
  { id: 'photo-drone', department_id: 'photo', title_bn: 'ড্রোন ও সিনেম্যাটিক ফিল্ম', title_hi: 'ड्रोन व सिनेमैटिक फिल्म', title_en: 'Drone & Cinematic Wedding Film', is_active: true, sort_order: 3 },
  { id: 'photo-album', department_id: 'photo', title_bn: 'প্রিন্ট অ্যালবাম ও ফ্রেম', title_hi: 'प्रिंट एल्बम व फ्रेम', title_en: 'Canvera Albums & Frames', is_active: true, sort_order: 4 },

  // ---- RITUALS (4 headings) ----
  { id: 'rituals-priest', department_id: 'rituals', title_bn: 'পুরোহিত ও পূজা পরিচালনা', title_hi: 'पुरोहित व पूजा संचालन', title_en: 'Bengali Priest & Rituals', is_active: true, sort_order: 1 },
  { id: 'rituals-samagri', department_id: 'rituals', title_bn: 'বিয়ের সামগ্রী ও বাসন', title_hi: 'विवाह सामग्री व बर्तन', title_en: 'Wedding Essentials & Brassware', is_active: true, sort_order: 2 },
  { id: 'rituals-tatta', department_id: 'rituals', title_bn: 'তত্ত্ব সাজানো', title_hi: 'तत्व सज्जा (शगुन ट्रे)', title_en: 'Tatta & Shagun Tray Decoration', is_active: true, sort_order: 3 },
  { id: 'rituals-music', department_id: 'rituals', title_bn: 'সানাই ও ঢাকি', title_hi: 'शहनाई व ढाकी', title_en: 'Live Shehnai & Dhaki', is_active: true, sort_order: 4 },

  // ---- CAKE & BALLOON (2 headings) ----
  { id: 'cake_balloon-balloon_decor', department_id: 'cake_balloon', title_bn: 'বেলুন ও থিম ডেকোরেশন', title_hi: 'बैलून व थीम डेकोरेशन', title_en: 'Balloon & Theme Decor', subtitle_bn: 'জন্মদিন, অন্নপ্রাশন, বিবাহবার্ষিকী ও ঘরোয়া উৎসবের সাজ', is_active: true, sort_order: 1 },
  { id: 'cake_balloon-cakes', department_id: 'cake_balloon', title_bn: 'কেক মেনু', title_hi: 'केक मेनू', title_en: 'Cake Menu', subtitle_bn: 'এগ / এগলেস (+₹৫০) অপশন ও কেকের ওপর নাম লেখার সুবিধা', is_active: true, sort_order: 2 },

  // ---- OTHERS & PACKAGES (4 headings — shown under sub-tab inside কেক ও বেলুন) ----
  { id: 'others-cards', department_id: 'others', title_bn: 'নিমন্ত্রণ কার্ড', title_hi: 'निमंत्रण कार्ड', title_en: 'Invitation Cards', is_active: true, sort_order: 1 },
  { id: 'others-cars', department_id: 'others', title_bn: 'গাড়ি ও ট্রান্সপোর্ট', title_hi: 'गाड़ी व ट्रांसपोर्ट', title_en: 'Wedding Cars & Transport', is_active: true, sort_order: 2 },
  { id: 'others-staff', department_id: 'others', title_bn: 'অতিথি আপ্যায়নের কর্মী', title_hi: 'अतिथि स्वागत स्टाफ', title_en: 'Hospitality & Service Staff', is_active: true, sort_order: 3 },
  { id: 'others-packages', department_id: 'others', title_bn: 'সম্পূর্ণ বিয়ের বাজেট প্যাকেজ', title_hi: 'संपूर्ण विवाह बजट पैकेज', title_en: 'Complete Wedding Budget Packages', is_active: true, sort_order: 4 },
];

type FoodSeedTuple = [id: string, heading: string, nameBn: string, price: number, veg: 'veg' | 'nonveg', autoIncluded?: boolean];

const FOOD_TUPLES: FoodSeedTuple[] = [
  // সন্ধ্যার স্টার্টার (29)
  ['EV-01', 'food-evening_starters', 'দার্জিলিং চা', 12, 'veg'],
  ['EV-02', 'food-evening_starters', 'আসাম চা', 10, 'veg'],
  ['EV-03', 'food-evening_starters', 'ফিল্টার কফি', 10, 'veg'],
  ['EV-04', 'food-evening_starters', 'টক-মিষ্টি ফুচকা (৫ টা)', 10, 'veg'],
  ['EV-05', 'food-evening_starters', 'দই-ফুচকা (৫ টা)', 18, 'veg'],
  ['EV-06', 'food-evening_starters', 'দইবড়া', 15, 'veg'],
  ['EV-07', 'food-evening_starters', 'পাপড়ি চাট', 10, 'veg'],
  ['EV-08', 'food-evening_starters', 'লেমন সোডা (সোডা লেমন)', 12, 'veg'],
  ['EV-09', 'food-evening_starters', 'কোল্ড ড্রিংকস', 15, 'veg'],
  ['EV-10', 'food-evening_starters', 'কেক', 15, 'veg'],
  ['EV-11', 'food-evening_starters', 'প্যাটিস', 15, 'veg'],
  ['EV-12', 'food-evening_starters', 'চিকেন ফ্রাইড', 40, 'nonveg'],
  ['EV-13', 'food-evening_starters', 'চিকেন স্যাটে', 45, 'nonveg'],
  ['EV-14', 'food-evening_starters', 'চিকেন তন্দুরি', 55, 'nonveg'],
  ['EV-15', 'food-evening_starters', 'চিকেন কাবাব', 50, 'nonveg'],
  ['EV-16', 'food-evening_starters', 'চিকেন টিক্কা', 50, 'nonveg'],
  ['EV-17', 'food-evening_starters', 'চিকেন ৬৫ (সিক্সটি ফাইভ)', 45, 'nonveg'],
  ['EV-18', 'food-evening_starters', 'গন্ধরাজ চিকেন', 45, 'nonveg'],
  ['EV-19', 'food-evening_starters', 'ভেজ বল', 20, 'veg'],
  ['EV-20', 'food-evening_starters', 'ভেজিটেবল চপ', 15, 'veg'],
  ['EV-21', 'food-evening_starters', 'মোচার চপ', 18, 'veg'],
  ['EV-22', 'food-evening_starters', 'ক্রিসপি বেবি কর্ন', 35, 'veg'],
  ['EV-23', 'food-evening_starters', 'পনির স্যাটে', 40, 'veg'],
  ['EV-24', 'food-evening_starters', 'পনির টিক্কা', 45, 'veg'],
  ['EV-25', 'food-evening_starters', 'মকটেল: আপেল-বাসিল', 30, 'veg'],
  ['EV-26', 'food-evening_starters', 'মকটেল: লিচু-পুদিনা', 30, 'veg'],
  ['EV-27', 'food-evening_starters', 'আইসক্রিম (ভ্যানিলা)', 20, 'veg'],
  ['EV-28', 'food-evening_starters', 'আইসক্রিম (চকলেট)', 25, 'veg'],
  ['EV-29', 'food-evening_starters', 'আইসক্রিম (আম)', 25, 'veg'],

  // প্রতিটি মেনুতে বাধ্যতামূলক (7 Auto-Included ₹0)
  ['DF-01', 'food-default_inclusions', 'জল (৫০০ ml)', 0, 'veg', true],
  ['DF-02', 'food-default_inclusions', 'স্যালাড', 0, 'veg', true],
  ['DF-03', 'food-default_inclusions', 'রায়তা', 0, 'veg', true],
  ['DF-04', 'food-default_inclusions', 'আচার', 0, 'veg', true],
  ['DF-05', 'food-default_inclusions', 'কাসুন্দি', 0, 'veg', true],
  ['DF-06', 'food-default_inclusions', 'নুন', 0, 'veg', true],
  ['DF-07', 'food-default_inclusions', 'লেবু', 0, 'veg', true],

  // মাটন (6 NV)
  ['MT-01', 'food-mutton', 'মাটন বিরিয়ানি', 180, 'nonveg'],
  ['MT-02', 'food-mutton', 'মাটন কষা', 190, 'nonveg'],
  ['MT-03', 'food-mutton', 'মাটন রেজালা', 200, 'nonveg'],
  ['MT-04', 'food-mutton', 'মাটন ভুনা', 195, 'nonveg'],
  ['MT-05', 'food-mutton', 'মাটন কোরমা', 200, 'nonveg'],
  ['MT-06', 'food-mutton', 'মাটন কবিরাজি', 150, 'nonveg'],

  // চিকেন (6 NV)
  ['CK-01', 'food-chicken', 'চিকেন বিরিয়ানি', 120, 'nonveg'],
  ['CK-02', 'food-chicken', 'চিকেন কষা', 95, 'nonveg'],
  ['CK-03', 'food-chicken', 'চিকেন রেজালা', 105, 'nonveg'],
  ['CK-04', 'food-chicken', 'চিকেন ভুনা', 100, 'nonveg'],
  ['CK-05', 'food-chicken', 'চিকেন কোরমা', 105, 'nonveg'],
  ['CK-06', 'food-chicken', 'চিকেন কবিরাজি', 85, 'nonveg'],

  // ডিম (2 NV)
  ['EG-01', 'food-egg', 'ডিমের ডেভিল', 22, 'nonveg'],
  ['EG-02', 'food-egg', 'ডিমের চপ', 20, 'nonveg'],

  // রাইস (লং গ্রেন) ও পোলাও-বিরিয়ানি (15)
  ['RC-01', 'food-rice_pulao', 'প্লেন রাইস (লং গ্রেন)', 25, 'veg'],
  ['RC-02', 'food-rice_pulao', 'পি রাইস (মটরশুঁটি ভাত)', 35, 'veg'],
  ['RC-03', 'food-rice_pulao', 'ফ্রাইড রাইস', 45, 'veg'],
  ['RC-04', 'food-rice_pulao', 'লেমন রাইস', 35, 'veg'],
  ['RC-05', 'food-rice_pulao', 'বাসন্তী পোলাও (গোবিন্দভোগ)', 55, 'veg'],
  ['RC-06', 'food-rice_pulao', 'কাশ্মীরি পোলাও', 65, 'veg'],
  ['RC-07', 'food-rice_pulao', 'সুগন্ধি পোলাও', 55, 'veg'],
  ['RC-08', 'food-rice_pulao', 'কেশর পোলাও', 65, 'veg'],
  ['RC-09', 'food-rice_pulao', 'বেনারসি পোলাও', 70, 'veg'],
  ['RC-10', 'food-rice_pulao', 'নবাবী বিরিয়ানি', 150, 'nonveg'],
  ['RC-11', 'food-rice_pulao', 'লখনৌ বিরিয়ানি', 155, 'nonveg'],
  ['RC-12', 'food-rice_pulao', 'হায়দরাবাদি বিরিয়ানি', 150, 'nonveg'],
  ['RC-13', 'food-rice_pulao', 'কলকাতা বিরিয়ানি', 140, 'nonveg'],
  ['RC-14', 'food-rice_pulao', 'কাচ্চি বিরিয়ানি', 170, 'nonveg'],
  ['RC-15', 'food-rice_pulao', 'ভেজ বিরিয়ানি', 85, 'veg'],

  // ময়দা ও রুটি (6 VEG)
  ['BR-01', 'food-breads', 'লুচি', 6, 'veg'],
  ['BR-02', 'food-breads', 'কড়াইশুঁটির কচুরি', 10, 'veg'],
  ['BR-03', 'food-breads', 'রাধাবল্লভী', 10, 'veg'],
  ['BR-04', 'food-breads', 'কুলচা', 8, 'veg'],
  ['BR-05', 'food-breads', 'নান', 12, 'veg'],
  ['BR-06', 'food-breads', 'ভাটুরা', 12, 'veg'],

  // ডাল (9)
  ['DL-01', 'food-dal', 'সবজি মুগ ডাল', 25, 'veg'],
  ['DL-02', 'food-dal', 'মাছের মাথার মুগ ডাল', 45, 'nonveg'],
  ['DL-03', 'food-dal', 'কাজু-কিশমিশ মুগ ডাল', 35, 'veg'],
  ['DL-04', 'food-dal', 'প্লেন মুগ ডাল', 20, 'veg'],
  ['DL-05', 'food-dal', 'কাজু-কিশমিশ ছোলার ডাল', 30, 'veg'],
  ['DL-06', 'food-dal', 'প্লেন ছোলার ডাল', 20, 'veg'],
  ['DL-07', 'food-dal', 'ডাল মাখনি', 40, 'veg'],
  ['DL-08', 'food-dal', 'ডাল তড়কা', 30, 'veg'],
  ['DL-09', 'food-dal', 'চানার ডাল', 22, 'veg'],

  // চানা ও স্টাফড পদ (5)
  ['CH-01', 'food-chana_stuffed', 'কাবুলি চানা', 25, 'veg'],
  ['CH-02', 'food-chana_stuffed', 'কিমা চানা', 10, 'nonveg'],
  ['CH-03', 'food-chana_stuffed', 'কিমা আলু স্টাফড', 45, 'nonveg'],
  ['CH-04', 'food-chana_stuffed', 'পনির আলু স্টাফড', 40, 'veg'],
  ['CH-05', 'food-chana_stuffed', 'চিংড়ি আলু স্টাফড', 65, 'nonveg'],

  // চাউ ও পাস্তা (নন-ভেজ) (6 NV)
  ['NW-01', 'food-noodles_pasta_nv', 'চিকেন চাউমিন (চাউ)', 45, 'nonveg'],
  ['NW-02', 'food-noodles_pasta_nv', 'ডিম চাউমিন (চাউ)', 35, 'nonveg'],
  ['NW-03', 'food-noodles_pasta_nv', 'মিক্সড চাউমিন (চাউ)', 60, 'nonveg'],
  ['NW-04', 'food-noodles_pasta_nv', 'চিকেন পাস্তা', 55, 'nonveg'],
  ['NW-05', 'food-noodles_pasta_nv', 'ডিম পাস্তা', 40, 'nonveg'],
  ['NW-06', 'food-noodles_pasta_nv', 'মিক্সড পাস্তা', 65, 'nonveg'],

  // পনির (6 VEG)
  ['PN-01', 'food-paneer', 'পনির বাটার মসলা', 65, 'veg'],
  ['PN-02', 'food-paneer', 'পনির ডালনা', 55, 'veg'],
  ['PN-03', 'food-paneer', 'পনির টিক্কা', 60, 'veg'],
  ['PN-04', 'food-paneer', 'শাহী পনির', 70, 'veg'],
  ['PN-05', 'food-paneer', 'পনির টিক্কা মসলা', 70, 'veg'],
  ['PN-06', 'food-paneer', 'পনির কোরমা', 65, 'veg'],

  // কোফতা (4 VEG)
  ['KF-01', 'food-kofta', 'মসলা কোফতা', 50, 'veg'],
  ['KF-02', 'food-kofta', 'কাশ্মীরি কোফতা', 60, 'veg'],
  ['KF-03', 'food-kofta', 'মালাই কোফতা', 65, 'veg'],
  ['KF-04', 'food-kofta', 'এঁচোড় কোফতা', 55, 'veg'],

  // বিশেষ নিরামিষ ও আঞ্চলিক পদ (14 VEG)
  ['VG-01', 'food-special_veg', 'তন্দুরি আলু', 35, 'veg'],
  ['VG-02', 'food-special_veg', 'আলু পোস্ত', 40, 'veg'],
  ['VG-03', 'food-special_veg', 'বেগুন ভাজা', 18, 'veg'],
  ['VG-04', 'food-special_veg', 'ভেজ রায়তা', 20, 'veg'],
  ['VG-05', 'food-special_veg', 'মাশরুম মসলা', 55, 'veg'],
  ['VG-06', 'food-special_veg', 'গ্রিলড ভেজ', 45, 'veg'],
  ['VG-07', 'food-special_veg', 'গাট্টে কি সবজি', 45, 'veg'],
  ['VG-08', 'food-special_veg', 'ডাল বাটি চুরমা', 65, 'veg'],
  ['VG-09', 'food-special_veg', 'বেসন চিল্লা', 25, 'veg'],
  ['VG-10', 'food-special_veg', 'নবরত্ন সবজি', 55, 'veg'],
  ['VG-11', 'food-special_veg', 'এঁচোড়ের সবজি', 40, 'veg'],
  ['VG-12', 'food-special_veg', 'কলার মোচার তরকারি (কেলে কে ফুল কি সবজি)', 40, 'veg'],
  ['VG-13', 'food-special_veg', 'সাম্বার ডাল', 25, 'veg'],
  ['VG-14', 'food-special_veg', 'সাম্বার মসলা', 30, 'veg'],

  // সাউথ ইন্ডিয়ান ও ভেজ চাউ-পাস্তা (6 VEG)
  ['SI-01', 'food-south_indian_veg', 'ইডলি', 25, 'veg'],
  ['SI-02', 'food-south_indian_veg', 'প্লেন দোসা', 35, 'veg'],
  ['SI-03', 'food-south_indian_veg', 'মসলা দোসা', 45, 'veg'],
  ['SI-04', 'food-south_indian_veg', 'উত্তপম', 40, 'veg'],
  ['SI-05', 'food-south_indian_veg', 'ভেজ চাউমিন (চাউ)', 30, 'veg'],
  ['SI-06', 'food-south_indian_veg', 'ভেজ পাস্তা ইন হোয়াইট সস', 45, 'veg'],

  // চাটনি (10 VEG)
  ['CT-01', 'food-chutney', 'খেজুর-আমসত্ত্ব চাটনি', 20, 'veg'],
  ['CT-02', 'food-chutney', 'প্লাস্টিক চাটনি (পেঁপের চাটনি)', 18, 'veg'],
  ['CT-03', 'food-chutney', 'আমের চাটনি', 20, 'veg'],
  ['CT-04', 'food-chutney', 'পুদিনা-ধনেপাতার চাটনি', 12, 'veg'],
  ['CT-05', 'food-chutney', 'লেবু-মরিচ চাটনি', 12, 'veg'],
  ['CT-06', 'food-chutney', 'খেজুর-ইমলি (তেঁতুল) চাটনি', 15, 'veg'],
  ['CT-07', 'food-chutney', 'আনারস চাটনি', 22, 'veg'],
  ['CT-08', 'food-chutney', 'তেঁতুলের চাটনি', 15, 'veg'],
  ['CT-09', 'food-chutney', 'করমচার চাটনি', 18, 'veg'],
  ['CT-10', 'food-chutney', 'ফ্রুট চাটনি', 25, 'veg'],

  // পাপড় (6 unique VEG)
  ['PP-01', 'food-papad', 'প্লেন পাপড়', 8, 'veg'],
  ['PP-02', 'food-papad', 'মসলা পাপড়', 12, 'veg'],
  ['PP-03', 'food-papad', 'চালের পাপড়', 10, 'veg'],
  ['PP-04', 'food-papad', 'রোস্টেড পাপড়', 8, 'veg'],
  ['PP-05', 'food-papad', 'ডালের পাপড়', 10, 'veg'],
  ['PP-06', 'food-papad', 'আচারি পাপড়', 12, 'veg'],

  // মিষ্টি (15 VEG)
  ['MS-01', 'food-sweets', 'রসগোল্লা', 15, 'veg'],
  ['MS-02', 'food-sweets', 'গোলাপ জামুন', 18, 'veg'],
  ['MS-03', 'food-sweets', 'রসমালাই', 28, 'veg'],
  ['MS-04', 'food-sweets', 'কালাকাঁদ', 25, 'veg'],
  ['MS-05', 'food-sweets', 'সন্দেশ', 20, 'veg'],
  ['MS-06', 'food-sweets', 'গুড়ের সন্দেশ', 25, 'veg'],
  ['MS-07', 'food-sweets', 'পান্তুয়া', 16, 'veg'],
  ['MS-08', 'food-sweets', 'চমচম', 22, 'veg'],
  ['MS-09', 'food-sweets', 'বাদামি সন্দেশ', 24, 'veg'],
  ['MS-10', 'food-sweets', 'রাজভোগ', 26, 'veg'],
  ['MS-11', 'food-sweets', 'ক্ষীরকদম', 28, 'veg'],
  ['MS-12', 'food-sweets', 'ল্যাংচা', 18, 'veg'],
  ['MS-13', 'food-sweets', 'চকলেট সন্দেশ', 26, 'veg'],
  ['MS-14', 'food-sweets', 'মালপোয়া', 22, 'veg'],
  ['MS-15', 'food-sweets', 'জিলাপি', 18, 'veg'],

  // শেষপাত ও ডেজার্ট (6 VEG)
  ['DS-01', 'food-desserts', 'মিষ্টি দই', 22, 'veg'],
  ['DS-02', 'food-desserts', 'রাবড়ি', 35, 'veg'],
  ['DS-03', 'food-desserts', 'পায়েস', 28, 'veg'],
  ['DS-04', 'food-desserts', 'কেশর পায়েস', 35, 'veg'],
  ['DS-05', 'food-desserts', 'ফিরনি', 30, 'veg'],
  ['DS-06', 'food-desserts', 'আইসক্রিম (শেষপাত)', 25, 'veg'],

  // পান ও মুখশুদ্ধি (5 VEG)
  ['PA-01', 'food-paan', 'মিষ্টি মসলা পান', 12, 'veg'],
  ['PA-02', 'food-paan', 'জর্দা পান', 15, 'veg'],
  ['PA-03', 'food-paan', 'সাদা পান', 10, 'veg'],
  ['PA-04', 'food-paan', 'বেনারসি পান', 20, 'veg'],
  ['PA-05', 'food-paan', 'পান মসলা', 10, 'veg'],
];

const FOOD_ITEMS: RateCardItem[] = FOOD_TUPLES.map(([id, heading, nameBn, price, veg, autoIncluded], idx) => ({
  id,
  department_id: 'food',
  heading_id: heading,
  code: id,
  title_bn: nameBn,
  title_hi: nameBn,
  title_en: nameBn,
  desc_bn: autoIncluded ? 'প্রতিটি মেনুতে বিনামূল্যে অন্তর্ভুক্ত' : '',
  desc_hi: autoIncluded ? 'हर मेनू में निःशुल्क शामिल' : '',
  desc_en: autoIncluded ? 'Auto-included free with every plate' : '',
  price,
  unit: 'per_plate',
  veg_type: veg,
  badge_bn: autoIncluded ? 'ফ্রি অন্তর্ভুক্ত' : undefined,
  badge_hi: autoIncluded ? 'निःशुल्क शामिल' : undefined,
  badge_en: autoIncluded ? 'Free Included' : undefined,
  is_auto_included: Boolean(autoIncluded),
  is_active: true,
  sort_order: idx + 1,
}));

export const READY_MADE_PLATES: RateCardItem[] = [
  // Pure Veg Ready-Made Plates (PV-01 to PV-04)
  {
    id: 'PV-01', department_id: 'food', heading_id: 'food-ready_made_plates', code: 'PV-01',
    title_bn: 'সাবেকি নিরামিষ প্লেট (ক্লাসিক)', title_hi: 'सात्विक शाकाहारी प्लेट (क्लासिक)', title_en: 'Classic Pure Veg Plate',
    desc_bn: 'ড্রিংকস: দার্জিলিং চা, লেমন সোডা | স্টার্টার: ভেজিটেবল চপ, পাপড়ি চাট | মেইন: গোবিন্দভোগ বাসন্তী পোলাও, কড়াইশুঁটির কচুরি, ছানার ডালনা, আলু দম, চাটনি ও পাপড় | ফিনিশ: রসগোল্লা, সন্দেশ ও মিষ্টি পান',
    desc_hi: 'ड्रिंक्स: दार्जिलिंग चाय, लेमन सोडा | स्टार्टर: वेजिटेबल चॉप, पापड़ी चाट | मेन: बासंती पुलाव, कचौरी, छैना डालना, आलू दम, चटनी व पापड़ | फिनिश: रसगुल्ला, संदेश व मीठा पान',
    desc_en: 'Drinks: Darjeeling Tea, Lemon Soda | Starter: Veg Chop, Papri Chaat | Main: Basanti Pulao, Peas Kachori, Chhana Dalna, Aloo Dum, Chutney & Papad | Finish: Rosogolla, Sandesh & Sweet Paan',
    price: 250, unit: 'per_plate', veg_type: 'veg',
    badge_bn: 'ড্রিংকস: দার্জিলিং চা, লেমন সোডা | স্টার্টার: ভেজিটেবল চপ, পাপড়ি চাট | মেইন: গোবিন্দভোগ বাসন্তী পোলাও, কড়াইশুঁটির কচুরি, ছানার ডালনা, আলু দম, চাটনি ও পাপড় | ফিনিশ: রসগোল্লা, সন্দেশ ও মিষ্টি পান',
    is_ready_made_plate: true, is_active: true, sort_order: 1,
  },
  {
    id: 'PV-02', department_id: 'food', heading_id: 'food-ready_made_plates', code: 'PV-02',
    title_bn: 'মঙ্গল নিরামিষ প্লেট (পপুলার)', title_hi: 'मंगल शाकाहारी प्लेट (पॉपुलर)', title_en: 'Popular Pure Veg Plate',
    desc_bn: 'ড্রিংকস: ফিল্টার কফি, মকটেল (আপেল-বাসিল) | স্টার্টার: পনির স্যাটে, দই-ফুচকা | মেইন: জিরা রাইস, বাটার নান, পানির বাটার মশালা, ভেজ ডাল, মিক্স ভেজ, চাটনি ও পাপড় | ফিনিশ: গরম গুলাব জামুন, ভ্যানিলা আইসক্রিম ও পান',
    desc_hi: 'ड्रिंक्स: फिल्टर कॉफी, मॉकटेल | स्टार्टर: पनीर साटे, दही-फुचका | मेन: जीरा राइस, बटर नान, पनीर बटर मसाला, वेज दाल, मिक्स वेज, चटनी व पापड़ | फिनिश: गुलाब जामुन, आइसक्रीम व पान',
    desc_en: 'Drinks: Filter Coffee, Mocktail | Starter: Paneer Satay, Doi Fuchka | Main: Jeera Rice, Butter Naan, Paneer Butter Masala, Veg Dal, Mix Veg, Chutney & Papad | Finish: Gulab Jamun, Vanilla Ice Cream & Paan',
    price: 280, unit: 'per_plate', veg_type: 'veg',
    badge_bn: 'ড্রিংকস: ফিল্টার কফি, মকটেল (আপেল-বাসিল) | স্টার্টার: পনির স্যাটে, দই-ফুচকা | মেইন: জিরা রাইস, বাটার নান, পানির বাটার মশালা, ভেজ ডাল, মিক্স ভেজ, চাটনি ও পাপড় | ফিনিশ: গরম গুলাব জামুন, ভ্যানিলা আইসক্রিম ও পান',
    is_ready_made_plate: true, is_active: true, sort_order: 2,
  },
  {
    id: 'PV-03', department_id: 'food', heading_id: 'food-ready_made_plates', code: 'PV-03',
    title_bn: 'উৎসব নিরামিষ প্লেট (ডিলাক্স)', title_hi: 'उत्सव शाकाहारी प्लेट (डीलक्स)', title_en: 'Deluxe Pure Veg Plate',
    desc_bn: 'ড্রিংকস: লিচু-পুদিনা মকটেল, আসাম চা | স্টার্টার: পনির টিক্কা, ক্রিসপি বেবি কর্ন | মেইন: কাজু-কিশমিশ পোলাও, কুলচা, ছোলার ডাল, মালাই কোফতা, কাশ্মীরি আলুর দম, চাটনি ও পাপড় | ফিনিশ: বেকড রসগোল্লা, চকলেট আইসক্রিম ও ফায়ার পান',
    desc_hi: 'ड्रिंक्स: मॉकटेल, असम चाय | स्टार्टर: पनीर टिक्का, बेबी कॉर्न | मेन: पुलाव, कुलचा, चना दाल, मलाई कोफ्ता, कश्मीरी आलू दम, चटनी व पापड़ | फिनिश: बेक्ड रसगुल्ला, चॉकलेट आइसक्रीम व पान',
    desc_en: 'Drinks: Litchi-Mint Mocktail, Assam Tea | Starter: Paneer Tikka, Crispy Baby Corn | Main: Pulao, Kulcha, Cholar Dal, Malai Kofta, Kashmiri Aloo Dum, Chutney & Papad | Finish: Baked Rosogolla, Chocolate Ice Cream & Paan',
    price: 320, unit: 'per_plate', veg_type: 'veg',
    badge_bn: 'ড্রিংকস: লিচু-পুদিনা মকটেল, আসাম চা | স্টার্টার: পনির টিক্কা, ক্রিসপি বেবি কর্ন | মেইন: কাজু-কিশমিশ পোলাও, কুলচা, ছোলার ডাল, মালাই কোফতা, কাশ্মীরি আলুর দম, চাটনি ও পাপড় | ফিনিশ: বেকড রসগোল্লা, চকলেট আইসক্রিম ও ফায়ার পান',
    is_ready_made_plate: true, is_active: true, sort_order: 3,
  },
  {
    id: 'PV-04', department_id: 'food', heading_id: 'food-ready_made_plates', code: 'PV-04',
    title_bn: 'রাজকীয় নিরামিষ প্লেট (রয়্যাল)', title_hi: 'शाही शाकाहारी प्लेट (रॉयल)', title_en: 'Royal Pure Veg Plate',
    desc_bn: 'ড্রিংকস: ২টি মকটেল, কফি | স্টার্টার: পনির টিক্কা, মোচার চপ, দই-ফুচকা | মেইন: ভেজ বিরিয়ানি, লাচ্ছা পরোটা, শাহী পনির, নব রত্ন কোরমা, ভেজ হাক্কা চাউ, চাটনি ও পাপড় | ফিনিশ: নলেন গুড়ের সন্দেশ, আম আইসক্রিম ও মিষ্টি পান',
    desc_hi: 'ड्रिंक्स: 2 मॉकटेल, कॉफी | स्टार्टर: पनीर टिक्का, मोचार चॉप, दही-फुचका | मेन: वेज बिरयानी, लच्छा पराठा, शाही पनीर, नवरत्न कोरमा, चाऊमीन, चटनी व पापड़ | फिनिश: गुड़ संदेश, आम आइसक्रीम व पान',
    desc_en: 'Drinks: 2 Mocktails, Coffee | Starter: Paneer Tikka, Mochar Chop, Doi Fuchka | Main: Veg Biryani, Laccha Paratha, Shahi Paneer, Navratna Korma, Veg Chow, Chutney & Papad | Finish: Nolen Gur Sandesh, Mango Ice Cream & Paan',
    price: 350, unit: 'per_plate', veg_type: 'veg',
    badge_bn: 'ড্রিংকস: ২টি মকটেল, কফি | স্টার্টার: পনির টিক্কা, মোচার চপ, দই-ফুচকা | মেইন: ভেজ বিরিয়ানি, লাচ্ছা পরোটা, শাহী পনির, নব রত্ন কোরমা, ভেজ হাক্কা চাউ, চাটনি ও পাপড় | ফিনিশ: নলেন গুড়ের সন্দেশ, আম আইসক্রিম ও মিষ্টি পান',
    is_ready_made_plate: true, is_active: true, sort_order: 4,
  },
  // Non-Veg Ready-Made Plates (NV-01 to NV-04)
  {
    id: 'NV-01', department_id: 'food', heading_id: 'food-ready_made_plates', code: 'NV-01',
    title_bn: 'সাবেকি আমিষ প্লেট (চিকেন ও মাছ)', title_hi: 'पारंपरिक मांसाहारी प्लेट (चिकन व मछली)', title_en: 'Classic Non-Veg Plate (Fish & Chicken)',
    desc_bn: 'ড্রিংকস: দার্জিলিং চা, কোল্ড ড্রিংকস | স্টার্টার: চিকেন পকোড়া/ফ্রাইড, ফুচকা | মেইন: সাদা ভাত, বাসন্তী পোলাও, কাতলা কালিয়া, চিকেন কষা, চাটনি ও পাপড় | ফিনিশ: রসগোল্লা, ভ্যানিলা আইসক্রিম ও পান',
    desc_hi: 'ड्रिंक्स: चाय, कोल्ड ड्रिंक्स | स्टार्टर: चिकन फ्राइड, फुचका | मेन: चावल, बासंती पुलाव, कतला कालिया, चिकन कषा, चटनी व पापड़ | फिनिश: रसगुल्ला, आइसक्रीम व पान',
    desc_en: 'Drinks: Darjeeling Tea, Cold Drinks | Starter: Chicken Fry, Fuchka | Main: Steamed Rice, Basanti Pulao, Katla Kalia, Chicken Kosha, Chutney & Papad | Finish: Rosogolla, Vanilla Ice Cream & Paan',
    price: 350, unit: 'per_plate', veg_type: 'nonveg',
    badge_bn: 'ড্রিংকস: দার্জিলিং চা, কোল্ড ড্রিংকস | স্টার্টার: চিকেন পকোড়া/ফ্রাইড, ফুচকা | মেইন: সাদা ভাত, বাসন্তী পোলাও, কাতলা কালিয়া, চিকেন কষা, চাটনি ও পাপড় | ফিনিশ: রসগোল্লা, ভ্যানিলা আইসক্রিম ও পান',
    is_ready_made_plate: true, is_active: true, sort_order: 5,
  },
  {
    id: 'NV-02', department_id: 'food', heading_id: 'food-ready_made_plates', code: 'NV-02',
    title_bn: 'মঙ্গল আমিষ প্লেট (ভেটকি ও চিকেন)', title_hi: 'मंगल मांसाहारी प्लेट (भेटकी व चिकन)', title_en: 'Popular Non-Veg Plate (Bhetki & Chicken)',
    desc_bn: 'ড্রিংকস: ফিল্টার কফি, আপেল-বাসিল মকটেল | স্টার্টার: গন্ধরাজ চিকেন, পাপড়ি চাট | মেইন: বাসন্তী পোলাও, বাটার নান, ভেটকি পাতুরি/ফ্রাই, চিকেন রেজালা, চাটনি ও পাপড় | ফিনিশ: বেকড রসগোল্লা, চকলেট আইসক্রিম ও পান',
    desc_hi: 'ड्रिंक्स: कॉफी, मॉकटेल | स्टार्टर: गंधराज चिकन, पापड़ी चाट | मेन: बासंती पुलाव, बटर नान, भेटकी पातुरी/फ्राई, चिकन रेज़ाला, चटनी व पापड़ | फिनिश: बेक्ड रसगुल्ला, चॉकलेट आइसक्रीम व पान',
    desc_en: 'Drinks: Filter Coffee, Mocktail | Starter: Gondhoraj Chicken, Papri Chaat | Main: Basanti Pulao, Butter Naan, Bhetki Paturi/Fry, Chicken Rezala, Chutney & Papad | Finish: Baked Rosogolla, Chocolate Ice Cream & Paan',
    price: 380, unit: 'per_plate', veg_type: 'nonveg',
    badge_bn: 'ড্রিংকস: ফিল্টার কফি, আপেল-বাসিল মকটেল | স্টার্টার: গন্ধরাজ চিকেন, পাপড়ি চাট | মেইন: বাসন্তী পোলাও, বাটার নান, ভেটকি পাতুরি/ফ্রাই, চিকেন রেজালা, চাটনি ও পাপড় | ফিনিশ: বেকড রসগোল্লা, চকলেট আইসক্রিম ও পান',
    is_ready_made_plate: true, is_active: true, sort_order: 6,
  },
  {
    id: 'NV-03', department_id: 'food', heading_id: 'food-ready_made_plates', code: 'NV-03',
    title_bn: 'উৎসব আমিষ প্লেট (মাটন ও মাছ)', title_hi: 'उत्सव मांसाहारी प्लेट (मटन व मछली)', title_en: 'Deluxe Non-Veg Plate (Fish & Mutton)',
    desc_bn: 'ড্রিংকস: লিচু-পুদিনা মকটেল, চা | স্টার্টার: চিকেন টিক্কা, দই-ফুচকা | মেইন: জিরা রাইস, কুলচা, কাতলা দই/কালিয়া, মাটন কষা, চাটনি ও পাপড় | ফিনিশ: গুলাব জামুন, আম আইসক্রিম ও মিষ্টি পান',
    desc_hi: 'ड्रिंक्स: मॉकटेल, चाय | स्टार्टर: चिकन टिक्का, दही-फुचका | मेन: जीरा राइस, कुलचा, दही कतला, मटन कषा, चटनी व पापड़ | फिनिश: गुलाब जामुन, आम आइसक्रीम व पान',
    desc_en: 'Drinks: Litchi-Mint Mocktail, Tea | Starter: Chicken Tikka, Doi Fuchka | Main: Jeera Rice, Kulcha, Doi Katla, Mutton Kosha, Chutney & Papad | Finish: Gulab Jamun, Mango Ice Cream & Paan',
    price: 420, unit: 'per_plate', veg_type: 'nonveg',
    badge_bn: 'ড্রিংকস: লিচু-পুদিনা মকটেল, চা | স্টার্টার: চিকেন টিক্কা, দই-ফুচকা | মেইন: জিরা রাইস, কুলচা, কাতলা দই/কালিয়া, মাটন কষা, চাটনি ও পাপড় | ফিনিশ: গুলাব জামুন, আম আইসক্রিম ও মিষ্টি পান',
    is_ready_made_plate: true, is_active: true, sort_order: 7,
  },
  {
    id: 'NV-04', department_id: 'food', heading_id: 'food-ready_made_plates', code: 'NV-04',
    title_bn: 'রাজকীয় আমিষ প্লেট (মাটন, চিংড়ি ও ভেটকি)', title_hi: 'शाही मांसाहारी प्लेट (मटन, झींगा व भेटकी)', title_en: 'Royal Non-Veg Plate (Mutton, Prawn & Bhetki)',
    desc_bn: 'ড্রিংকস: ২টি মকটেল, কফি | স্টার্টার: চিকেন তন্দুরি, পনির টিক্কা, দই-ফুচকা | মেইন: মাটন বিরিয়ানি/বাসন্তী পোলাও, ভেটকি পাতুরি, চিংড়ি মালাইকারি, মাটন রেজালা, চাটনি ও পাপড় | ফিনিশ: নলেন গুড়ের সন্দেশ, প্রিমিয়াম আইসক্রিম ও পান',
    desc_hi: 'ड्रिंक्स: 2 मॉकटेल, कॉफी | स्टार्टर: चिकन तंदूरी, पनीर टिक्का, दही-फुचका | मेन: मटन बिरयानी, भेटकी पातुरी, चिंगड़ी मलाईकरी, मटन रेज़ाला, चटनी व पापड़ | फिनिश: गुड़ संदेश, आइसक्रीम व पान',
    desc_en: 'Drinks: 2 Mocktails, Coffee | Starter: Chicken Tandoori, Paneer Tikka, Doi Fuchka | Main: Mutton Biryani/Pulao, Bhetki Paturi, Chingri Malai Curry, Mutton Rezala, Chutney & Papad | Finish: Nolen Gur Sandesh, Ice Cream & Paan',
    price: 450, unit: 'per_plate', veg_type: 'nonveg',
    badge_bn: 'ড্রিংকস: ২টি মকটেল, কফি | স্টার্টার: চিকেন তন্দুরি, পনির টিক্কা, দই-ফুচকা | মেইন: মাটন বিরিয়ানি/বাসন্তী পোলাও, ভেটকি পাতুরি, চিংড়ি মালাইকারি, মাটন রেজালা, চাটনি ও পাপড় | ফিনিশ: নলেন গুড়ের সন্দেশ, প্রিমিয়াম আইসক্রিম ও পান',
    is_ready_made_plate: true, is_active: true, sort_order: 8,
  },
];

export function isDayMealCode(codeOrId?: string): boolean {
  if (!codeOrId) return false;
  return /^(BF|VL|NL)-\d+/i.test(String(codeOrId).trim());
}

export function isDayMealItem(
  item: Pick<RateCardItem, 'id' | 'code' | 'is_day_meal' | 'heading_id'>
): boolean {
  return (
    Boolean(item.is_day_meal) ||
    item.heading_id === 'food-day_breakfast' ||
    item.heading_id === 'food-day_veg_lunch' ||
    item.heading_id === 'food-day_nonveg_lunch' ||
    isDayMealCode(item.id) ||
    isDayMealCode(item.code)
  );
}

export const DAY_MEAL_HEADING_IDS = [
  'food-day_breakfast',
  'food-day_veg_lunch',
  'food-day_nonveg_lunch',
] as const;

export const DAY_MEAL_PACKAGES: RateCardItem[] = [
  // সকালের জলখাবার (২৫–৫০ জন) — VEG
  {
    id: 'BF-01', department_id: 'food', heading_id: 'food-day_breakfast', code: 'BF-01',
    title_bn: 'সাবেকি লুচি ও ছোলার ডাল (বাঙালি)',
    title_hi: 'पारंपरिक लूची और चना दाल (बंगाली)',
    title_en: 'Classic Luchi & Cholar Dal (Bengali)',
    desc_bn: 'লুচি (৪ পিস) • নারকেল-হিংসহ ছোলার ডাল • সাদা আলুর তরকারি • চা | মিষ্টি: রসগোল্লা (১টি) | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'लूची (4 पीस) • नारियल-हींग चना दाल • सादा आलू तरकारी • चाय | मिठाई: रसगुल्ला (1 पीस) | 25–50 मेहमानों का बैच',
    desc_en: 'Luchi (4 pcs) • Coconut-Hing Cholar Dal • White Aloo Tarkari • Tea | Sweet: Rosogolla (1 pc) | 25–50 guests batch',
    price: 75, unit: 'per_person', veg_type: 'veg',
    badge_bn: 'লুচি (৪ পিস) • নারকেল-হিংসহ ছোলার ডাল • সাদা আলুর তরকারি • চা | মিষ্টি: রসগোল্লা (১টি) | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 1,
  },
  {
    id: 'BF-02', department_id: 'food', heading_id: 'food-day_breakfast', code: 'BF-02',
    title_bn: 'কচুরি ও আলুর দম (বাঙালি/সর্বজনীন)',
    title_hi: 'कचौरी और आलू दम (बंगाली/लोकप्रिय)',
    title_en: 'Kachori & Aloo Dum (Classic)',
    desc_bn: 'হিংয়ের কচুরি বা রাধাবল্লভী (৩–৪ পিস) • নিরামিষ আলুর দম • আচার • চা | মিষ্টি: গরম জিলিপি (২ পিস / ১ পোরশন) | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'हींग कचौरी या राधाबल्लभी (3–4 पीस) • शाकाहारी आलू दम • अचार • चाय | मिठाई: गरम जलेबी (2 पीस / 1 पोर्शन) | 25–50 मेहमानों का बैच',
    desc_en: 'Hing Kachori / Radhaballabhi (3–4 pcs) • Veg Aloo Dum • Pickle • Tea | Sweet: Hot Jilipi (2 pcs / 1 portion) | 25–50 guests batch',
    price: 90, unit: 'per_person', veg_type: 'veg',
    badge_bn: 'হিংয়ের কচুরি বা রাধাবল্লভী (৩–৪ পিস) • নিরামিষ আলুর দম • আচার • চা | মিষ্টি: গরম জিলিপি (২ পিস / ১ পোরশন) | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 2,
  },
  {
    id: 'BF-03', department_id: 'food', heading_id: 'food-day_breakfast', code: 'BF-03',
    title_bn: 'উত্তর-ভারতীয় ছোলে-পুরি/ভাটুরে (অবাঙালি)',
    title_hi: 'उत्तर भारतीय छोले-पूरी/भटूरे',
    title_en: 'North Indian Chole-Puri / Bhature',
    desc_bn: 'আজওয়াইন পুরি (৪ পিস) বা ভাটুরে (২ পিস) • চটপটা কাবুলি ছোলে • স্যালাড ও আচার • মসলা চা | মিষ্টি: গোলাপ জামুন বা বেসনের লাড্ডু (১টি) | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'अजवाइन पूरी (4 पीस) या भटूरे (2 पीस) • चटपटा काबुली छोले • सलाद व अचार • मसाला चाय | मिठाई: गुलाब जामुन या बेसन लड्डू (1 पीस) | 25–50 मेहमानों का बैच',
    desc_en: 'Ajwain Puri (4 pcs) or Bhature (2 pcs) • Spiced Chole • Salad & Pickle • Masala Tea | Sweet: Gulab Jamun or Besan Laddu (1 pc) | 25–50 guests batch',
    price: 100, unit: 'per_person', veg_type: 'veg',
    badge_bn: 'আজওয়াইন পুরি (৪ পিস) বা ভাটুরে (২ পিস) • চটপটা কাবুলি ছোলে • স্যালাড ও আচার • মসলা চা | মিষ্টি: গোলাপ জামুন বা বেসনের লাড্ডু (১টি) | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 3,
  },
  {
    id: 'BF-04', department_id: 'food', heading_id: 'food-day_breakfast', code: 'BF-04',
    title_bn: 'সাউথ ইন্ডিয়ান ঘরোয়া নাস্তা (হালকা/সর্বজনীন)',
    title_hi: 'साउथ इंडियन घरेलू नाश्ता',
    title_en: 'South Indian Homestyle Breakfast',
    desc_bn: 'ইডলি (২ পিস) • মেদু বড়া (১ পিস) • সাম্বার ও নারকেল চাটনি • ফিল্টার কফি / চা | মিষ্টি: কালাকাঁদ বা সন্দেশ (১টি) | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'इडली (2 पीस) • मेदू वड़ा (1 पीस) • सांभर व नारियल चटनी • फिल्टर कॉफी / चाय | मिठाई: कलाकंद या संदेश (1 पीस) | 25–50 मेहमानों का बैच',
    desc_en: 'Idli (2 pcs) • Medu Vada (1 pc) • Sambar & Coconut Chutney • Filter Coffee / Tea | Sweet: Kalakand or Sandesh (1 pc) | 25–50 guests batch',
    price: 110, unit: 'per_person', veg_type: 'veg',
    badge_bn: 'ইডলি (২ পিস) • মেদু বড়া (১ পিস) • সাম্বার ও নারকেল চাটনি • ফিল্টার কফি / চা | মিষ্টি: কালাকাঁদ বা সন্দেশ (১টি) | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 4,
  },

  // দুপুরের নিরামিষ খাবার (২৫–৫০ জন) — VEG
  {
    id: 'VL-01', department_id: 'food', heading_id: 'food-day_veg_lunch', code: 'VL-01',
    title_bn: 'সাবেকি নিরামিষ থালি (সাধারণ ঘরোয়া)',
    title_hi: 'पारंपरिक शाकाहारी थाली (घरेलू)',
    title_en: 'Classic Homestyle Veg Thali',
    desc_bn: 'গরম ভাত • সোনা মুগ ডাল • ঝুরি আলু ও বেগুন ভাজা • পাঁচমিশালি/পটল-আলু তরকারি • টমেটো-খেজুর চাটনি • পাঁপড় • ১টি মিষ্টি • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'गरम भात • सोना मूंग दाल • झूरी आलू व बैंगन भाजा • मौसमी सब्ज़ी • टमाटर-खजूर चटनी • पापड़ • 1 मिठाई • पानी, नमक, नींबू व सलाद | 25–50 मेहमानों का बैच',
    desc_en: 'Steamed Rice • Sona Moong Dal • Jhuri Aloo & Begun Bhaja • Mix Veg / Potol-Aloo • Tomato-Date Chutney • Papad • 1 Sweet • Water, Salt, Lemon & Salad | 25–50 guests batch',
    price: 150, unit: 'per_person', veg_type: 'veg',
    badge_bn: 'গরম ভাত • সোনা মুগ ডাল • ঝুরি আলু ও বেগুন ভাজা • পাঁচমিশালি/পটল-আলু তরকারি • টমেটো-খেজুর চাটনি • পাঁপড় • ১টি মিষ্টি • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 1,
  },
  {
    id: 'VL-02', department_id: 'food', heading_id: 'food-day_veg_lunch', code: 'VL-02',
    title_bn: 'মাঙ্গলিক বাঙালি নিরামিষ ভোজ (বাঙালি সাত্ত্বিক)',
    title_hi: 'मांगलिक बंगाली सात्विक शाकाहारी भोज',
    title_en: 'Auspicious Bengali Sattvik Veg Feast',
    desc_bn: 'সুগন্ধি ভাত • শুক্তো • ভেজ মুগ ডাল • পটল ও আলু ভাজা • ধোকার ডালনা (বা ছানার ডালনা) • আমের চাটনি • পাঁপড় • মিষ্টি (১টি) • জল ও নুন ও লেবু ও স্যালাড (পেঁয়াজ-রসুন ছাড়া করা যাবে) | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'सुगंधित चावल • शुक्तो • वेज मूंग दाल • परवल-आलू भाजा • धोका/छैना डालना • आम चटनी • पापड़ • 1 मिठाई • पानी, नमक, नींबू व सलाद (बिना प्याज-लहसुन संभव) | 25–50 मेहमानों का बैच',
    desc_en: 'Fragrant Rice • Shukto • Veg Moong Dal • Potol & Aloo Bhaja • Dhokar/Chhanar Dalna • Mango Chutney • Papad • 1 Sweet • Water, Salt, Lemon & Salad (No-onion/garlic option) | 25–50 guests batch',
    price: 180, unit: 'per_person', veg_type: 'veg',
    badge_bn: 'সুগন্ধি ভাত • শুক্তো • ভেজ মুগ ডাল • পটল ও আলু ভাজা • ধোকার ডালনা (বা ছানার ডালনা) • আমের চাটনি • পাঁপড় • মিষ্টি (১টি) • জল ও নুন ও লেবু ও স্যালাড (পেঁয়াজ-রসুন ছাড়া করা যাবে) | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 2,
  },
  {
    id: 'VL-03', department_id: 'food', heading_id: 'food-day_veg_lunch', code: 'VL-03',
    title_bn: 'উত্তর-ভারতীয় নিরামিষ থালি (অবাঙালি ঘরোয়া)',
    title_hi: 'उत्तर भारतीय शाकाहारी थाली (घरेलू)',
    title_en: 'North Indian Homestyle Veg Thali',
    desc_bn: 'জিরা রাইস • তন্দুরি রুটি/ফুলকা (২ পিস) • ডাল তড়কা (বা অড়হর ডাল) • মিক্সড ভেজ • পনির বাটার মসলা (বা মটর পনির) • রায়তা ও আচার ও পাঁপড় • গুলাব জামুন (১টি) • জল ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'जीरा राइस • तंदूरी रोटी/फुल्का (2 पीस) • दाल तड़का • मिक्स वेज • पनीर बटर मसाला • रायता, अचार व पापड़ • गुलाब जामुन (1 पीस) • पानी व सलाद | 25–50 मेहमानों का बैच',
    desc_en: 'Jeera Rice • Tandoori Roti/Phulka (2 pcs) • Dal Tadka • Mixed Veg • Paneer Butter Masala • Raita, Pickle & Papad • Gulab Jamun (1 pc) • Water & Salad | 25–50 guests batch',
    price: 200, unit: 'per_person', veg_type: 'veg',
    badge_bn: 'জিরা রাইস • তন্দুরি রুটি/ফুলকা (২ পিস) • ডাল তড়কা (বা অড়হর ডাল) • মিক্সড ভেজ • পনির বাটার মসলা (বা মটর পনির) • রায়তা ও আচার ও পাঁপড় • গুলাব জামুন (১টি) • জল ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 3,
  },
  {
    id: 'VL-04', department_id: 'food', heading_id: 'food-day_veg_lunch', code: 'VL-04',
    title_bn: 'উৎসব স্পেশাল নিরামিষ প্লেট (স্পেশাল নিরামিষ)',
    title_hi: 'उत्सव स्पेशल शाकाहारी प्लेट',
    title_en: 'Festive Special Pure Veg Plate',
    desc_bn: 'বাসন্তী পোলাও • লুচি (২ পিস) • কাজু-কিশমিশ ছোলার ডাল • আলু পোস্ত • শাহী পনির বা পনির ডালনা • প্লাস্টিক/আমের চাটনি • পাঁপড় • মিষ্টি দই ও ১টি রসগোল্লা • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'बासंती पुलाव • लूची (2 पीस) • काजू-किशमिश चना दाल • आलू पोस्तो • शाही पनीर • चटनी • पापड़ • मीठा दही व 1 रसगुल्ला • पानी, नमक, नींबू व सलाद | 25–50 मेहमानों का बैच',
    desc_en: 'Basanti Pulao • Luchi (2 pcs) • Cashew-Raisin Cholar Dal • Aloo Posto • Shahi Paneer • Chutney • Papad • Mishti Doi & 1 Rosogolla • Water, Salt, Lemon & Salad | 25–50 guests batch',
    price: 230, unit: 'per_person', veg_type: 'veg',
    badge_bn: 'বাসন্তী পোলাও • লুচি (২ পিস) • কাজু-কিশমিশ ছোলার ডাল • আলু পোস্ত • শাহী পনির বা পনির ডালনা • প্লাস্টিক/আমের চাটনি • পাঁপড় • মিষ্টি দই ও ১টি রসগোল্লা • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 4,
  },

  // দুপুরের আমিষ খাবার (২৫–৫০ জন) — NON_VEG
  {
    id: 'NL-01', department_id: 'food', heading_id: 'food-day_nonveg_lunch', code: 'NL-01',
    title_bn: 'ঘরোয়া মাছ-ভাত লাঞ্চ (বাঙালি ক্লাসিক)',
    title_hi: 'घरेलू मछली-भात लंच (बंगाली क्लासिक)',
    title_en: 'Homestyle Fish & Rice Lunch (Bengali Classic)',
    desc_bn: 'গরম ভাত • মুগ/মসুর ডাল • ঝুরি আলু ও বেগুন/পটল ভাজা • ঘরোয়া সবজি • রুই বা কাতলা মাছের কালিয়া / পাতলা ঝোল (১ পিস) • চাটনি • পাঁপড় • ১টি মিষ্টি • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'गरम भात • मूंग/मसूर दाल • झूरी आलू व भाजा • घरेलू सब्ज़ी • रोहू/कतला मछली कालिया या झोल (1 पीस) • चटनी • पापड़ • 1 मिठाई • पानी, नमक, नींबू व सलाद | 25–50 मेहमानों का बैच',
    desc_en: 'Steamed Rice • Moong/Masoor Dal • Jhuri Aloo & Bhaja • Homestyle Veg • Rui/Katla Fish Kalia or Light Curry (1 pc) • Chutney • Papad • 1 Sweet • Water, Salt, Lemon & Salad | 25–50 guests batch',
    price: 220, unit: 'per_person', veg_type: 'nonveg',
    badge_bn: 'গরম ভাত • মুগ/মসুর ডাল • ঝুরি আলু ও বেগুন/পটল ভাজা • ঘরোয়া সবজি • রুই বা কাতলা মাছের কালিয়া / পাতলা ঝোল (১ পিস) • চাটনি • পাঁপড় • ১টি মিষ্টি • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 1,
  },
  {
    id: 'NL-02', department_id: 'food', heading_id: 'food-day_nonveg_lunch', code: 'NL-02',
    title_bn: 'ঘরোয়া চিকেন উৎসব লাঞ্চ (সর্বজনীন)',
    title_hi: 'घरेलू चिकन उत्सव लंच',
    title_en: 'Homestyle Chicken Festive Lunch',
    desc_bn: 'গরম ভাত (বা জিরা রাইস) • ডাল ফোড়ন • আলু ভাজা ও সবজি তরকারি • চিকেন কষা বা ঘরোয়া চিকেন কারি (২ পিস) • চাটনি • পাঁপড় • মিষ্টি দই বা ১টি মিষ্টি • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'गरम भात (या जीरा राइस) • दाल • आलू भाजा व सब्ज़ी • चिकन कषा या घरेलू करी (2 पीस) • चटनी • पापड़ • मीठा दही या 1 मिठाई • पानी, नमक, नींबू व सलाद | 25–50 मेहमानों का बैच',
    desc_en: 'Steamed / Jeera Rice • Dal • Aloo Bhaja & Veg Curry • Chicken Kosha or Homestyle Curry (2 pcs) • Chutney • Papad • Mishti Doi or 1 Sweet • Water, Salt, Lemon & Salad | 25–50 guests batch',
    price: 250, unit: 'per_person', veg_type: 'nonveg',
    badge_bn: 'গরম ভাত (বা জিরা রাইস) • ডাল ফোড়ন • আলু ভাজা ও সবজি তরকারি • চিকেন কষা বা ঘরোয়া চিকেন কারি (২ পিস) • চাটনি • পাঁপড় • মিষ্টি দই বা ১টি মিষ্টি • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 2,
  },
  {
    id: 'NL-03', department_id: 'food', heading_id: 'food-day_nonveg_lunch', code: 'NL-03',
    title_bn: 'মাছ ও চিকেন কম্বো ভোজ (বাঙালি কম্বো)',
    title_hi: 'मछली और चिकन कॉम्बो भोज (बंगाली)',
    title_en: 'Fish & Chicken Combo Feast',
    desc_bn: 'সরু ভাত বা বাসন্তী পোলাও • মাছের মাথার মুগ ডাল • বেগুন/পটল ভাজা • কাতলা মাছের কালিয়া/সর্ষে (১ পিস) • চিকেন কষা (২ পিস) • চাটনি • পাঁপড় • ১টি মিষ্টি ও দই • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'चावल या बासंती पुलाव • मछली सिर मूंग दाल • भाजा • कतला कालिया/सरसों (1 पीस) • चिकन कषा (2 पीस) • चटनी • पापड़ • 1 मिठाई व दही • पानी, नमक, नींबू व सलाद | 25–50 मेहमानों का बैच',
    desc_en: 'Fine Rice or Basanti Pulao • Muri Ghonto / Fish-Head Dal • Bhaja • Katla Kalia/Sorshe (1 pc) • Chicken Kosha (2 pcs) • Chutney • Papad • 1 Sweet & Doi • Water, Salt, Lemon & Salad | 25–50 guests batch',
    price: 290, unit: 'per_person', veg_type: 'nonveg',
    badge_bn: 'সরু ভাত বা বাসন্তী পোলাও • মাছের মাথার মুগ ডাল • বেগুন/পটল ভাজা • কাতলা মাছের কালিয়া/সর্ষে (১ পিস) • চিকেন কষা (২ পিস) • চাটনি • পাঁপড় • ১টি মিষ্টি ও দই • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 3,
  },
  {
    id: 'NL-04', department_id: 'food', heading_id: 'food-day_nonveg_lunch', code: 'NL-04',
    title_bn: 'মাটন-মাছ ঘরোয়া মহাভোজ (স্পেশাল ভোজ)',
    title_hi: 'मटन-मछली घरेलू महाभोज (स्पेशल)',
    title_en: 'Mutton & Fish Grand Homestyle Feast',
    desc_bn: 'গরম ভাত (বা পোলাও) • সোনা মুগ ডাল • ঝুরি আলু ভাজা ও শুক্তো/সবজি • কাতলা বা পাবদা মাছ (১ পিস) • পাঁঠার মাংসের ঝোল / মাটন কষা (২–৩ পিস) • চাটনি • পাঁপড় • মিষ্টি দই ও ১টি মিষ্টি • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    desc_hi: 'गरम भात (या पुलाव) • सोना मूंग दाल • झूरी आलू भाजा व शुक्तो/सब्ज़ी • कतला या पाबदा (1 पीस) • मटन झोल / कषा (2–3 पीस) • चटनी • पापड़ • मीठा दही व 1 मिठाई • पानी, नमक, नींबू व सलाद | 25–50 मेहमानों का बैच',
    desc_en: 'Steamed Rice or Pulao • Sona Moong Dal • Jhuri Aloo & Shukto/Veg • Katla or Pabda Fish (1 pc) • Mutton Jhol / Kosha (2–3 pcs) • Chutney • Papad • Mishti Doi & 1 Sweet • Water, Salt, Lemon & Salad | 25–50 guests batch',
    price: 330, unit: 'per_person', veg_type: 'nonveg',
    badge_bn: 'গরম ভাত (বা পোলাও) • সোনা মুগ ডাল • ঝুরি আলু ভাজা ও শুক্তো/সবজি • কাতলা বা পাবদা মাছ (১ পিস) • পাঁঠার মাংসের ঝোল / মাটন কষা (২–৩ পিস) • চাটনি • পাঁপড় • মিষ্টি দই ও ১টি মিষ্টি • জল ও নুন ও লেবু ও স্যালাড | ২৫–৫০ জনের ব্যাচ',
    is_day_meal: true, is_active: true, sort_order: 4,
  },
];

export const NON_FOOD_ITEMS: RateCardItem[] = [
  // DECOR — Pandal (No hall/venue rental items)
  {
    id: 'DC-03', department_id: 'decor', heading_id: 'decor-pandal', code: 'VD-201',
    title_bn: 'সাবেকি ড্র্যাপারি ও কাপড়ের প্যান্ডেল', title_hi: 'पारंपरिक ड्रेपरी पंडाल', title_en: 'Classic Fabric Drapery Pandal',
    desc_bn: 'মজবুত বাঁশ/লোহার কাঠামো ও কার্পেট ফ্লোরিংসহ', desc_hi: 'मज़बूत फ्रेम व कारपेट फ्लोरिंग सहित', desc_en: 'Sturdy waterproof canopy with pleated curtains & carpet',
    price: 42, unit: 'per_sqft', meta_bn: 'ন্যূনতম ১,০০০ বর্গফুট', is_active: true, sort_order: 1,
  },
  {
    id: 'DC-04', department_id: 'decor', heading_id: 'decor-pandal', code: 'VD-202',
    title_bn: 'রয়্যাল রিসেপশন মঞ্চ ও সোফা সেটআপ', title_hi: 'रॉयल रिसेप्शन स्टेज व सोफा', title_en: 'Royal Reception Stage & Bridal Sofa',
    desc_bn: 'ব্যাকড্রপ আর্চ, কার্পেট ও ভেলভেট রিসেপশন সোফা', desc_hi: 'आर्च बैकड्रॉप व वेलवेट सोफा सहित', desc_en: 'Statement backdrop, warm risers & plush bride-groom sofa',
    price: 38000, unit: 'flat', badge_bn: 'জনপ্রিয়', badge_hi: 'लोकप्रिय', badge_en: 'Popular',
    is_active: true, sort_order: 2,
  },
  // DECOR — Chhadnatola
  {
    id: 'DC-05', department_id: 'decor', heading_id: 'decor-chhadnatola', code: 'VD-301',
    title_bn: 'লাল-সোনালি ট্র্যাডিশনাল ছাদনাতলা', title_hi: 'लाल-सुनहरा पारंपरिक मंडप', title_en: 'Crimson-Gold Traditional Chhadnatola',
    desc_bn: 'কলাগাছ, মঙ্গলঘট, আলপনা পিঁড়ি ও তাজা ফুলের সাজ', desc_hi: 'केले के पत्ते, कलश व ताजे फूलों सहित', desc_en: 'Classic Bengali sacred mandap with fresh marigold & roses',
    price: 32000, unit: 'flat', badge_bn: 'জনপ্রিয়', badge_hi: 'लोकप्रिय', badge_en: 'Popular', is_active: true, sort_order: 1,
  },
  {
    id: 'DC-06', department_id: 'decor', heading_id: 'decor-chhadnatola', code: 'VD-302',
    title_bn: 'গাঁদা ও বেলফুলের গায়ে হলুদ কর্নার', title_hi: 'गेंदा व बेला हल्दी कॉर्नर', title_en: 'Marigold & Jasmine Gaye Holud Corner',
    desc_bn: 'হলুদ-কমলা ঝালর, ছাতা সাজ ও বসার গদি', desc_hi: 'पीली-नारंगी सजावट व बैठने की गद्दी', desc_en: 'Bright sunlit marigold backdrop with festive seating',
    price: 16500, unit: 'flat', is_active: true, sort_order: 2,
  },
  // DECOR — Floral
  {
    id: 'DC-07', department_id: 'decor', heading_id: 'decor-floral', code: 'VD-401',
    title_bn: 'তাজা ফুলের রাজকীয় এন্ট্রি গেট', title_hi: 'ताज़े फूलों का भव्य गेट', title_en: 'Fresh Floral Grand Entrance Gate',
    desc_bn: 'রজনীগন্ধা, অর্কিড ও লাল গোলাপের ঘন গেট সাজ', desc_hi: 'रजनीगंधा, ऑर्किड व गुलाब से सजा गेट', desc_en: 'Fragrant arch gate with seasonal roses & rajnigandha',
    price: 22000, unit: 'flat', is_active: true, sort_order: 1,
  },
  {
    id: 'DC-08', department_id: 'decor', heading_id: 'decor-floral', code: 'VD-402',
    title_bn: 'বাসরঘর ও ফ্লোরাল কার্পেট ওয়াকওয়ে', title_hi: 'फ्लोरल कारपेट वॉकवे व कमरा सजावट', title_en: 'Floral Walkway & Bridal Room Decor',
    desc_bn: 'লাল গোলাপের পাপড়ি ও সুগন্ধি ফুলের সাজ', desc_hi: 'गुलाब की पंखुड़ियों व फूलों से सज्जा', desc_en: 'Petal-lined aisle & fragrant bedroom floral styling',
    price: 12000, unit: 'flat', is_active: true, sort_order: 2,
  },
  // DECOR — Lights
  {
    id: 'DC-09', department_id: 'decor', heading_id: 'decor-lights', code: 'VD-501',
    title_bn: 'চন্দননগর থিম গেট ও ফেয়ারি লাইটিং', title_hi: 'चंदननगर थिम गेट व फेयरी लाइट', title_en: 'Chandannagar Theme Gate & Fairy Lights',
    desc_bn: 'বাড়ি, রাস্তা ও অনুষ্ঠানের সম্মুখভাগে রঙিন আলোর সজ্জা', desc_hi: 'घर व कार्यक्रम स्थल के बाहर आकर्षक लाइटिंग', desc_en: 'Iconic Chandannagar illuminated panels & warm canopy lights',
    price: 26000, unit: 'per_day', is_active: true, sort_order: 1,
  },
  {
    id: 'DC-10', department_id: 'decor', heading_id: 'decor-lights', code: 'VD-502',
    title_bn: 'ওয়ার্ম পারক্যান ও ঝাড়বাতি সেটআপ', title_hi: 'वॉर्म पार्कन व झूमर सेटअप', title_en: 'Warm Uplights & Chandelier Setup',
    desc_bn: 'মঞ্চ ও ডাইনিংয়ের জন্য নরম গোল্ডেন আলোকসজ্জা', desc_hi: 'स्टेज व डाइनिंग के लिए गोल्डन लाइट', desc_en: 'Photogenic warm golden lighting across stage & ceiling',
    price: 14000, unit: 'per_day', is_active: true, sort_order: 2,
  },
  // DECOR — Sound
  {
    id: 'DC-11', department_id: 'decor', heading_id: 'decor-sound', code: 'VD-601',
    title_bn: 'সাউন্ড সিস্টেম ও সানাই অডিও প্যাক', title_hi: 'साउंड सिस्टम व माइक सेटअप', title_en: 'PA Sound System & Wireless Mics',
    desc_bn: '২টি টপ স্পিকার, মিক্সার ও ২টি কর্ডলেস মাইক', desc_hi: 'स्पीकर, मिक्सर व 2 वायरलेस माइक', desc_en: 'Clean indoor/lawn audio with dedicated operator',
    price: 8500, unit: 'per_day', is_active: true, sort_order: 1,
  },
  {
    id: 'DC-12', department_id: 'decor', heading_id: 'decor-sound', code: 'VD-602',
    title_bn: 'সাইলেন্ট জেনারেটর (DG) ব্যাকআপ', title_hi: 'साइलेंट जनरेटर (DG) बैकअप', title_en: 'Silent Diesel Generator Backup (15–30 kVA)',
    desc_bn: 'জ্বালানি ও অপারেটরসহ নিরবচ্ছিন্ন বিদ্যুৎ ব্যাকআপ', desc_hi: 'ऑपरेटर व ईंधन सहित बैकअप', desc_en: 'Continuous power backup for lights, fans & sound',
    price: 12000, unit: 'per_day', is_active: true, sort_order: 2,
  },

  // MAKEUP — Bridal
  {
    id: 'MK-01', department_id: 'makeup', heading_id: 'makeup-bridal', code: 'MK-101',
    title_bn: 'ট্র্যাডিশনাল বাঙালি HD ব্রাইডাল সাজ', title_hi: 'पारंपरिक बंगाली HD दुल्हन मेकअप', title_en: 'Traditional Bengali HD Bridal Makeup',
    desc_bn: 'চন্দন, লাল টিপ, হেয়ারস্টাইল ও বেনারসি ড্রেপিংসহ', desc_hi: 'चंदन, हेयरस्टाइल व साड़ी ड्रेपिंग सहित', desc_en: 'Signature Chandan art, HD base, hair & Benarasi draping',
    price: 14500, unit: 'per_session', badge_bn: 'হোম সার্ভিস আছে', badge_hi: 'होम सर्विस उपलब्ध', badge_en: 'Home Service',
    meta_bn: 'সময়: ৩.৫–৪ ঘণ্টা', is_active: true, sort_order: 1,
  },
  {
    id: 'MK-02', department_id: 'makeup', heading_id: 'makeup-bridal', code: 'MK-102',
    title_bn: 'লাক্সারি এয়ারব্রাশ ব্রাইডাল ও বৌভাত লুক', title_hi: 'एयरब्रश ब्राइडल व रिसेप्शन लुक', title_en: 'Luxury Airbrush Bridal & Reception Look',
    desc_bn: 'দীর্ঘস্থায়ী ওয়াটারপ্রুফ ফিনিশ ও প্রিমিয়াম ল্যাশেস', desc_hi: 'वाटरप्रूफ लॉन्ग-लास्टिंग एयरब्रश मेकअप', desc_en: 'Sweat-proof luminous airbrush finish for evening events',
    price: 19500, unit: 'per_session', badge_bn: 'স্টুডিও', badge_hi: 'स्टूडियो', badge_en: 'Studio',
    meta_bn: 'সময়: ৪ ঘণ্টা', is_active: true, sort_order: 2,
  },
  // MAKEUP — Haldi
  {
    id: 'MK-03', department_id: 'makeup', heading_id: 'makeup-haldi', code: 'MK-201',
    title_bn: 'গায়ে হলুদের ন্যাচারাল সাজ ও ফুলের গহনা', title_hi: 'हल्दी नैचुरल लुक व फूल आभूषण', title_en: 'Gaye Holud Natural Look & Floral Jewellery',
    desc_bn: 'হালকা ডিউই মেকআপ, গাঁদা-বেলফুলের গহনা সেটসহ', desc_hi: 'हल्का मेकअप व फूलों के गहनों का सेट', desc_en: 'Fresh daytime glow paired with handcrafted floral jewels',
    price: 5500, unit: 'per_session', badge_bn: 'হোম সার্ভিস আছে', badge_hi: 'होम सर्विस उपलब्ध', badge_en: 'Home Service',
    is_active: true, sort_order: 1,
  },
  // MAKEUP — Groom
  {
    id: 'MK-04', department_id: 'makeup', heading_id: 'makeup-groom', code: 'MK-301',
    title_bn: 'বরের HD গ্রুমিং ও ধুতি-পাঞ্জাবি সেটিং', title_hi: 'दूल्हे का HD ग्रूमिंग व धोती सेटिंग', title_en: 'Groom HD Grooming & Dhoti Draping',
    desc_bn: 'হেয়ার সেটিং, ন্যাচারাল বেস ও টোপর অ্যাডজাস্টমেন্ট', desc_hi: 'हेयरस्टाइल, नैचुरल बेस व टोपोर सेटिंग', desc_en: 'Subtle camera-ready finish, hair styling & traditional drape',
    price: 4500, unit: 'per_session', badge_bn: 'হোম সার্ভিস আছে', badge_hi: 'होम सर्विस उपलब्ध', badge_en: 'Home Service',
    is_active: true, sort_order: 1,
  },
  // MAKEUP — Family
  {
    id: 'MK-05', department_id: 'makeup', heading_id: 'makeup-family', code: 'MK-401',
    title_bn: 'পরিবারের সদস্যদের পার্টি মেকআপ ও চুল', title_hi: 'परिवार सदस्य पार्टी मेकअप व हेयर', title_en: 'Family Party Makeup & Hair',
    desc_bn: 'মা, দিদি, বোন ও আত্মীয়দের জন্য সহজ-সুন্দর সাজ', desc_hi: 'माँ, बहन व रिश्तेदारों के लिए सरल सुंदर मेकअप', desc_en: 'Elegant natural makeup & classic bun/blowout styling',
    price: 2500, unit: 'per_person', badge_bn: 'হোম সার্ভিস আছে', badge_hi: 'होम सर्विस उपलब्ध', badge_en: 'Home Service',
    meta_bn: 'সময়: ১ ঘণ্টা / জন', is_active: true, sort_order: 1,
  },
  {
    id: 'MK-06', department_id: 'makeup', heading_id: 'makeup-family', code: 'MK-402',
    title_bn: 'পেশাদার শাড়ি ড্রেপিং (বেনারসি / কাঞ্জিভরম)', title_hi: 'साड़ी ड्रेपिंग (बनारसी / कांजीवरम)', title_en: 'Expert Saree Draping',
    desc_bn: 'আটপৌরে, ট্র্যাডিশনাল বা মডার্ন প্লিট ড্রেপিং', desc_hi: 'बंगाली व मॉडर्न स्टाइल ड्रेपिंग', desc_en: 'Neat secure draping for silk & heirloom sarees',
    price: 800, unit: 'per_person', badge_bn: 'হোম সার্ভিস আছে', badge_hi: 'होम सर्विस उपलब्ध', badge_en: 'Home Service',
    is_active: true, sort_order: 2,
  },
  // MAKEUP — Mehendi
  {
    id: 'MK-07', department_id: 'makeup', heading_id: 'makeup-mehendi', code: 'MK-501',
    title_bn: 'ব্রাইডাল অর্গানিক মেহেন্দি (দুই হাত ও পা)', title_hi: 'ब्राइडल ऑर्गेनिक मेहंदी', title_en: 'Full Bridal Organic Mehendi',
    desc_bn: 'গাঢ় রঙের প্রাকৃতিক মেহেন্দি, পোর্ট্রেট ও সূক্ষ্ম নকশা', desc_hi: 'प्राकृतिक मेहंदी व बारीक ब्राइडल डिज़ाइन', desc_en: 'Rich-stain chemical-free bridal henna with motifs',
    price: 5500, unit: 'flat', badge_bn: 'হোম সার্ভিস আছে', badge_hi: 'होम सर्विस उपलब्ध', badge_en: 'Home Service',
    is_active: true, sort_order: 1,
  },
  {
    id: 'MK-08', department_id: 'makeup', heading_id: 'makeup-mehendi', code: 'MK-502',
    title_bn: 'পরিবারের গেস্ট মেহেন্দি ও আলতা-চন্দন', title_hi: 'मेहमान मेहंदी व आलता-चंदन', title_en: 'Family Guest Mehendi & Alta-Chandan',
    desc_bn: 'আরাবিক বা ট্র্যাডিশনাল হাতের নকশা (প্রতিজন)', desc_hi: 'अरबी या पारंपरिक हाथ डिज़ाइन', desc_en: 'Quick intricate guest patterns & festive alta',
    price: 450, unit: 'per_person', badge_bn: 'হোম সার্ভিস আছে', badge_hi: 'होम सर्विस उपलब्ध', badge_en: 'Home Service',
    is_active: true, sort_order: 2,
  },

  // PHOTO — Wedding
  {
    id: 'PH-01', department_id: 'photo', heading_id: 'photo-wedding', code: 'PV-101',
    title_bn: 'ট্র্যাডিশনাল ফটো ও ভিডিও টিম (১ দিন)', title_hi: 'पारंपरिक फोटो व वीडियो टीम', title_en: 'Traditional Photo & Video Team (1 Day)',
    desc_bn: '১ জন ফটোগ্রাফার, ১ জন ভিডিওগ্রাফার ও ফুল এডিট কপি', desc_hi: '1 फोटोग्राफर, 1 वीडियोग्राफर व फुल एडिट', desc_en: 'Complete ritual coverage with color-graded stills & video',
    price: 28000, unit: 'per_day', is_active: true, sort_order: 1,
  },
  {
    id: 'PH-02', department_id: 'photo', heading_id: 'photo-wedding', code: 'PV-102',
    title_bn: 'ক্যান্ডিড + সিনেম্যাটিক কম্বো (বিয়ে ও বৌভাত)', title_hi: 'कैंडिड + सिनेमैटिक कॉम्बो (2 दिन)', title_en: 'Candid + Cinematic Combo (Wedding & Reception)',
    desc_bn: '৪ জনের প্রিমিয়াম টিম, হাইলাইট টিজার ও আনলিমিটেড ছবি', desc_hi: '4 सदस्यों की टीम, टीज़र व अनलिमिटेड फोटो', desc_en: 'Full 2-day storytelling with candid stills & highlight film',
    price: 78000, unit: 'flat', badge_bn: 'ভিডিও আছে', badge_hi: 'वीडियो उपलब्ध', badge_en: 'Has Video',
    video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    is_active: true, sort_order: 2,
  },
  // PHOTO — Pre-wedding
  {
    id: 'PH-03', department_id: 'photo', heading_id: 'photo-prewedding', code: 'PV-201',
    title_bn: 'কলকাতা হেরিটেজ প্রি-ওয়েডিং শ্যুট', title_hi: 'कोलकाता हेरिटेज प्री-वेडिंग शूट', title_en: 'Kolkata Heritage Pre-Wedding Shoot',
    desc_bn: 'মল্লিকঘাট, প্রিন্সেপ ঘাট বা বাগানবাড়িতে ১ দিনের শ্যুট', desc_hi: 'कोलकाता के प्रमुख स्थलों पर 1 दिन का शूट', desc_en: 'Iconic outdoor couple stills + 2-minute teaser video',
    price: 22000, unit: 'per_session', is_active: true, sort_order: 1,
  },
  // PHOTO — Drone
  {
    id: 'PH-04', department_id: 'photo', heading_id: 'photo-drone', code: 'PV-301',
    title_bn: '৪কে ড্রোন ও সিনেম্যাটিক শর্ট ফিল্ম', title_hi: '4K ड्रोन व सिनेमैटिक फिल्म', title_en: '4K Drone Coverage & Cinematic Film',
    desc_bn: 'এরিয়াল শট ও ৩–৫ মিনিটের সিনেম্যাটিক ওয়েডিং টিজার', desc_hi: 'एरियल शॉट्स व 3–5 मिनट का टीज़र', desc_en: 'Licensed aerial venue views with edited highlight film',
    price: 16500, unit: 'per_day', badge_bn: 'ভিডিও আছে', badge_hi: 'वीडियो उपलब्ध', badge_en: 'Has Video',
    video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    is_active: true, sort_order: 1,
  },
  // PHOTO — Album
  {
    id: 'PH-05', department_id: 'photo', heading_id: 'photo-album', code: 'PV-401',
    title_bn: 'ক্যানভেরা প্রিমিয়াম ফটোবুক অ্যালবাম (৪০ পাতা)', title_hi: 'कैनवेरा प्रीमियम फोटोबुक (40 शीट)', title_en: 'Canvera Flush-Mount Album (40 Sheets)',
    desc_bn: 'ভেলভেট বক্সসহ মেটালিক/ম্যাট প্রিন্ট ও ২টি মিনি অ্যালবাম', desc_hi: 'वेलवेट बॉक्स व 2 मिनी एल्बम सहित', desc_en: 'Lay-flat archival print album with protective keepsake box',
    price: 14500, unit: 'per_set', is_active: true, sort_order: 1,
  },
  {
    id: 'PH-06', department_id: 'photo', heading_id: 'photo-album', code: 'PV-402',
    title_bn: 'ডিজাইনড ক্যানভাস ও গ্লাস ফটো ফ্রেম', title_hi: 'डिज़ाइनर कैनवास फोटो फ्रेम', title_en: 'Framed Wedding Canvas Portrait (20×30 in)',
    desc_bn: 'হাই-রেজোলিউশন প্রিন্ট ও সোনালি-কাঠের ফ্রেম', desc_hi: 'हाई-क्वालिटी प्रिंट व गोल्डन फ्रेम', desc_en: 'Ready-to-hang framed centerpiece wedding portrait',
    price: 3200, unit: 'per_piece', is_active: true, sort_order: 2,
  },

  // RITUALS — Priest
  {
    id: 'RT-01', department_id: 'rituals', heading_id: 'rituals-priest', code: 'RT-101',
    title_bn: 'অভিজ্ঞ বাঙালি পুরোহিত (বিয়ে ও বৌভাত)', title_hi: 'अनुभवी बंगाली पुरोहित', title_en: 'Experienced Bengali Priest (Complete Rituals)',
    desc_bn: 'শুভদৃষ্টি, মালাবদল, সাতপাক, যজ্ঞ ও বাংলা অর্থ ব্যাখ্যাসহ', desc_hi: 'मंत्रों के सरल अर्थ व संपूर्ण विधि सहित', desc_en: 'Patient, clear ritual guidance covering every tradition',
    price: 8500, unit: 'flat', badge_bn: 'জনপ্রিয়', badge_hi: 'लोकप्रिय', badge_en: 'Popular', is_active: true, sort_order: 1,
  },
  {
    id: 'RT-02', department_id: 'rituals', heading_id: 'rituals-priest', code: 'RT-102',
    title_bn: 'আইবুড়োভাত ও আশীর্বাদ পূজা পরিচালনা', title_hi: 'आशीर्वाद व गृह पूजा पुरोहित', title_en: 'Ashirbad & Pre-Wedding Puja',
    desc_bn: 'সকালের নান্দীমুখ ও বৃদ্ধিশ্রাদ্ধ পূজাসহ', desc_hi: 'सुबह की पूजा व नांदीमुख सहित', desc_en: 'Traditional morning Nandimukh & blessing rites',
    price: 4500, unit: 'per_session', is_active: true, sort_order: 2,
  },
  // RITUALS — Samagri
  {
    id: 'RT-03', department_id: 'rituals', heading_id: 'rituals-samagri', code: 'RT-201',
    title_bn: 'সম্পূর্ণ বিয়ের সামগ্রী বক্স (A-Z প্যাক)', title_hi: 'संपूर्ण विवाह सामग्री बॉक्स', title_en: 'Complete A-Z Wedding Ritual Samagri Kit',
    desc_bn: 'হোমের কাঠ, ঘি, শোলার মুকুট, কুলো, সিঁদুরকৌটো ও ঘটসহ', desc_hi: 'हवन सामग्री, घी, कलश व सिंदूर सहित', desc_en: 'Packed checklist kit so families miss zero ritual items',
    price: 9800, unit: 'per_set', is_active: true, sort_order: 1,
  },
  {
    id: 'RT-04', department_id: 'rituals', heading_id: 'rituals-samagri', code: 'RT-202',
    title_bn: 'কাঁসা-পিতলের পূজা ও বরণ ডালা সেট', title_hi: 'पीतल-कांसा पूजा व वरण थाली सेट', title_en: 'Brassware Puja & Boron Dala Set',
    desc_bn: 'হাতে আঁকা আলপনা কুলো, প্রদীপ ও সাজানো থালা (ভাড়া/কেনা)', desc_hi: 'हाथ से सजी थाली व पीतल सेट', desc_en: 'Artisanal alpana-painted trays & traditional brassware',
    price: 3800, unit: 'per_set', is_active: true, sort_order: 2,
  },
  // RITUALS — Tatta
  {
    id: 'RT-05', department_id: 'rituals', heading_id: 'rituals-tatta', code: 'RT-301',
    title_bn: 'আর্টিসান তত্ত্ব ট্রে ডেকোরেশন (১০টি ডালা)', title_hi: 'कलात्मक तत्व ट्रे सज्जा (10 ट्रे)', title_en: 'Artisanal Tatta Tray Decoration (Set of 10)',
    desc_bn: 'নেট, ফিতা, ফুল ও নামের ট্যাগসহ রাজকীয় মোড়ক', desc_hi: 'नेट, रिबन, फूल व नाम टैग सहित', desc_en: 'Custom wrapped gifting trays with matching floral ribbons',
    price: 9500, unit: 'per_set', badge_bn: 'জনপ্রিয়', badge_hi: 'लोकप्रिय', badge_en: 'Popular', is_active: true, sort_order: 1,
  },
  // RITUALS — Music
  {
    id: 'RT-06', department_id: 'rituals', heading_id: 'rituals-music', code: 'RT-401',
    title_bn: 'লাইভ সানাই বাদক দল (৩ জন)', title_hi: 'लाइव शहनाई वादक दल (3 कलाकार)', title_en: 'Live Classical Shehnai Trio',
    desc_bn: 'মাঙ্গলিক সুর ও প্রবেশ পর্বে সানাই পরিবেশন (৪ ঘণ্টা)', desc_hi: 'शुभ अवसर पर पारंपरिक शहनाई वादन', desc_en: 'Soulful live shehnai music welcoming wedding guests',
    price: 9500, unit: 'per_session', is_active: true, sort_order: 1,
  },
  {
    id: 'RT-07', department_id: 'rituals', heading_id: 'rituals-music', code: 'RT-402',
    title_bn: 'বাংলার সাবেকি ঢাকি দল (২ জন)', title_hi: 'बंगाली पारंपरिक ढाकी दल', title_en: 'Traditional Bengali Dhaki Pair',
    desc_bn: 'বরণ, বরের প্রবেশ ও বিয়ের আসরে জমজমাট ঢাক', desc_hi: 'स्वागत व बारात के लिए पारंपरिक ढाक', desc_en: 'Energetic festive drums for baraat & bridal welcome',
    price: 6500, unit: 'per_session', is_active: true, sort_order: 2,
  },

  // OTHERS — Cards
  {
    id: 'OT-01', department_id: 'others', heading_id: 'others-cards', code: 'OT-101',
    title_bn: 'সাবেকি সোনালি-লাল নিমন্ত্রণ পত্র (প্রিন্টেড)', title_hi: 'पारंपरिक लाल-सुनहरा कार्ड', title_en: 'Classic Crimson-Gold Printed Wedding Card',
    desc_bn: 'ডিজিটাল ই-কার্ড ফ্রি ও খামসহ প্রিমিয়াম ম্যাট বোর্ড', desc_hi: 'ई-कार्ड फ्री व लिफ़ाफ़े सहित प्रिंटेड कार्ड', desc_en: 'Foil-stamped wedding invite with complimentary e-card',
    price: 65, unit: 'per_piece', meta_bn: 'ন্যূনতম ১০০ পিচ', is_active: true, sort_order: 1,
  },
  // OTHERS — Cars
  {
    id: 'OT-02', department_id: 'others', heading_id: 'others-cars', code: 'OT-201',
    title_bn: 'ফুল সাজানো বরের এসি সিডান গাড়ি', title_hi: 'फूलों से सजी दूल्हे की एसी कार', title_en: 'Decorated Groom AC Sedan (8 Hrs)',
    desc_bn: 'তাজা ফুলের বোকে ও চালকসহ ৮ ঘণ্টার প্যাকেজ', desc_hi: 'फूल सज्जा व ड्राइवर सहित 8 घंटे', desc_en: 'Chauffeured luxury sedan dressed in fresh floral garlands',
    price: 7500, unit: 'per_day', is_active: true, sort_order: 1,
  },
  {
    id: 'OT-03', department_id: 'others', heading_id: 'others-cars', code: 'OT-202',
    title_bn: 'অতিথিদের এসি ট্র্যাভেলার (১৭–২০ সিট)', title_hi: 'मेहमान एसी ट्रैवलर (17–20 सीट)', title_en: 'Guest AC Tempo Traveller (17–20 Seats)',
    desc_bn: 'স্টেশন/বিমানবন্দর থেকে অনুষ্ঠানস্থল পর্যন্ত যাতায়াত সুবিধা', desc_hi: 'कार्यक्रम स्थल तक आसान आने-जाने के लिए', desc_en: 'Comfortable group transfers across Kolkata',
    price: 6500, unit: 'per_day', is_active: true, sort_order: 2,
  },
  // OTHERS — Staff
  {
    id: 'OT-04', department_id: 'others', heading_id: 'others-staff', code: 'OT-301',
    title_bn: 'ইউনিফর্মড অতিথি আপ্যায়ন ও ব্যাচ কর্মী', title_hi: 'यूनिफॉर्म में अतिथि स्वागत स्टाफ', title_en: 'Uniformed Hospitality & Welcome Staff',
    desc_bn: 'স্বাগতম জানানো, বসার ব্যবস্থা ও তদারকি (প্রতিজন/শিফট)', desc_hi: 'स्वागत व व्यवस्था के लिए प्रशिक्षित स्टाफ', desc_en: 'Courteous Shubhokkhon-badged hosts for smooth guest care',
    price: 1200, unit: 'per_person', is_active: true, sort_order: 1,
  },
  // OTHERS — Packages
  {
    id: 'OT-05', department_id: 'others', heading_id: 'others-packages', code: 'PK-601',
    title_bn: 'সাবেকি কমপ্লিট বিয়ে প্যাকেজ (১৫০ জন)', title_hi: 'साधारण संपूर्ण विवाह पैकेज (150 मेहमान)', title_en: 'Classic Complete Wedding Package (150 Guests)',
    desc_bn: 'ক্যাটারিং, ছাদনাতলা, ফুল, আলো, পুরোহিত ও বেসিক ফটো-ভিডিও', desc_hi: 'कैटरिंग, मंडप, फूल, लाइट, पुरोहित व फोटो', desc_en: 'All-in-one intimate wedding under the Shubhokkhon banner',
    price: 235000, unit: 'flat', badge_bn: 'জনপ্রিয়', badge_hi: 'लोकप्रिय', badge_en: 'Popular', is_active: true, sort_order: 1,
  },
  {
    id: 'OT-06', department_id: 'others', heading_id: 'others-packages', code: 'PK-602',
    title_bn: 'মিডিয়াম কমপ্লিট বিয়েবাড়ি কম্বো (২০০ জন)', title_hi: 'मध्यम संपूर्ण विवाह कॉम्बो (200 मेहमान)', title_en: 'Medium Complete Wedding Combo (200 Guests)',
    desc_bn: 'প্রিমিয়াম ক্যাটারিং, মঞ্চ, ব্রাইডাল মেকআপ, ক্যান্ডিড ফটো ও পুরোহিত', desc_hi: 'प्रीमियम कैटरिंग, स्टेज, मेकअप, फोटो व पुरोहित', desc_en: 'Balanced mid-tier package covering every wedding need',
    price: 360000, unit: 'flat', badge_bn: 'বেস্ট ভ্যালু', badge_hi: 'बेस्ट वैल्यू', badge_en: 'Best Value', is_active: true, sort_order: 2,
  },
  {
    id: 'OT-07', department_id: 'others', heading_id: 'others-packages', code: 'PK-603',
    title_bn: 'গ্র্যান্ড রয়্যাল বিয়ে কম্বো (৩৫০ জন)', title_hi: 'भव्य रॉयल विवाह कॉम्बो (350 मेहमान)', title_en: 'Grand Royal Wedding Combo (350 Guests)',
    desc_bn: 'রাজকীয় সাজ ও ব্যবস্থাপনা, লাক্সারি ক্যাটারিং, ড্রোন ভিডিও, এয়ারব্রাশ সাজ ও তত্ত্ব সজ্জা', desc_hi: 'शाही सजावट व व्यवस्था, भोजन, ड्रोन, मेकअप व तत्व सज्जा', desc_en: 'Full-scale royal Kolkata wedding decor & catering managed end-to-end',
    price: 685000, unit: 'flat', badge_bn: 'প্রিমিয়াম', badge_hi: 'प्रीमियम', badge_en: 'Royal', is_active: true, sort_order: 3,
  },
];

export const OCCASION_OPTIONS = [
  'বিয়ে',
  'জন্মদিন',
  'অন্নপ্রাশন',
  'বিবাহবার্ষিকী',
  'শ্রাদ্ধ',
  'গৃহপ্রবেশ',
  'ঘরোয়া অনুষ্ঠান',
] as const;

export const KOLKATA_AREA_GROUPS: { label_bn: string; areas: string[] }[] = [
  {
    label_bn: 'উত্তর কলকাতা',
    areas: ['শ্যামবাজার', 'বাগবাজার', 'শোভাবাজার', 'হাতিবাগান', 'দমদম', 'নাগেরবাজার', 'বারানগর', 'সোদপুর', 'ব্যারাকপুর', 'বারাসাত'],
  },
  {
    label_bn: 'মধ্য কলকাতা',
    areas: ['কলেজ স্ট্রিট', 'শিয়ালদহ', 'মৌলালি', 'পার্ক স্ট্রিট', 'এন্টালি', 'মানিকতলা', 'কাঁকুড়গাছি', 'উল্টোডাঙা'],
  },
  {
    label_bn: 'দক্ষিণ কলকাতা',
    areas: ['বালিগঞ্জ', 'গড়িয়াহাট', 'ভবানীপুর', 'রাসবিহারী', 'কালীঘাট', 'যাদবপুর', 'টালিগঞ্জ', 'গড়িয়া', 'পাটুলি', 'বেহালা', 'ঠাকুরপুকুর', 'বারুইপুর', 'সোনারপুর'],
  },
  {
    label_bn: 'সংলগ্ন / ইস্ট-ওয়েস্ট',
    areas: ['সল্টলেক', 'নিউটাউন', 'রাজারহাট', 'কেষ্টপুর', 'হাওড়া', 'শিবপুর', 'শ্রীরামপুর', 'উত্তরপাড়া'],
  },
];

export function isShraddhaFoodItem(item: Pick<RateCardItem, 'id' | 'code' | 'heading_id'>): boolean {
  return (
    item.heading_id === 'food-shraddha_veg' ||
    /^SR-\d+/i.test(String(item.code || item.id))
  );
}

export function isShraddhaDecorItem(item: Pick<RateCardItem, 'id' | 'code' | 'heading_id'>): boolean {
  return (
    item.heading_id === 'decor-shraddha_white' ||
    /^SD-\d+/i.test(String(item.code || item.id))
  );
}

export function isCakeItem(item: Pick<RateCardItem, 'id' | 'code' | 'heading_id' | 'department_id'>): boolean {
  return (
    item.heading_id === 'cake_balloon-cakes' ||
    (item.department_id === 'cake_balloon' && /^CK-\d+/i.test(String(item.code || ''))) ||
    /^CAKE-\d+/i.test(String(item.id || ''))
  );
}

export const SHRADDHA_FOOD_ITEMS: RateCardItem[] = [
  { id: 'SR-01', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-01', title_bn: 'সাবেকি শুক্তো (ঘি-বড়ি)', title_hi: 'पारंपरिक शुक्तो', title_en: 'Classic Bengali Shukto', desc_bn: 'পেঁয়াজ-রসুন ছাড়া সাত্ত্বিক নিরামিষ শুক্তো', desc_hi: 'बिना प्याज-लहसुन शुक्तो', desc_en: 'No onion-garlic satvik shukto', price: 32, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 1 },
  { id: 'SR-02', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-02', title_bn: 'ঝুরি আলুভাজা (বাদামসহ)', title_hi: 'झूरी आलू भाजा', title_en: 'Crispy Jhuri Aloo Bhaja', desc_bn: 'মচমচে ঝুরি আলু ও ভাজা চিনা বাদাম', desc_hi: 'कुरकुरा झूरी आलू भाजा', desc_en: 'Crisp shoestring potato with peanuts', price: 18, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 2 },
  { id: 'SR-03', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-03', title_bn: 'গোল আলুভাজা (সাত্ত্বিক)', title_hi: 'गोल आलू भाजा', title_en: 'Classic Round Aloo Bhaja', desc_bn: 'হালকা লবণ-হলুদে ভাজা গোল আলু', desc_hi: 'हल्के नमक-हल्दी में तला आलू', desc_en: 'Lightly spiced round potato crisps', price: 15, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 3 },
  { id: 'SR-04', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-04', title_bn: 'কড়াইশুঁটির কচুরি (২ পিস)', title_hi: 'मटर कचौड़ी (2 पीस)', title_en: 'Peas Kochuri (2 pcs)', desc_bn: 'হিং ও মশলা দিয়ে ভরা কড়াইশুঁটির কচুরি', desc_hi: 'मटर भरवा कचौड़ी', desc_en: 'Stuffed green peas flatbread', price: 28, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 4 },
  { id: 'SR-05', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-05', title_bn: 'সাদা লুচি (৪ পিস)', title_hi: 'सादा लूची (4 पीस)', title_en: 'Soft Plain Luchi (4 pcs)', desc_bn: 'গরম ও নরম সাবেকি লুচি', desc_hi: 'गरम नरम लूची', desc_en: 'Classic fluffy Bengali luchi', price: 24, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 5 },
  { id: 'SR-06', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-06', title_bn: 'গোবিন্দভোগ / সরু সাদা ভাত', title_hi: 'गरम सादा भात', title_en: 'Steamed Fine White Rice', desc_bn: 'ঝরঝরে সরু চালের গরম ভাত', desc_hi: 'खिले हुए सफेद चावल', desc_en: 'Fluffy steamed fine rice', price: 25, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 6 },
  { id: 'SR-07', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-07', title_bn: 'ভাজা সোনা মুগডাল', title_hi: 'भुनी सोना मूंग दाल', title_en: 'Roasted Sona Moong Dal', desc_bn: 'কাজু-কিশমিশ ও ঘি ফোড়নে ভাজা মুগডাল', desc_hi: 'घी व काजू-किशमिश के साथ मूंग दाल', desc_en: 'Aromatic roasted moong dal with ghee', price: 28, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 7 },
  { id: 'SR-08', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-08', title_bn: 'ধোকার ডালনা (নিরামিষ)', title_hi: 'धोका डालना (शाकाहारी)', title_en: 'Dhokar Dalna (Pure Veg)', desc_bn: 'ছোলার ডালের বড়া দিয়ে ঘরোয়া ডালনা', desc_hi: 'चने की दाल की बढ़ी डालना', desc_en: 'Savory lentil cakes in mild gravy', price: 38, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 8 },
  { id: 'SR-09', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-09', title_bn: 'ছানার ডালনা (পেঁয়াজ-রসুন ছাড়া)', title_hi: 'छैना डालना (सात्विक)', title_en: 'Chhanar Dalna (Satvik)', desc_bn: 'নরম ছানার কোফতা ও আলু দিয়ে ডালনা', desc_hi: 'ताजे छैने की डालना', desc_en: 'Fresh paneer dumplings in light gravy', price: 45, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 9 },
  { id: 'SR-10', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-10', title_bn: 'আলু-পটলের ডালনা', title_hi: 'आलू-परवल डालना', title_en: 'Aloo-Potol Dalna', desc_bn: 'ভাজা পটল ও আলু দিয়ে মাখা-মাখা তরকারি', desc_hi: 'भुना परवल व आलू की सब्ज़ी', desc_en: 'Classic pointed gourd & potato curry', price: 34, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 10 },
  { id: 'SR-11', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-11', title_bn: 'আমের / টমেটো চাটনি ও পাঁপড়', title_hi: 'आम/टमाटर चटनी व पापड़', title_en: 'Sweet Chutney & Papad', desc_bn: 'খেজুর-আমসত্ত্ব চাটনি ও ভাজা পাঁপড়', desc_hi: 'खजूर-आम चटनी व पापड़', desc_en: 'Traditional Bengali sweet chutney & papad', price: 18, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 11 },
  { id: 'SR-12', department_id: 'food', heading_id: 'food-shraddha_veg', code: 'SR-12', title_bn: 'শ্রাদ্ধ ফলাহার প্লেট (দই-চিঁড়ে-ফল)', title_hi: 'श्राद्ध फलाहार प्लेट', title_en: 'Shraddha Falahar Plate (Curd & Fruits)', desc_bn: 'চিঁড়ে, টক/মিষ্টি দই, কলা, শসা, আপেল, সন্দেশ ও বাতাসা', desc_hi: 'चिवड़ा, दही, मौसमी फल, संदेश व बताशा', desc_en: 'Flattened rice, curd, seasonal fruits & sandesh', price: 110, unit: 'per_plate', veg_type: 'veg', is_active: true, sort_order: 12 },
];

export const SHRADDHA_DECOR_ITEMS: RateCardItem[] = [
  { id: 'SD-01', department_id: 'decor', heading_id: 'decor-shraddha_white', code: 'SD-01', title_bn: 'সাদা ড্র্যাপারি শ্রাদ্ধ প্যান্ডেল', title_hi: 'सफेद कपड़ा श्राद्ध पंडाल', title_en: 'White Drapery Shraddha Pandal', desc_bn: 'শান্ত সাদা কাপড়ের ছাদ ও সাইড ওয়াল প্যান্ডেল', desc_hi: 'सादा सफेद कपड़े का पंडाल', desc_en: 'Serene all-white fabric pandal setup', price: 36, unit: 'per_sqft', meta_bn: 'ন্যূনতম ৮০০ বর্গফুট', is_active: true, sort_order: 1 },
  { id: 'SD-02', department_id: 'decor', heading_id: 'decor-shraddha_white', code: 'SD-02', title_bn: 'সাদা ফুলের ছবির বেদি ও ব্যাকড্রপ', title_hi: 'सफेद फूलों की स्मृति वेदी', title_en: 'White Floral Memorial Backdrop', desc_bn: 'রজনীগন্ধা, সাদা গোলাপ ও দোপাটিতে সাজানো বেদি', desc_hi: 'रजनीगंधा व सफेद गुलाब की वेदी', desc_en: 'Rajnigandha & white rose portrait altar', price: 8500, unit: 'flat', is_active: true, sort_order: 2 },
  { id: 'SD-03', department_id: 'decor', heading_id: 'decor-shraddha_white', code: 'SD-03', title_bn: 'সাদা ফুলে ছবির ফ্রেম ও মালা সাজ', title_hi: 'सफेद फूल फ्रेम व माला', title_en: 'White Floral Frame & Garland', desc_bn: 'ফটোর চারপাশে সতেজ রজনীগন্ধা ও মালা', desc_hi: 'फोटो फ्रेम हेतु ताजी सफेद माला', desc_en: 'Fresh white jasmine/rajnigandha garland', price: 1800, unit: 'flat', is_active: true, sort_order: 3 },
  { id: 'SD-04', department_id: 'decor', heading_id: 'decor-shraddha_white', code: 'SD-04', title_bn: 'সাদা কাপড় মোড়া চেয়ার ও টেবিল সেট (প্রতি সেট)', title_hi: 'सफेद कवर कुर्सी-टेबल सेट', title_en: 'White-Draped Chair & Table Set', desc_bn: '১টি টেবিল ও ৬টি সাদা কভারযুক্ত চেয়ার', desc_hi: '1 टेबल व 6 सफेद कवर कुर्सियाँ', desc_en: '1 draped table with 6 covered chairs', price: 650, unit: 'per_set', is_active: true, sort_order: 4 },
  { id: 'SD-05', department_id: 'decor', heading_id: 'decor-shraddha_white', code: 'SD-05', title_bn: 'ম্যাট সাদা ও ক্রিম কার্পেট ফ্লোরিং', title_hi: 'सफेद व क्रीम कारपेट', title_en: 'Soft White/Cream Carpet Flooring', desc_bn: 'বসার ও পূজার স্থানের পরিচ্ছন্ন কার্পেট', desc_hi: 'पूजा व बैठक हेतु साफ कारपेट', desc_en: 'Clean light carpet for seating & puja', price: 14, unit: 'per_sqft', is_active: true, sort_order: 5 },
  { id: 'SD-06', department_id: 'decor', heading_id: 'decor-shraddha_white', code: 'SD-06', title_bn: 'হালকা সাদা LED আলো ও স্ট্যান্ড ফ্যান সেট', title_hi: 'सफेद लाइट व स्टैंड फैन', title_en: 'Warm White LED & Pedestal Fans', desc_bn: 'শান্ত আলোকসজ্জা ও ৪টি স্ট্যান্ড ফ্যান', desc_hi: 'सौम्य रोशनी व 4 पंखे', desc_en: 'Gentle white lighting with 4 fans', price: 5500, unit: 'per_day', is_active: true, sort_order: 6 },
  { id: 'SD-07', department_id: 'decor', heading_id: 'decor-shraddha_white', code: 'SD-07', title_bn: 'মাইক ও শান্ত ভজন/কীর্তন সাউন্ড সেটআপ', title_hi: 'माइक व भजन साउंड सिस्टम', title_en: 'Mic & Soft Bhajan Audio Setup', desc_bn: '২টি স্পিকার, ১টি মাইক ও অপারেটর', desc_hi: '2 स्पीकर व 1 माइक ऑपरेटर सहित', desc_en: 'Clarity audio setup for prayers & bhajans', price: 4500, unit: 'per_day', is_active: true, sort_order: 7 },
];

export const BALLOON_DECOR_ITEMS: RateCardItem[] = [
  { id: 'BL-01', department_id: 'cake_balloon', heading_id: 'cake_balloon-balloon_decor', code: 'BL-01', title_bn: 'হোম বার্থডে বেলুন ব্যাকড্রপ (ক্লাসিক)', title_hi: 'होम बर्थडे बैलून बैकड्रॉप', title_en: 'Home Birthday Balloon Backdrop', desc_bn: '১০০+ মেটালিক বেলুন, হ্যাপি বার্থডে ফয়েল ও রিবন', desc_hi: '100+ मेटैलिक बैलून व फॉयल बैनर', desc_en: '100+ metallic balloons with foil banner', price: 2499, unit: 'flat', badge_bn: 'জনপ্রিয়', is_active: true, sort_order: 1 },
  { id: 'BL-02', department_id: 'cake_balloon', heading_id: 'cake_balloon-balloon_decor', code: 'BL-02', title_bn: 'প্যাস্টেল অর্গানিক বেলুন আর্চ ও রিং', title_hi: 'पेस्टल बैलून आर्च व रिंग', title_en: 'Pastel Organic Balloon Ring Arch', desc_bn: 'গোল্ডেন রিং স্ট্যান্ড, প্যাস্টেল বেলুন ও নিয়ন লাইট', desc_hi: 'गोल्डन रिंग, पेस्टल बैलून व नियॉन लाइट', desc_en: 'Ring stand with pastel garland & LED script', price: 4999, unit: 'flat', is_active: true, sort_order: 2 },
  { id: 'BL-03', department_id: 'cake_balloon', heading_id: 'cake_balloon-balloon_decor', code: 'BL-03', title_bn: 'কিডস থিম বেলুন ডেকোরেশন (জঙ্গল/ইউনিকর্ন)', title_hi: 'किड्स थीम बैलून डेकोरेशन', title_en: 'Kids Theme Balloon Setup (Jungle/Unicorn)', desc_bn: 'থিম কাটআউট, ফয়েল ক্যারেক্টার ও ২০০ বেলুন আর্চ', desc_hi: 'थीम कटआउट व 200 बैलून आर्च', desc_en: 'Character cutouts & 200-balloon theme arch', price: 6500, unit: 'flat', is_active: true, sort_order: 3 },
  { id: 'BL-04', department_id: 'cake_balloon', heading_id: 'cake_balloon-balloon_decor', code: 'BL-04', title_bn: 'বিবাহবার্ষিকী রোমান্টিক রুম ও বেলুন সাজ', title_hi: 'एनिवर्सरी रोमांटिक बैलून सज्जा', title_en: 'Anniversary Romantic Room Balloon Decor', desc_bn: 'লাল-সাদা হিলিয়াম লুক বেলুন, গোলাপ পাপড়ি ও ফেয়ারি লাইট', desc_hi: 'लाल-सफेद बैलून, गुलाब पंखुड़ियाँ व लाइट्स', desc_en: 'Red-white ceiling balloons, petals & fairy lights', price: 3200, unit: 'flat', is_active: true, sort_order: 4 },
  { id: 'BL-05', department_id: 'cake_balloon', heading_id: 'cake_balloon-balloon_decor', code: 'BL-05', title_bn: 'অন্নপ্রাশন প্যাস্টেল ও ট্র্যাডিশনাল বেলুন মঞ্চ', title_hi: 'अन्नप्राशन बैलून व स्टेज सज्जा', title_en: 'Annaprashan Pastel & Floral Balloon Stage', desc_bn: 'শিশুর নাম ব্যানার, ফ্লোরাল বেলুন ও বসার সাজ', desc_hi: 'नाम बैनर व फ्लोरल बैलून मंच', desc_en: 'Baby name backdrop with pastel balloons', price: 5800, unit: 'flat', is_active: true, sort_order: 5 },
  { id: 'BL-06', department_id: 'cake_balloon', heading_id: 'cake_balloon-balloon_decor', code: 'BL-06', title_bn: 'সিলিং বেলুন ও ফটো-রিবন (৫০টি)', title_hi: 'सीलिंग बैलून व फोटो रिबन', title_en: 'Ceiling Balloons with Photo Ribbons (50)', desc_bn: 'ঘরের ছাদে ঝুলন্ত বেলুন ও ছবি লাগানোর ফিতা', desc_hi: 'छत के लिए 50 बैलून व फोटो रिबन', desc_en: 'Hanging ceiling balloons with ribbon strings', price: 1499, unit: 'per_set', is_active: true, sort_order: 6 },
  { id: 'BL-07', department_id: 'cake_balloon', heading_id: 'cake_balloon-balloon_decor', code: 'BL-07', title_bn: 'ওয়েলকাম বেলুন গেট (ফ্রি-স্ট্যান্ডিং)', title_hi: 'वेलकम बैलून गेट', title_en: 'Free-Standing Balloon Welcome Gate', desc_bn: 'দরজার সামনে ডাবল পিলার রঙিন বেলুন আর্চ', desc_hi: 'प्रवेश द्वार के लिए बैलून आर्च', desc_en: 'Double-pillar colorful entrance balloon arch', price: 2200, unit: 'flat', is_active: true, sort_order: 7 },
];

export const CAKE_ITEMS: RateCardItem[] = [
  { id: 'CAKE-01', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-01', title_bn: 'ক্লাসিক ভ্যানিলা ফ্রেশ ক্রিম কেক', title_hi: 'क्लासिक वैनिला केक', title_en: 'Classic Vanilla Fresh Cream Cake', desc_bn: 'হালকা ভ্যানিলা স্পঞ্জ ও সিল্কি ক্রিম', desc_hi: 'मुलायम वैनिला स्पंज व क्रीम', desc_en: 'Soft vanilla sponge with fresh cream', price: 450, unit: 'flat', meta_bn: '১ পাউন্ড (৪৫০ গ্রাম)', is_active: true, sort_order: 1 },
  { id: 'CAKE-02', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-02', title_bn: 'রিচ চকলেট ট্রাফল কেক', title_hi: 'रिच चॉकलेट ट्रफल केक', title_en: 'Rich Chocolate Truffle Cake', desc_bn: 'ডার্ক চকলেট গানাশে ও ময়েস্ট স্পঞ্জ', desc_hi: 'डार्क चॉकलेट गनाश केक', desc_en: 'Decadent dark chocolate ganache cake', price: 600, unit: 'flat', meta_bn: '১ পাউন্ড (৪৫০ গ্রাম)', badge_bn: 'জনপ্রিয়', is_active: true, sort_order: 2 },
  { id: 'CAKE-03', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-03', title_bn: 'ব্ল্যাক ফরেস্ট চেরি কেক', title_hi: 'ब्लैक फॉरेस्ट केक', title_en: 'Black Forest Cherry Cake', desc_bn: 'চকলেট শেভিং, চেরি ও হুইপড ক্রিম', desc_hi: 'चॉकलेट व चेरी ब्लैक फॉरेस्ट', desc_en: 'Classic cherries, cream & chocolate flakes', price: 550, unit: 'flat', meta_bn: '১ পাউন্ড (৪৫০ গ্রাম)', is_active: true, sort_order: 3 },
  { id: 'CAKE-04', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-04', title_bn: 'বাটারস্কচ প্রালিন ক্রাঞ্চ কেক', title_hi: 'बटरस्कॉच क्रंच केक', title_en: 'Butterscotch Praline Crunch Cake', desc_bn: 'ক্যারামেল ক্রাঞ্চ ও বাটারস্কচ ক্রিম', desc_hi: 'कैरामेल क्रंच बटरस्कॉच', desc_en: 'Caramelized nut crunch & rich cream', price: 520, unit: 'flat', meta_bn: '১ পাউন্ড (৪৫০ গ্রাম)', is_active: true, sort_order: 4 },
  { id: 'CAKE-05', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-05', title_bn: 'রেড ভেলভেট ক্রিম চিজ কেক', title_hi: 'रेड वेलवेट केक', title_en: 'Red Velvet Cream Cheese Cake', desc_bn: 'মসৃণ ক্রিম চিজ লেয়ারসহ রেড ভেলভেট', desc_hi: 'क्रीम चीज़ रेड वेलवेट', desc_en: 'Velvety cocoa sponge with cream cheese', price: 750, unit: 'flat', meta_bn: '১ পাউন্ড (৪৫০ গ্রাম)', is_active: true, sort_order: 5 },
  { id: 'CAKE-06', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-06', title_bn: 'তাজা আনারস (পাইনঅ্যাপল) কেক', title_hi: 'पाइनएप्पल केक', title_en: 'Fresh Pineapple Cake', desc_bn: 'জ্যুসি আনারস চাঙ্কস ও নরম স্পঞ্জ', desc_hi: 'रसीले अनानास वाला केक', desc_en: 'Light sponge layered with pineapple chunks', price: 480, unit: 'flat', meta_bn: '১ পাউন্ড (৪৫০ গ্রাম)', is_active: true, sort_order: 6 },
  { id: 'CAKE-07', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-07', title_bn: 'রসমালাই ফিউশন কেক', title_hi: 'रसमलाई फ्यूजन केक', title_en: 'Rasmalai Fusion Cake', desc_bn: 'কেশর-এলাচ রসমালাই ও পেস্তা সাজ', desc_hi: 'केसर रसमलाई व पिस्ता केक', desc_en: 'Saffron cardamom rasmalai layered cake', price: 820, unit: 'flat', meta_bn: '১ পাউন্ড (৪৫০ গ্রাম)', is_active: true, sort_order: 7 },
  { id: 'CAKE-08', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-08', title_bn: 'ফটো প্রিন্ট কাস্টম কেক', title_hi: 'फोटो प्रिंट केक', title_en: 'Edible Photo Print Custom Cake', desc_bn: 'পছন্দের ছবি ও ফ্লেভারসহ এডিবল প্রিন্ট', desc_hi: 'पसंदीदा फोटो प्रिंट वाला केक', desc_en: 'Personalized edible photo top (any flavor)', price: 950, unit: 'flat', meta_bn: '১.৫ পাউন্ড (৬৭৫ গ্রাম)', is_active: true, sort_order: 8 },
  { id: 'CAKE-09', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-09', title_bn: 'কিডস থিম ফন্ড্যান্ট কেক', title_hi: 'किड्स थीम फॉन्डेंट केक', title_en: 'Kids Theme Fondant Cake', desc_bn: 'কার্টুন/অন্নপ্রাশন থিমের ২ পাউন্ড কেক', desc_hi: 'कार्टून या थीम 2 पाउंड केक', desc_en: 'Handcrafted theme topper cake', price: 1650, unit: 'flat', meta_bn: '২ পাউন্ড (৯০০ গ্রাম)', is_active: true, sort_order: 9 },
  { id: 'CAKE-10', department_id: 'cake_balloon', heading_id: 'cake_balloon-cakes', code: 'CK-10', title_bn: 'টু-টিয়ার সেলিব্রেশন কেক (বিবাহবার্ষিকী/অন্নপ্রাশন)', title_hi: 'टू-टियर सेलिब्रेशन केक', title_en: 'Two-Tier Celebration Cake', desc_bn: '৩ পাউন্ডের গ্র্যান্ড ডাবল লেয়ার কেক', desc_hi: '3 पाउंड का ग्रैंड डबल टियर केक', desc_en: 'Elegant double-tier centerpiece cake', price: 2400, unit: 'flat', meta_bn: '৩ পাউন্ড (১.৩৫ কেজি)', badge_bn: 'প্রিমিয়াম', is_active: true, sort_order: 10 },
];

export function buildDefaultDynamicCatalog(): DynamicCatalogState {
  return {
    departments: DEMO_DEPARTMENTS,
    headings: DEMO_HEADINGS,
    items: [
      ...DAY_MEAL_PACKAGES,
      ...READY_MADE_PLATES,
      ...FOOD_ITEMS,
      ...SHRADDHA_FOOD_ITEMS,
      ...NON_FOOD_ITEMS,
      ...SHRADDHA_DECOR_ITEMS,
      ...BALLOON_DECOR_ITEMS,
      ...CAKE_ITEMS,
    ],
    fishMatrix: DEFAULT_FISH_MATRIX,
    defaultInclusions: DEFAULT_INCLUSIONS,
    lastSavedIST: getNowISTTimestamp(),
  };
}

function mapHeadingToLegacyCourse(headingId: string): MenuCourseKey {
  if (headingId.includes('evening_starters')) return 'starters';
  if (headingId.includes('default_inclusions')) return 'salads';
  if (headingId.includes('rice_pulao') || headingId.includes('breads')) return 'rice_breads';
  if (
    headingId.includes('dal') ||
    headingId.includes('paneer') ||
    headingId.includes('kofta') ||
    headingId.includes('special_veg') ||
    headingId.includes('chana_stuffed')
  ) {
    return 'dal_veg';
  }
  if (headingId.includes('mutton') || headingId.includes('chicken') || headingId.includes('egg')) {
    return 'fish_meat';
  }
  if (headingId.includes('chutney') || headingId.includes('papad')) return 'chutney_papad';
  if (headingId.includes('sweets') || headingId.includes('desserts')) return 'desserts';
  if (headingId.includes('paan')) return 'paan_refreshers';
  if (headingId.includes('south_indian') || headingId.includes('noodles_pasta')) {
    return 'live_counters';
  }
  return 'dal_veg';
}

export function convertDynamicFoodToMenuItems(catalog: DynamicCatalogState): MenuItem[] {
  return catalog.items
    .filter((i) => i.department_id === 'food' && i.is_active && !isDayMealItem(i))
    .map((i) => ({
      id: i.id,
      course: mapHeadingToLegacyCourse(i.heading_id),
      veg_type: i.veg_type === 'nonveg' ? 'nonveg' : 'veg',
      name_bn: i.title_bn,
      name_hi: i.title_hi,
      name_en: i.title_en,
      description_bn: i.desc_bn || (i.is_auto_included ? 'বিনামূল্যে অন্তর্ভুক্ত' : i.code),
      description_hi: i.desc_hi || '',
      description_en: i.desc_en || i.code,
      rate_per_plate: i.price,
      is_active: i.is_active,
    }));
}

