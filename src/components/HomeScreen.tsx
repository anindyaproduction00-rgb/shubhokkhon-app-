import React from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Download,
  FileSpreadsheet,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { UI_TEXT, pickText } from '../i18n/translations';
import type {
  AppSettings,
  DynamicCatalogState,
  Language,
  ShortlistItem,
} from '../types';
import { toLocalDigits } from '../utils/dateIST';
import { DepartmentIcon, mapDepartmentToCategory } from '../utils/media';
import { isDayMealCode, isDayMealItem } from '../data/demoCatalog';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface HomeScreenProps {
  lang: Language;
  settings: AppSettings;
  dynamicCatalog: DynamicCatalogState;
  shortlist: ShortlistItem[];
  onOpenDepartment: (deptId: string) => void;
  onOpenMenuBuilder: () => void;
  onOpenSelectionSheet?: () => void;
  onOpenStaffPortal: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  onInstallApp: () => void;
}

export function HomeScreen({
  lang,
  settings,
  dynamicCatalog,
  shortlist,
  onOpenDepartment,
  onOpenMenuBuilder,
  onOpenSelectionSheet,
  onOpenStaffPortal,
  isInstallable,
  isInstalled,
  onInstallApp,
}: HomeScreenProps) {
  const t = UI_TEXT[lang];

  const activeDepartments = [...dynamicCatalog.departments]
    .filter((d) => d.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);

  const countShortlistForDept = (deptId: string) => {
    const legacyCat = mapDepartmentToCategory(deptId);
    const deptCodes = new Set(
      dynamicCatalog.items.filter((i) => i.department_id === deptId).map((i) => i.code)
    );
    return shortlist.filter(
      (s) =>
        s.departmentId === deptId ||
        deptCodes.has(s.code) ||
        (deptId === 'food' &&
          (s.code === 'FD-MENU' ||
            Boolean(s.fishName) ||
            Boolean(s.isDayMeal) ||
            isDayMealCode(s.code))) ||
        (deptCodes.size === 0 && s.category === legacyCat)
    ).length;
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-32">
      {/* Welcome Banner */}
      <section className="rounded-2xl bg-[#FBF1E4] border border-[#E5C99E] p-4 sm:p-5 alpana-border">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 shrink-0 rounded-full bg-[#8B1E2D]/10 text-[#8B1E2D] flex items-center justify-center mt-0.5">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[16px] sm:text-[17px] leading-relaxed font-semibold text-[#0D254C]">
              {t.welcomeTitle}
            </p>
            <p className="mt-1 text-[14px] text-[#0D254C]/75">{t.welcomeSubtitle}</p>
          </div>
        </div>
      </section>

      {/* Balanced 2x3 Dynamic Department Grid */}
      <section aria-label="Departments">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {activeDepartments.map((dept) => {
            const deptActiveItems = dynamicCatalog.items.filter(
              (i) => i.department_id === dept.id && i.is_active
            );
            const itemCount = deptActiveItems.length;
            const dayMealCount =
              dept.id === 'food'
                ? deptActiveItems.filter((i) => isDayMealItem(i)).length
                : 0;
            const plateCount =
              dept.id === 'food'
                ? deptActiveItems.filter(
                    (i) =>
                      !isDayMealItem(i) &&
                      (Boolean(i.is_ready_made_plate) ||
                        i.heading_id === 'food-ready_made_plates' ||
                        /^(PV|NV)-0\d$/i.test(i.id))
                  ).length
                : 0;
            const customCount = itemCount - plateCount - dayMealCount;
            const selectedCount = countShortlistForDept(dept.id);

            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onOpenDepartment(dept.id)}
                className="group text-left bg-white rounded-2xl border border-[#EBDCC8] hover:border-[#C89B3C] p-3.5 sm:p-4 wedding-shadow active:scale-[0.98] transition-all flex flex-col justify-between min-h-[164px] relative overflow-hidden"
              >
                {selectedCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1F8E4D] text-white text-[12px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {toLocalDigits(selectedCount, lang)}
                  </span>
                )}

                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#FBF1E4] border border-[#E4C99E] text-[#8B1E2D] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <DepartmentIcon icon={dept.icon} className="w-6 h-6" />
                  </div>
                  <h3
                    className={`mt-3 text-[16px] sm:text-[18px] font-bold leading-snug ${
                      dept.id === 'food' ? 'text-[#640E1A]' : 'text-[#0D254C]'
                    }`}
                  >
                    {pickText(lang, dept.title_bn, dept.title_hi, dept.title_en)}
                  </h3>
                  <p className="mt-1 text-[13px] sm:text-[13.5px] text-[#0D254C]/75 leading-snug line-clamp-2">
                    {pickText(lang, dept.subtitle_bn, dept.subtitle_hi, dept.subtitle_en)}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#F4E9DA] flex items-center justify-between text-[12.5px] font-bold text-[#8B1E2D]">
                  <span>
                    {dept.id === 'food' && (plateCount > 0 || dayMealCount > 0)
                      ? lang === 'bn'
                        ? `${toLocalDigits(customCount, lang)} পদ • ${toLocalDigits(plateCount, lang)} প্লেট • ${toLocalDigits(dayMealCount, lang)} ব্যাচ`
                        : `${customCount} • ${plateCount} plates • ${dayMealCount} packs`
                      : `${toLocalDigits(itemCount, lang)} ${
                          lang === 'bn' ? 'টি পদ/সেবা' : lang === 'hi' ? 'विकल्प' : 'items'
                        }`}
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Primary Action Banners (Both Maroon #8B1E2D, positioned below the 6 department cards) */}
      <section className="space-y-3" aria-label="Quick Actions">
        <button
          type="button"
          onClick={onOpenMenuBuilder}
          className="w-full text-left rounded-2xl bg-[#8B1E2D] hover:bg-[#7A1826] border border-[#C89B3C]/40 text-[#FFF9F2] p-4 flex items-center justify-between gap-3 wedding-shadow active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#C89B3C]/20 border border-[#C89B3C]/70 text-[#F5D996] flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[17px] sm:text-[18px] font-bold leading-tight text-[#FFF9F2]">
                {t.buildMenuCTA}
              </h2>
              <p className="mt-0.5 text-[13.5px] text-[#FFF9F2]/85 truncate">
                {lang === 'bn' ? 'মেনু নির্ধারণ, নিরামিষ/আমিষ।' : t.buildMenuSub}
              </p>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-[#C89B3C] shrink-0" />
        </button>

        {onOpenSelectionSheet && (
          <button
            type="button"
            onClick={onOpenSelectionSheet}
            className="w-full text-left rounded-2xl bg-[#8B1E2D] hover:bg-[#7A1826] border border-[#C89B3C]/40 text-[#FFF9F2] p-4 flex items-center justify-between gap-3 wedding-shadow active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-[#C89B3C]/20 border border-[#C89B3C]/70 text-[#F5D996] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[17px] sm:text-[18px] font-bold leading-tight text-[#FFF9F2]">
                  {lang === 'bn'
                    ? 'তাজা সিলেকশন ও এস্টিমেট শিট'
                    : lang === 'hi'
                    ? 'ताज़ा सिलेक्शन और एस्टिमेट शीट'
                    : 'Fresh Selection & Estimate Sheet'}
                </h2>
                <p className="mt-0.5 text-[13.5px] text-[#FFF9F2]/85 truncate">
                  {lang === 'bn'
                    ? 'সকল ৬টি বিভাগের লাইভ বিল, প্রিন্ট / PDF ও WhatsApp শেয়ার'
                    : 'Live estimate, PDF print & WhatsApp share'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-full bg-[#C89B3C]/25 border border-[#C89B3C] text-[#FFF9F2] text-[12px] font-bold">
                {toLocalDigits(shortlist.length, lang)}
              </span>
              <ChevronRight className="w-6 h-6 text-[#C89B3C] shrink-0" />
            </div>
          </button>
        )}
      </section>

      {/* Zero Cash Safety Notice */}
      <section className="rounded-2xl bg-[#FFF5DE] border border-[#C89B3C] p-3.5 flex items-start gap-2.5">
        <ShieldAlert className="w-5 h-5 text-[#8B1E2D] shrink-0 mt-0.5" />
        <p className="text-[14.5px] font-semibold text-[#0D254C] leading-snug">
          {t.zeroCashWarning}
        </p>
      </section>

      {/* 3-Point Trust Strip */}
      <section className="rounded-2xl bg-white border border-[#EBDCC8] p-4 wedding-shadow">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[14.5px] text-[#0D254C]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#8B1E2D] shrink-0" />
            <span className="font-semibold">{t.trustBanner1}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CalendarCheck2 className="w-5 h-5 text-[#8B1E2D] shrink-0" />
            <span className="font-semibold">{t.trustBanner2}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#1F8E4D] shrink-0" />
            <span className="font-semibold">{t.trustBanner3}</span>
          </div>
        </div>
      </section>

      {/* Fair Policy Card */}
      <section className="rounded-2xl bg-[#FFFDF9] border-l-4 border-l-[#8B1E2D] border border-[#E5C99E] p-4 wedding-shadow">
        <h3 className="text-[16px] font-bold text-[#640E1A]">{t.policyHighlightTitle}</h3>
        <p className="mt-1 text-[14.5px] text-[#0D254C] leading-relaxed">
          {t.policyHighlightBody}
        </p>
      </section>

      {isInstallable && !isInstalled && (
        <div className="rounded-2xl bg-[#FBF1E4] border border-[#C89B3C] p-3.5 flex items-center justify-between gap-3">
          <p className="text-[14.5px] font-semibold text-[#0D254C]">
            {lang === 'bn'
              ? 'ফোনে শুভক্ষণ অ্যাপ রাখুন'
              : lang === 'hi'
              ? 'फ़ोन में शुभक्षण ऐप इंस्टॉल करें'
              : 'Install Shubhokkhon App'}
          </p>
          <button
            type="button"
            onClick={onInstallApp}
            className="min-h-[44px] px-4 rounded-xl bg-[#8B1E2D] text-white text-[14px] font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Install
          </button>
        </div>
      )}

      {/* Quiet Footer (zero demo PINs or edit controls visible to customers) */}
      <footer className="pt-2 pb-4 text-center space-y-1.5">
        <p className="text-[13px] text-[#6E5D57]">{t.singleBannerNote}</p>
        <div className="inline-flex items-center justify-center gap-2 text-[13px] text-[#6E5D57]">
          <ShubhokkhonLogo
            size={24}
            variant="badge"
            logoUrl={settings.Logo_URL}
            lang={lang}
            alt="শুভক্ষণ"
          />
          <span>
            © {toLocalDigits(new Date().getFullYear(), lang)}{' '}
            {lang === 'hi'
              ? settings.Brand_Name_HI
              : lang === 'en'
              ? settings.Brand_Name_EN
              : settings.Brand_Name_BN}{' '}
            • Kolkata
          </span>
        </div>
        <div>
          <button
            type="button"
            onClick={onOpenStaffPortal}
            className="inline-flex items-center justify-center min-h-[44px] px-4 text-[13.5px] font-medium text-[#8B7870] hover:text-[#8B1E2D] underline underline-offset-4 transition-colors"
          >
            {t.staffPortal}
          </button>
        </div>
      </footer>
    </div>
  );
}
