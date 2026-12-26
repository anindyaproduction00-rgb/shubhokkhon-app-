import type {
  DynamicCatalogState,
  MenuCourseKey,
  RateCardDepartment,
  RateCardHeading,
  RateCardItem,
} from '../types';
import { getNowISTTimestamp } from '../utils/dateIST';
import { DEMO_MENU_ITEMS } from './demoData';

export const DEMO_DEPARTMENTS: RateCardDepartment[] = [
  {
    id: 'food',
    title_bn: 'খাওয়াদাওয়া',
    title_hi: 'खान-पान',
    title_en: 'Food & Dining',
    subtitle_bn: 'হোটেল-স্টাইল মেনু, নিরামিষ/আমিষ, মিষ্টি ও লাইভ কাউন্টার',
    subtitle_hi: 'मेनू कार्ड, शाकाहारी/मांसाहारी, मिठाई व लाइव काउंटर',
    subtitle_en: 'Veg/Non-Veg Menu Builder, Sweets & Live Counters',
    icon: 'utensils',
    is_catering: true,
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'decor',
    title_bn: 'ডেকোরেশন ও জায়গা',
    title_hi: 'वेन्यू और सजावट',
    title_en: 'Venue & Decor',
    subtitle_bn: 'বিয়েবাড়ি, প্যান্ডেল, ছাদনাতলা, ফুল, আলো ও সাউন্ড',
    subtitle_hi: 'हॉल, पंडाल, मंडप, फूल, लाइट व साउंड',
    subtitle_en: 'Venue, Pandal, Floral, Chandannagar Lights & Sound',
    icon: 'building',
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'makeup',
    title_bn: 'মেকআপ ও সাজগোজ',
    title_hi: 'साज-सज्जा और मेहंदी',
    title_en: 'Makeup & Styling',
    subtitle_bn: 'কনে, বর, পরিবার, শাড়ি ড্রেপিং ও মেহেন্দি (হোম সার্ভিস)',
    subtitle_hi: 'दुल्हन, दूल्हा, परिवार, साड़ी ड्रेपिंग व मेहंदी',
    subtitle_en: 'Bridal, Groom, Family Styling & Mehendi',
    icon: 'sparkles',
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'photo',
    title_bn: 'ফটো ও ভিডিও',
    title_hi: 'फोटो और वीडियो',
    title_en: 'Photo & Video',
    subtitle_bn: 'সিনেম্যাটিক ভিডিও, ড্রোন, প্রি-ওয়েডিং ও অ্যালবাম',
    subtitle_hi: 'सिनेमैटिक वीडियो, ड्रोन, प्री-वेडिंग व एल्बम',
    subtitle_en: 'Coverage, Pre-Wedding, Drone & Print Albums',
    icon: 'camera',
    is_active: true,
    sort_order: 4,
  },
  {
    id: 'rituals',
    title_bn: 'আচার-অনুষ্ঠান',
    title_hi: 'रीति-रिवाज',
    title_en: 'Rituals & Traditions',
    subtitle_bn: 'পুরোহিত, বিয়ের সামগ্রী, তত্ত্ব সাজানো, সানাই ও ঢাকি',
    subtitle_hi: 'पुरोहित, सामग्री, तत्व सज्जा, शहनाई व ढाकी',
    subtitle_en: 'Priest, Ritual Essentials, Tatta & Shehnai',
    icon: 'scroll',
    is_active: true,
    sort_order: 5,
  },
  {
    id: 'others',
    title_bn: 'অন্যান্য ও বাজেট প্যাকেজ',
    title_hi: 'अन्य व बजट पैकेज',
    title_en: 'Others & Packages',
    subtitle_bn: 'কার্ড, গাড়ি, আপ্যায়ন কর্মী ও সম্পূর্ণ বিয়ের প্যাকেজ',
    subtitle_hi: 'कार्ड, गाड़ी, स्टाफ व संपूर्ण विवाह पैकेज',
    subtitle_en: 'Invites, Cars, Staff & Complete Wedding Combos',
    icon: 'crown',
    is_active: true,
    sort_order: 6,
  },
];

export const DEMO_HEADINGS: RateCardHeading[] = [
  // ---- FOOD (9 classic courses) ----
  { id: 'food-starters', department_id: 'food', title_bn: 'স্বাগত পানীয় ও স্টার্টার', title_hi: 'वेलकम ड्रिंक व स्टार्टर', title_en: 'Welcome Drinks & Starters', veg_rule: 'both', is_active: true, sort_order: 1 },
  { id: 'food-salads', department_id: 'food', title_bn: 'স্যালাড ও সাইড', title_hi: 'सलाद व सूप', title_en: 'Salads & Soups', veg_rule: 'both', is_active: true, sort_order: 2 },
  { id: 'food-rice_breads', department_id: 'food', title_bn: 'মূল পর্ব (ভাত/পোলাও/রুটি)', title_hi: 'मुख्य भाग (चावल/पुलाव/रोटी)', title_en: 'Rice, Pulao & Breads', veg_rule: 'both', is_active: true, sort_order: 3 },
  { id: 'food-dal_veg', department_id: 'food', title_bn: 'ডাল ও নিরামিষ পদ', title_hi: 'दाल व शाकाहारी व्यंजन', title_en: 'Dal & Veg Curries', veg_rule: 'veg_only', is_active: true, sort_order: 4 },
  { id: 'food-fish_meat', department_id: 'food', title_bn: 'মাছ / চিংড়ি / মাংস', title_hi: 'मछली / झींगा / मटन', title_en: 'Fish, Prawn & Meat', veg_rule: 'nonveg_only', is_active: true, sort_order: 5 },
  { id: 'food-chutney_papad', department_id: 'food', title_bn: 'চাটনি ও পাপড়', title_hi: 'चटनी व पापड़', title_en: 'Chutney & Papad', veg_rule: 'veg_only', is_active: true, sort_order: 6 },
  { id: 'food-desserts', department_id: 'food', title_bn: 'মিষ্টি ও শেষপাত', title_hi: 'मिठाई व आइसक्रीम', title_en: 'Sweets & Desserts', veg_rule: 'veg_only', is_active: true, sort_order: 7 },
  { id: 'food-paan_refreshers', department_id: 'food', title_bn: 'পান ও মুখশুদ্ধি', title_hi: 'पान व मुखशुद्धि', title_en: 'Paan & Refreshers', veg_rule: 'veg_only', is_active: true, sort_order: 8 },
  { id: 'food-live_counters', department_id: 'food', title_bn: 'লাইভ কাউন্টার', title_hi: 'लाइव काउंटर', title_en: 'Live Counters', veg_rule: 'veg_only', is_active: true, sort_order: 9 },

  // ---- DECOR (6 headings) ----
  { id: 'decor-hall', department_id: 'decor', title_bn: 'বিয়েবাড়ি ও হল ভাড়া', title_hi: 'विवाह भवन व हॉल', title_en: 'Wedding Halls & Venues', is_active: true, sort_order: 1 },
  { id: 'decor-pandal', department_id: 'decor', title_bn: 'প্যান্ডেল ও মঞ্চ', title_hi: 'पंडाल व मंच', title_en: 'Pandal & Main Stage', is_active: true, sort_order: 2 },
  { id: 'decor-chhadnatola', department_id: 'decor', title_bn: 'ছাদনাতলা ও গায়ে হলুদ', title_hi: 'मंडप व हल्दी सजावट', title_en: 'Chhadnatola & Haldi Decor', is_active: true, sort_order: 3 },
  { id: 'decor-floral', department_id: 'decor', title_bn: 'ফুল ও গেট সাজ', title_hi: 'फूल व गेट सजावट', title_en: 'Floral Gate & Walkway', is_active: true, sort_order: 4 },
  { id: 'decor-lights', department_id: 'decor', title_bn: 'চন্দননগর ও ফেয়ারি আলো', title_hi: 'चंदननगर व फेयरी लाइट', title_en: 'Chandannagar & Fairy Lights', is_active: true, sort_order: 5 },
  { id: 'decor-sound', department_id: 'decor', title_bn: 'সাউন্ড ও জেনারেটর', title_hi: 'साउंड व जनरेटर', title_en: 'Sound System & DG Backup', is_active: true, sort_order: 6 },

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

  // ---- OTHERS & PACKAGES (4 headings) ----
  { id: 'others-cards', department_id: 'others', title_bn: 'নিমন্ত্রণ কার্ড', title_hi: 'निमंत्रण कार्ड', title_en: 'Invitation Cards', is_active: true, sort_order: 1 },
  { id: 'others-cars', department_id: 'others', title_bn: 'গাড়ি ও ট্রান্সপোর্ট', title_hi: 'गाड़ी व ट्रांसपोर्ट', title_en: 'Wedding Cars & Transport', is_active: true, sort_order: 2 },
  { id: 'others-staff', department_id: 'others', title_bn: 'অতিথি আপ্যায়নের কর্মী', title_hi: 'अतिथि स्वागत स्टाफ', title_en: 'Hospitality & Service Staff', is_active: true, sort_order: 3 },
  { id: 'others-packages', department_id: 'others', title_bn: 'সম্পূর্ণ বিয়ের বাজেট প্যাকেজ', title_hi: 'संपूर्ण विवाह बजट पैकेज', title_en: 'Complete Wedding Budget Packages', is_active: true, sort_order: 4 },
];

const COURSE_TO_HEADING: Record<MenuCourseKey, string> = {
  starters: 'food-starters',
  salads: 'food-salads',
  rice_breads: 'food-rice_breads',
  dal_veg: 'food-dal_veg',
  fish_meat: 'food-fish_meat',
  chutney_papad: 'food-chutney_papad',
  desserts: 'food-desserts',
  paan_refreshers: 'food-paan_refreshers',
  live_counters: 'food-live_counters',
};

const FOOD_ITEMS: RateCardItem[] = DEMO_MENU_ITEMS.map((m, idx) => ({
  id: m.id,
  department_id: 'food',
  heading_id: COURSE_TO_HEADING[m.course],
  code: m.id,
  title_bn: m.name_bn,
  title_hi: m.name_hi,
  title_en: m.name_en,
  desc_bn: m.description_bn,
  desc_hi: m.description_hi,
  desc_en: m.description_en,
  price: m.rate_per_plate,
  unit: 'per_plate',
  veg_type: m.veg_type,
  badge_bn: m.id === 'MN-22' || m.id === 'MN-23' || m.id === 'MN-25' || m.id === 'MN-05' ? 'জনপ্রিয়' : undefined,
  badge_hi: m.id === 'MN-22' || m.id === 'MN-23' || m.id === 'MN-25' || m.id === 'MN-05' ? 'लोकप्रिय' : undefined,
  badge_en: m.id === 'MN-22' || m.id === 'MN-23' || m.id === 'MN-25' || m.id === 'MN-05' ? 'Popular' : undefined,
  is_active: m.is_active,
  sort_order: idx + 1,
}));

const NON_FOOD_ITEMS: RateCardItem[] = [
  // DECOR — Hall
  {
    id: 'DC-01', department_id: 'decor', heading_id: 'decor-hall', code: 'VD-101',
    title_bn: 'এসি কমিউনিটি হল (২৫০–৩৫০ জন)', title_hi: 'एसी कम्युनिटी हॉल (250–350 मेहमान)', title_en: 'AC Community Wedding Hall (250–350 Guests)',
    desc_bn: 'পৃথক ডাইনিং, ব্রাইডাল রুম ও পার্কিংসহ (উত্তর/দক্ষিণ কলকাতা)', desc_hi: 'डाइनिंग, ब्राइडल रूम व पार्किंग सहित', desc_en: 'Air-conditioned banquet with bridal suite & dining floor',
    price: 55000, unit: 'per_day', badge_bn: 'জনপ্রিয়', badge_hi: 'लोकप्रिय', badge_en: 'Popular',
    meta_bn: 'প্রায় ৩,৫০০ বর্গফুট জায়গা', inclusions_bn: ['মূল এসি হল', 'পৃথক ডাইনিং ফ্লোর', 'বেসিক চেয়ার ও টেবিল'], exclusions_bn: ['বিদ্যুৎ বিল (মিটার অনুযায়ী)'],
    is_active: true, sort_order: 1,
  },
  {
    id: 'DC-02', department_id: 'decor', heading_id: 'decor-hall', code: 'VD-102',
    title_bn: 'হেরিটেজ বাগানবাড়ি ও লন (৪০০–৬০০ জন)', title_hi: 'हेरिटेज गार्डन व लॉन (400–600 मेहमान)', title_en: 'Heritage Garden Lawn (400–600 Guests)',
    desc_bn: 'বড় খোলা লন, অভ্যন্তরীণ হল ও পর্যাপ্ত গাড়ি পার্কিং', desc_hi: 'खुला लॉन, हॉल व बड़ी पार्किंग', desc_en: 'Expansive lawn plus indoor hall ideal for grand weddings',
    price: 115000, unit: 'per_day', meta_bn: 'প্রায় ৭,০০০ বর্গফুট', is_active: true, sort_order: 2,
  },
  // DECOR — Pandal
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
    desc_bn: 'বাড়ি, রাস্তা ও হলের সম্মুখভাগে রঙিন আলোর সজ্জা', desc_hi: 'घर व हॉल के बाहर आकर्षक लाइटिंग', desc_en: 'Iconic Chandannagar illuminated panels & warm canopy lights',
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
    desc_bn: 'জ্বালানি ও অপারেটরসহ নিরবচ্ছিন্ন বিদ্যুৎ ব্যাকআপ', desc_hi: 'ऑपरेटर व ईंधन सहित बैकअप', desc_en: 'Continuous power backup for lights, AC & sound',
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
    desc_bn: 'স্টেশন/বিমানবন্দর থেকে হল পর্যন্ত যাতায়াত সুবিধা', desc_hi: 'हॉल तक आसान आने-जाने के लिए', desc_en: 'Comfortable group transfers across Kolkata',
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
    desc_bn: 'এসি হল, লাক্সারি ক্যাটারিং, ড্রোন ভিডিও, এয়ারব্রাশ সাজ ও তত্ত্ব সজ্জা', desc_hi: 'एसी हॉल, शाही भोजन, ड्रोन, मेकअप व तत्व सज्जा', desc_en: 'Full-scale royal Kolkata wedding managed end-to-end',
    price: 685000, unit: 'flat', badge_bn: 'প্রিমিয়াম', badge_hi: 'प्रीमियम', badge_en: 'Royal', is_active: true, sort_order: 3,
  },
];

export function buildDefaultDynamicCatalog(): DynamicCatalogState {
  return {
    departments: DEMO_DEPARTMENTS,
    headings: DEMO_HEADINGS,
    items: [...FOOD_ITEMS, ...NON_FOOD_ITEMS],
    lastSavedIST: getNowISTTimestamp(),
  };
}
