import React from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Download,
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
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface HomeScreenProps {
  lang: Language;
  settings: AppSettings;
  dynamicCatalog: DynamicCatalogState;
  shortlist: ShortlistItem[];
  onOpenDepartment: (deptId: string) => void;
  onOpenMenuBuilder: () => void;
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
        deptCodes.has(s.code) ||
        (deptId === 'food' && s.code === 'FD-MENU') ||
        (deptCodes.size === 0 && s.category === legacyCat)
    ).length;
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-28">
      {/* Welcome Banner */}
      <section className="rounded-2xl bg-[#FBF1E4] border border-[#E5C99E] p-4 sm:p-5 alpana-border">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 shrink-0 rounded-full bg-[#8B1E2D]/10 text-[#8B1E2D] flex items-center justify-center mt-0.5">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[16px] sm:text-[17px] leading-relaxed font-semibold text-[#2B211E]">
              {t.welcomeTitle}
            </p>
            <p className="mt-1 text-[14px] text-[#6E5D57]">{t.welcomeSubtitle}</p>
          </div>
        </div>
      </section>

      {/* Quick Highlight CTA: Unified Hotel-Style Rate Card / Catering Menu Builder */}
      <button
        type="button"
        onClick={onOpenMenuBuilder}
        className="w-full text-left rounded-2xl bg-gradient-to-r from-[#8B1E2D] to-[#6E1622] text-[#FFF9F2] p-4 flex items-center justify-between gap-3 wedding-shadow active:scale-[0.98] transition-transform"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-[#C89B3C] text-[#2B211E] flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[17px] sm:text-[18px] font-bold leading-tight">
              {t.buildMenuCTA}
            </h2>
            <p className="mt-0.5 text-[13.5px] text-[#F5D996] truncate">
              {t.buildMenuSub}
            </p>
          </div>
        </div>
        <ChevronRight className="w-6 h-6 text-[#F5D996] shrink-0" />
      </button>

      {/* Balanced 2x3 Dynamic Department Grid */}
      <section aria-label="Departments">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {activeDepartments.map((dept) => {
            const itemCount = dynamicCatalog.items.filter(
              (i) => i.department_id === dept.id && i.is_active
            ).length;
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
                  <h3 className="mt-3 text-[16px] sm:text-[18px] font-bold text-[#2B211E] leading-snug">
                    {pickText(lang, dept.title_bn, dept.title_hi, dept.title_en)}
                  </h3>
                  <p className="mt-1 text-[13px] sm:text-[13.5px] text-[#6E5D57] leading-snug line-clamp-2">
                    {pickText(lang, dept.subtitle_bn, dept.subtitle_hi, dept.subtitle_en)}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#F4E9DA] flex items-center justify-between text-[13.5px] font-bold text-[#8B1E2D]">
                  <span>
                    {toLocalDigits(itemCount, lang)}{' '}
                    {lang === 'bn' ? 'টি পদ/সেবা' : lang === 'hi' ? 'विकल्प' : 'items'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Zero Cash Safety Notice */}
      <section className="rounded-2xl bg-[#FFF5DE] border border-[#C89B3C] p-3.5 flex items-start gap-2.5">
        <ShieldAlert className="w-5 h-5 text-[#8B1E2D] shrink-0 mt-0.5" />
        <p className="text-[14.5px] font-semibold text-[#2B211E] leading-snug">
          {t.zeroCashWarning}
        </p>
      </section>

      {/* 3-Point Trust Strip */}
      <section className="rounded-2xl bg-white border border-[#EBDCC8] p-4 wedding-shadow">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[14.5px] text-[#2B211E]">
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
        <h3 className="text-[16px] font-bold text-[#8B1E2D]">{t.policyHighlightTitle}</h3>
        <p className="mt-1 text-[14.5px] text-[#2B211E] leading-relaxed">
          {t.policyHighlightBody}
        </p>
      </section>

      {isInstallable && !isInstalled && (
        <div className="rounded-2xl bg-[#FBF1E4] border border-[#C89B3C] p-3.5 flex items-center justify-between gap-3">
          <p className="text-[14.5px] font-semibold text-[#2B211E]">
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
