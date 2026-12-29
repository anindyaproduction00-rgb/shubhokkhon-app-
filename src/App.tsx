import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Heart,
  Home as HomeIcon,
  MessageCircle,
  XCircle,
} from 'lucide-react';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from './config';
import {
  isDayMealCode,
  isDayMealItem,
} from './data/demoCatalog';
import { convertDynamicFoodToMenuItems } from './data/demoCatalog';
import { DEMO_CATALOG } from './data/demoData';
import { BRAND_NAMES, UI_TEXT, getBrandTagline } from './i18n/translations';
import {
  fetchLiveDynamicCatalog,
  isLiveBackendConfigured,
  loadAppData,
  loadDynamicCatalog,
} from './services/api';
import type {
  AppSettings,
  Booking,
  CatalogByCategory,
  CatalogItem,
  CategoryKey,
  CustomMenuSelection,
  CustomerSession,
  DynamicCatalogState,
  Language,
  MenuItem,
  RateCardDepartment,
  RateCardItem,
  ShortlistItem,
  StaffSession,
} from './types';
import { toLocalDigits } from './utils/dateIST';
import { mapDepartmentToCategory } from './utils/media';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ShubhokkhonLogo } from './components/ShubhokkhonLogo';
import { SplashScreen } from './components/SplashScreen';
import { LanguageGate } from './components/LanguageGate';
import { HomeScreen } from './components/HomeScreen';
import { GalleryScreen } from './components/GalleryScreen';
import { MenuCardView } from './components/MenuCardView';
import { CateringMenuCard } from './components/CateringMenuCard';
import { ItemDetailsModal } from './components/ItemDetailsModal';
import { ShortlistScreen } from './components/ShortlistScreen';
import { BookingFormScreen } from './components/BookingFormScreen';
import { CustomerBookingsScreen } from './components/CustomerBookingsScreen';
import { ReceiptScreen } from './components/ReceiptScreen';
import { StaffPortalLogin } from './components/StaffPortalLogin';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { VendorPortal } from './components/VendorPortal';
import { AdminPortal } from './components/AdminPortal';
import { FreshSelectionSheet } from './components/FreshSelectionSheet';

type AppRoute =
  | { name: 'home' }
  | { name: 'menu-card'; deptId?: string }
  | { name: 'selection-sheet'; guestCount?: number }
  | { name: 'gallery'; category: CategoryKey }
  | { name: 'menu-builder'; editingCode?: string }
  | { name: 'shortlist' }
  | { name: 'booking' }
  | { name: 'my-bookings' }
  | { name: 'receipt'; booking: Booking }
  | { name: 'staff-login' }
  | { name: 'exec-dashboard' }
  | { name: 'vendor-portal' }
  | { name: 'admin-portal' };

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

export default function App() {
  // First-visit language selection
  const [lang, setLang] = useState<Language | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LANGUAGE);
      if (saved === 'bn' || saved === 'hi' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return null;
  });

  const activeLang: Language = lang || 'bn';
  const t = UI_TEXT[activeLang];

  // Show pure-CSS opening splash once per fresh browser session
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('shubhokkhon_splash_shown_v1') !== '1';
    } catch {
      return false;
    }
  });

  const handleSplashFinish = () => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('shubhokkhon_splash_shown_v1', '1');
    } catch {
      // ignore
    }
  };

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [catalog, setCatalog] = useState<CatalogByCategory>(DEMO_CATALOG);
  const [dynamicCatalog, setDynamicCatalog] = useState<DynamicCatalogState>(() =>
    loadDynamicCatalog()
  );
  const [catalogSource, setCatalogSource] = useState<'google_sheet' | 'local'>('local');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() =>
    convertDynamicFoodToMenuItems(loadDynamicCatalog())
  );
  const [route, setRoute] = useState<AppRoute>({ name: 'home' });

  const [shortlist, setShortlist] = useState<ShortlistItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SHORTLIST);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [detailTarget, setDetailTarget] = useState<{
    item: CatalogItem;
    category: CategoryKey;
  } | null>(null);

  const [customerSession, setCustomerSession] = useState<CustomerSession | null>(null);
  const [staffSession, setStaffSession] = useState<StaffSession | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const { isInstallable, isInstalled, install } = usePWAInstall();

  // Apply script font class on <html>
  useEffect(() => {
    document.documentElement.lang = activeLang;
  }, [activeLang]);

  // Load settings, catalog, and menu dishes (+ live Master_Catalog merge preserving non-food depts)
  useEffect(() => {
    let mounted = true;
    loadAppData().then((res) => {
      if (!mounted) return;
      setSettings(res.settings);
      setCatalog(res.catalog);
      setMenuItems(res.menuItems);
    });
    if (isLiveBackendConfigured()) {
      const base = loadDynamicCatalog();
      fetchLiveDynamicCatalog(base).then((live) => {
        if (!mounted || !live.isLive) return;
        setDynamicCatalog(live.catalog);
        setMenuItems(convertDynamicFoodToMenuItems(live.catalog));
        setCatalogSource('google_sheet');
        if (live.settings) {
          setSettings((prev) => ({ ...prev, ...live.settings }));
        }
      });
    }
    return () => {
      mounted = false;
    };
  }, []);

  // Persist shortlist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHORTLIST, JSON.stringify(shortlist));
    } catch {
      // ignore
    }
  }, [shortlist]);

  // Scroll top on navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route.name]);

  const handleSelectLanguage = (nextLang: Language) => {
    setLang(nextLang);
    try {
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, nextLang);
    } catch {
      // ignore
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    const win = window as unknown as { __shkToast?: number };
    window.clearTimeout(win.__shkToast);
    win.__shkToast = window.setTimeout(() => setToast(null), 2800);
  };

  const shortlistCodes = useMemo(
    () => new Set(shortlist.map((i) => i.code)),
    [shortlist]
  );

  const shortlistCounts = useMemo(() => {
    const counts: Partial<Record<CategoryKey, number>> = {};
    for (const s of shortlist) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return counts;
  }, [shortlist]);

  const handleToggleShortlist = (item: CatalogItem, category: CategoryKey) => {
    setShortlist((prev) => {
      const exists = prev.some((i) => i.code === item.code);
      if (exists) {
        showToast(t.remove);
        return prev.filter((i) => i.code !== item.code);
      }
      showToast(t.addedToList);
      return [
        ...prev,
        {
          code: item.code,
          category,
          title_bn: item.title_bn,
          title_hi: item.title_hi,
          title_en: item.title_en,
          base_price: item.base_price,
          price_unit: item.price_unit,
          qty: item.price_unit === 'per_plate' ? 150 : 1,
          note: '',
        },
      ];
    });
  };

  const handleSaveCustomMenu = (selection: CustomMenuSelection) => {
    const code =
      route.name === 'menu-builder' && route.editingCode
        ? route.editingCode
        : 'FD-MENU';
    const labelBN = selection.dietaryMode === 'veg' ? 'নিরামিষ' : 'আমিষ';
    const labelHI = selection.dietaryMode === 'veg' ? 'शाकाहारी' : 'मांसाहारी';
    const labelEN = selection.dietaryMode === 'veg' ? 'Veg' : 'Non-Veg';

    const menuShortlistItem: ShortlistItem = {
      code,
      category: 'Food_Dining',
      title_bn: `কাস্টম ক্যাটারিং মেনু (${labelBN})`,
      title_hi: `कस्टम कैटरिंग मेनू (${labelHI})`,
      title_en: `Custom Catering Menu (${labelEN})`,
      base_price: selection.perPlateTotal,
      price_unit: 'per_plate',
      qty: selection.guestCount,
      note: `${selection.dishesSnapshot.length} dishes`,
      customMenu: selection,
    };

    setShortlist((prev) => {
      const exists = prev.some((i) => i.code === code);
      if (exists) return prev.map((i) => (i.code === code ? menuShortlistItem : i));
      return [menuShortlistItem, ...prev];
    });

    showToast(t.addedToList);
    setRoute({ name: 'shortlist' });
  };

  const handleStaffLoginSuccess = (session: StaffSession) => {
    setStaffSession(session);
    if (session.role === 'exec') setRoute({ name: 'exec-dashboard' });
    else if (session.role === 'vendor') setRoute({ name: 'vendor-portal' });
    else setRoute({ name: 'admin-portal' });
    showToast(`Welcome, ${session.name}`);
  };

  const tagline = getBrandTagline(activeLang, settings);

  // First visit: clean full-screen Language Gate (with optional once-per-session splash overlay)
  if (!lang) {
    return (
      <>
        {showSplash && (
          <SplashScreen
            lang={activeLang}
            logoUrl={settings.Logo_URL}
            taglineOverride={tagline}
            onFinish={handleSplashFinish}
          />
        )}
        <LanguageGate
          logoUrl={settings.Logo_URL}
          settings={settings}
          onSelectLanguage={handleSelectLanguage}
        />
      </>
    );
  }

  const editingMenuSelection =
    route.name === 'menu-builder'
      ? shortlist.find((i) => i.code === (route.editingCode || 'FD-MENU'))?.customMenu
      : undefined;

  const isStaffView =
    route.name === 'exec-dashboard' ||
    route.name === 'vendor-portal' ||
    route.name === 'admin-portal';

  const showBottomBar =
    route.name === 'home' ||
    route.name === 'menu-card' ||
    route.name === 'selection-sheet' ||
    route.name === 'gallery' ||
    route.name === 'shortlist' ||
    route.name === 'booking' ||
    route.name === 'my-bookings';

  const containerWidth = isStaffView
    ? 'max-w-5xl'
    : route.name === 'home' ||
      route.name === 'menu-card' ||
      route.name === 'selection-sheet' ||
      route.name === 'gallery'
    ? 'max-w-4xl'
    : 'max-w-2xl';

  const waUrl = `https://wa.me/${String(settings.WhatsApp_Number ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(
    `${BRAND_NAMES[activeLang]} — inquiry`
  )}`;

  return (
    <div className="min-h-dvh bg-[#FFF9F2] text-[#0D254C] flex flex-col">
      {showSplash && (
        <SplashScreen
          lang={activeLang}
          logoUrl={settings.Logo_URL}
          taglineOverride={tagline}
          onFinish={handleSplashFinish}
        />
      )}

      {/* Persistent Top Header */}
      {route.name === 'home' ? (
        <>
          {/* Clean non-overlapping top utility row placed strictly ABOVE the hero brand & banners */}
          <header className="no-print bg-[#FFF9F2] border-b border-[#E5C99E]/70">
            <div
              className={`mx-auto px-3 sm:px-4 py-2.5 flex flex-row items-center justify-between gap-2 flex-nowrap ${containerWidth}`}
            >
              <div
                className="inline-flex items-center h-[38px] rounded-full bg-white border border-[#E5C99E] p-0.5 shadow-sm shrink-0"
                role="group"
                aria-label="Language"
              >
                {(
                  [
                    ['bn', 'বাং'],
                    ['hi', 'हिं'],
                    ['en', 'EN'],
                  ] as [Language, string][]
                ).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSelectLanguage(code)}
                    className={`h-full px-2.5 rounded-full text-[12px] font-bold leading-none inline-flex items-center justify-center transition-colors ${
                      activeLang === code
                        ? 'bg-[#8B1E2D] text-white'
                        : 'text-[#6E5D57] hover:text-[#8B1E2D]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-[38px] px-3.5 rounded-full bg-[#1F8E4D] text-white text-[13px] font-bold leading-none inline-flex items-center justify-center gap-1.5 shadow-sm shrink-0 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="sm:hidden">WhatsApp</span>
                <span className="hidden sm:inline">{t.talkDirect}</span>
              </a>
            </div>
          </header>

          {/* Centered 2-Column Hero Brand Header directly below utility row */}
          <div className="no-print bg-[#FFF9F2] border-b border-[#E5C99E] pt-3.5 pb-4 px-3 sm:px-4 mb-3">
            <div className={`mx-auto ${containerWidth}`}>
              <button
                type="button"
                onClick={() => setRoute({ name: 'home' })}
                className="w-full flex items-center justify-center gap-4 sm:gap-6 flex-nowrap text-center"
              >
                {/* Left Column: Standalone Enlarged Circular Royal 'শু' Logo */}
                <span className="w-20 h-20 sm:w-24 sm:h-24 md:w-[100px] md:h-[100px] shrink-0 flex items-center justify-center">
                  <ShubhokkhonLogo
                    fluid
                    size={100}
                    variant="badge"
                    logoUrl={settings.Logo_URL}
                    lang={activeLang}
                    alt={BRAND_NAMES[activeLang]}
                    className="drop-shadow-sm"
                  />
                </span>

                {/* Right Column: Wordmark + Gold Divider + 3-dot Tagline */}
                <span className="flex flex-col items-center text-center min-w-0">
                  <h1
                    className={`text-3xl sm:text-4xl font-bold tracking-wide text-[#640E1A] leading-tight ${
                      activeLang === 'bn'
                        ? 'font-serif-bn'
                        : activeLang === 'hi'
                        ? 'font-sans-hi'
                        : 'font-display-en'
                    }`}
                  >
                    {BRAND_NAMES[activeLang]}
                  </h1>

                  {/* Thin antique-gold horizontal divider with center diamond strictly under wordmark */}
                  <span
                    className="flex items-center justify-center gap-1.5 w-full max-w-[220px] sm:max-w-[260px] my-1.5"
                    aria-hidden="true"
                  >
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C89B3C]" />
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#C89B3C] shrink-0" />
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C89B3C]" />
                  </span>

                  <span className="text-[11px] sm:text-xs font-medium text-[#0D254C]/80 leading-snug max-w-[240px] sm:max-w-none">
                    {tagline}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </>
      ) : (
        <header className="no-print sticky top-0 z-30 bg-[#FFF9F2]/95 backdrop-blur-md border-b border-[#E5C99E]">
          <div
            className={`mx-auto px-2.5 sm:px-4 py-2 grid grid-cols-[auto_1fr_auto] items-center gap-1.5 sm:gap-2 ${containerWidth}`}
          >
            <button
              type="button"
              onClick={() => setRoute({ name: 'home' })}
              className="min-h-[36px] px-2 rounded-full bg-white border border-[#E5C99E] text-[#8B1E2D] text-[12.5px] font-bold inline-flex items-center gap-1 shrink-0"
              aria-label={t.home}
            >
              <HomeIcon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.home}</span>
            </button>

            <button
              type="button"
              onClick={() => setRoute({ name: 'home' })}
              className="flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 justify-self-center"
            >
              <ShubhokkhonLogo
                size={26}
                variant="badge"
                logoUrl={settings.Logo_URL}
                lang={activeLang}
                alt={BRAND_NAMES[activeLang]}
              />
              <span
                className={`text-[18px] sm:text-[21px] font-bold text-[#8B1E2D] leading-relaxed truncate ${
                  activeLang === 'bn'
                    ? 'font-serif-bn'
                    : activeLang === 'hi'
                    ? 'font-sans-hi'
                    : 'font-display-en'
                }`}
              >
                {BRAND_NAMES[activeLang]}
              </span>
            </button>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 justify-self-end">
              <div
                className="inline-flex items-center rounded-full bg-white border border-[#E5C99E] p-0.5 shadow-sm"
                role="group"
                aria-label="Language"
              >
                {(
                  [
                    ['bn', 'বাং'],
                    ['hi', 'हिं'],
                    ['en', 'EN'],
                  ] as [Language, string][]
                ).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSelectLanguage(code)}
                    className={`min-h-[30px] px-2 rounded-full text-[11px] sm:text-[12px] font-bold transition-colors ${
                      activeLang === code
                        ? 'bg-[#8B1E2D] text-white'
                        : 'text-[#6E5D57] hover:text-[#8B1E2D]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[34px] px-2.5 sm:px-3 rounded-full bg-[#1F8E4D] text-white text-[13px] font-bold inline-flex items-center gap-1 shadow-sm"
                aria-label={t.talkDirect}
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{t.talkDirect}</span>
              </a>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 w-full mx-auto px-3 sm:px-4 pt-2 ${
          showBottomBar ? 'pb-32' : 'pb-8'
        } ${containerWidth}`}
      >
        {route.name === 'home' && (
          <HomeScreen
            lang={activeLang}
            settings={settings}
            dynamicCatalog={dynamicCatalog}
            shortlist={shortlist}
            onOpenDepartment={(deptId) => setRoute({ name: 'menu-card', deptId })}
            onOpenMenuBuilder={() => setRoute({ name: 'menu-card', deptId: 'food' })}
            onOpenSelectionSheet={() => setRoute({ name: 'selection-sheet' })}
            onOpenStaffPortal={() =>
              setRoute(
                staffSession
                  ? staffSession.role === 'exec'
                    ? { name: 'exec-dashboard' }
                    : staffSession.role === 'vendor'
                    ? { name: 'vendor-portal' }
                    : { name: 'admin-portal' }
                  : { name: 'staff-login' }
              )
            }
            isInstallable={isInstallable}
            isInstalled={isInstalled}
            onInstallApp={() => {
              install().catch(() => {});
            }}
          />
        )}

        {route.name === 'menu-card' && (
          <MenuCardView
            lang={activeLang}
            settings={settings}
            catalog={dynamicCatalog}
            catalogSource={catalogSource}
            initialDeptId={route.deptId}
            shortlist={shortlist}
            onUpdateShortlistItem={(
              item: RateCardItem,
              dept: RateCardDepartment,
              qty: number
            ) => {
              setShortlist((prev) => {
                const isDayMeal = isDayMealItem(item);
                const clampedQty = isDayMeal
                  ? qty <= 0
                    ? 0
                    : Math.min(50, Math.max(25, Math.round(qty)))
                  : qty;
                if (clampedQty <= 0) return prev.filter((x) => x.code !== item.code);
                const exists = prev.find((x) => x.code === item.code);
                if (exists) {
                  return prev.map((x) =>
                    x.code === item.code ? { ...x, qty: clampedQty } : x
                  );
                }
                const headingTitle = dynamicCatalog.headings.find(
                  (h) => h.id === item.heading_id
                )?.title_bn;
                showToast(t.addedToList);
                return [
                  ...prev,
                  {
                    code: item.code,
                    category: mapDepartmentToCategory(dept.id),
                    title_bn: item.title_bn,
                    title_hi: item.title_hi,
                    title_en: item.title_en,
                    base_price: item.price,
                    price_unit: item.unit,
                    qty: clampedQty,
                    note: '',
                    departmentId: isDayMeal ? 'day_meals' : dept.id,
                    section: headingTitle,
                    vegType: item.veg_type,
                    isDayMeal,
                  },
                ];
              });
            }}
            onToggleFoodShortlistItem={(item, headingTitle) => {
              setShortlist((prev) => {
                const exists = prev.some((x) => x.code === item.code);
                if (exists) return prev.filter((x) => x.code !== item.code);
                showToast(t.addedToList);
                return [
                  ...prev,
                  {
                    code: item.code,
                    category: 'Food_Dining',
                    title_bn: item.title_bn,
                    title_hi: item.title_hi,
                    title_en: item.title_en,
                    base_price: item.price,
                    price_unit: item.unit,
                    qty: 1,
                    note: '',
                    departmentId: 'food',
                    section: headingTitle,
                    vegType: item.veg_type,
                    isReadyMadePlate: Boolean(
                      item.is_ready_made_plate ||
                        item.heading_id === 'food-ready_made_plates' ||
                        /^(PV|NV)-0\d$/i.test(item.id)
                    ),
                  },
                ];
              });
            }}
            onAddFishMatrixItem={(entry) => {
              setShortlist((prev) => {
                const exists = prev.some((x) => x.code === entry.code);
                const row: ShortlistItem = {
                  code: entry.code,
                  category: 'Food_Dining',
                  title_bn: `${entry.fishName} (${entry.cookStyle})`,
                  title_hi: `${entry.fishName} (${entry.cookStyle})`,
                  title_en: `${entry.fishName} (${entry.cookStyle})`,
                  base_price: entry.price,
                  price_unit: 'per_plate',
                  qty: 1,
                  note: '',
                  departmentId: 'food',
                  section: 'মাছ ও চিংড়ি (৯×৯)',
                  fishName: entry.fishName,
                  cookStyle: entry.cookStyle,
                  vegType: 'nonveg',
                };
                showToast(t.addedToList);
                if (exists) return prev.map((x) => (x.code === entry.code ? row : x));
                return [...prev, row];
              });
            }}
            onRemoveShortlistCode={(code) =>
              setShortlist((prev) => prev.filter((x) => x.code !== code))
            }
            onOpenSelectionSheet={(guestCount) =>
              setRoute({ name: 'selection-sheet', guestCount })
            }
            onSaveFoodMenuPlate={(selection) => {
              handleSaveCustomMenu(selection);
            }}
            onGoToShortlist={() => setRoute({ name: 'shortlist' })}
            onBack={() => setRoute({ name: 'home' })}
          />
        )}

        {route.name === 'selection-sheet' && (
          <FreshSelectionSheet
            lang={activeLang}
            settings={settings}
            catalog={dynamicCatalog}
            shortlist={shortlist}
            initialGuestCount={route.guestCount}
            staffSession={staffSession}
            onUpdateQty={(code, qty) =>
              setShortlist((prev) => {
                const isDay = isDayMealCode(code);
                const nextQty =
                  isDay && qty > 0
                    ? Math.min(50, Math.max(25, Math.round(qty)))
                    : qty;
                return nextQty <= 0
                  ? prev.filter((i) => i.code !== code)
                  : prev.map((i) => (i.code === code ? { ...i, qty: nextQty } : i));
              })
            }
            onRemoveItem={(code) =>
              setShortlist((prev) => prev.filter((i) => i.code !== code))
            }
            onAddMore={() => setRoute({ name: 'menu-card', deptId: 'food' })}
            onBack={() =>
              setRoute(
                staffSession?.role === 'exec'
                  ? { name: 'exec-dashboard' }
                  : { name: 'home' }
              )
            }
            onToast={showToast}
          />
        )}

        {route.name === 'gallery' && (
          <GalleryScreen
            lang={activeLang}
            category={route.category}
            items={catalog[route.category] || []}
            shortlistCodes={shortlistCodes}
            onBack={() => setRoute({ name: 'home' })}
            onSelectItem={(item, category) => setDetailTarget({ item, category })}
            onToggleShortlist={handleToggleShortlist}
            onOpenMenuBuilder={() => setRoute({ name: 'menu-builder' })}
          />
        )}

        {route.name === 'menu-builder' && (
          <CateringMenuCard
            lang={activeLang}
            dynamicCatalog={dynamicCatalog}
            catalogSource={catalogSource}
            initialSelection={editingMenuSelection}
            onSave={handleSaveCustomMenu}
            onBack={() => setRoute({ name: 'home' })}
          />
        )}

        {route.name === 'shortlist' && (
          <ShortlistScreen
            lang={activeLang}
            settings={settings}
            shortlist={shortlist}
            onBackHome={() => setRoute({ name: 'home' })}
            onOpenCategory={(category) => setRoute({ name: 'gallery', category })}
            onEditCustomMenu={(item) =>
              setRoute({ name: 'menu-builder', editingCode: item.code })
            }
            onRemoveItem={(code) =>
              setShortlist((prev) => prev.filter((i) => i.code !== code))
            }
            onUpdateNote={(code, note) =>
              setShortlist((prev) =>
                prev.map((i) => (i.code === code ? { ...i, note } : i))
              )
            }
            onOpenSelectionSheet={() => setRoute({ name: 'selection-sheet' })}
            onProceedToBooking={() => setRoute({ name: 'booking' })}
          />
        )}

        {route.name === 'booking' && (
          <BookingFormScreen
            lang={activeLang}
            settings={settings}
            shortlist={shortlist}
            onBack={() => setRoute({ name: 'shortlist' })}
            onBookingCreated={(booking) => {
              setShortlist([]);
              setRoute({ name: 'receipt', booking });
              showToast('Booking confirmed!');
            }}
            onToast={showToast}
          />
        )}

        {route.name === 'my-bookings' && (
          <CustomerBookingsScreen
            lang={activeLang}
            settings={settings}
            session={customerSession}
            onLogin={(s) => setCustomerSession(s)}
            onLogout={() => setCustomerSession(null)}
            onOpenReceipt={(booking) => setRoute({ name: 'receipt', booking })}
            onBackHome={() => setRoute({ name: 'home' })}
            onToast={showToast}
          />
        )}

        {route.name === 'receipt' && (
          <ReceiptScreen
            lang={activeLang}
            settings={settings}
            booking={route.booking}
            onGoHome={() =>
              setRoute(
                staffSession
                  ? staffSession.role === 'exec'
                    ? { name: 'exec-dashboard' }
                    : staffSession.role === 'admin'
                    ? { name: 'admin-portal' }
                    : { name: 'home' }
                  : { name: 'home' }
              )
            }
          />
        )}

        {route.name === 'staff-login' && (
          <StaffPortalLogin
            lang={activeLang}
            logoUrl={settings.Logo_URL}
            tagline={tagline}
            onSuccess={handleStaffLoginSuccess}
            onCancel={() => setRoute({ name: 'home' })}
          />
        )}

        {route.name === 'exec-dashboard' && staffSession?.role === 'exec' && (
          <ExecutiveDashboard
            lang={activeLang}
            session={staffSession}
            settings={settings}
            catalog={catalog}
            dynamicCatalog={dynamicCatalog}
            menuItems={menuItems}
            onLogout={() => {
              setStaffSession(null);
              setRoute({ name: 'home' });
            }}
            onOpenReceipt={(booking) => setRoute({ name: 'receipt', booking })}
            onOpenSelectionSheet={() => setRoute({ name: 'selection-sheet' })}
            onToast={showToast}
          />
        )}

        {route.name === 'vendor-portal' && staffSession?.role === 'vendor' && (
          <VendorPortal
            lang={activeLang}
            session={staffSession}
            settings={settings}
            onLogout={() => {
              setStaffSession(null);
              setRoute({ name: 'home' });
            }}
            onToast={showToast}
          />
        )}

        {route.name === 'admin-portal' && staffSession?.role === 'admin' && (
          <AdminPortal
            lang={activeLang}
            session={staffSession}
            settings={settings}
            catalog={catalog}
            dynamicCatalog={dynamicCatalog}
            menuItems={menuItems}
            onSettingsChanged={setSettings}
            onDynamicCatalogChanged={setDynamicCatalog}
            onMenuChanged={setMenuItems}
            onLogout={() => {
              setStaffSession(null);
              setRoute({ name: 'home' });
            }}
            onReplaySplash={() => setShowSplash(true)}
            onToast={showToast}
          />
        )}
      </main>

      {/* Sticky Bottom Bar */}
      {showBottomBar && (
        <nav
          aria-label="Primary Navigation"
          className="no-print fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5C99E] pb-safe"
        >
          <div className={`mx-auto px-3 py-2 grid grid-cols-3 gap-2 ${containerWidth}`}>
            <button
              type="button"
              onClick={() => setRoute({ name: 'home' })}
              className={`min-h-[48px] rounded-xl text-[13.5px] font-bold flex flex-col sm:flex-row items-center justify-center gap-1 ${
                route.name === 'home'
                  ? 'bg-[#FBF1E4] text-[#8B1E2D] border border-[#C89B3C]'
                  : 'text-[#6E5D57]'
              }`}
            >
              <HomeIcon className="w-5 h-5" />
              <span>{t.home}</span>
            </button>

            <button
              type="button"
              onClick={() => setRoute({ name: 'my-bookings' })}
              className={`min-h-[48px] rounded-xl text-[13.5px] font-bold flex flex-col sm:flex-row items-center justify-center gap-1 ${
                route.name === 'my-bookings'
                  ? 'bg-[#FBF1E4] text-[#8B1E2D] border border-[#C89B3C]'
                  : 'text-[#6E5D57]'
              }`}
            >
              <CalendarCheck className="w-5 h-5" />
              <span>{t.myBookings}</span>
            </button>

            <button
              type="button"
              onClick={() => setRoute({ name: 'shortlist' })}
              className={`min-h-[48px] px-2 rounded-xl text-[13.5px] font-bold flex items-center justify-center gap-1.5 shadow-sm ${
                route.name === 'shortlist'
                  ? 'bg-[#6E1622] text-white'
                  : 'bg-[#8B1E2D] text-white'
              }`}
            >
              <Heart className="w-4 h-4 fill-current shrink-0" />
              <span className="truncate hidden sm:inline">{t.shortlist}</span>
              <span className="min-w-[24px] h-[24px] px-1 rounded-full bg-[#C89B3C] text-[#0D254C] text-[13px] font-bold inline-flex items-center justify-center">
                {toLocalDigits(shortlist.length, activeLang)}
              </span>
            </button>
          </div>
        </nav>
      )}

      {detailTarget && (
        <ItemDetailsModal
          lang={activeLang}
          item={detailTarget.item}
          category={detailTarget.category}
          isShortlisted={shortlistCodes.has(detailTarget.item.code)}
          onClose={() => setDetailTarget(null)}
          onToggleShortlist={handleToggleShortlist}
        />
      )}

      {toast && (
        <div
          role="status"
          className="no-print fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl shadow-lg border flex items-center gap-2 text-[14.5px] font-semibold max-w-[92vw]"
          style={{
            backgroundColor: toast.type === 'error' ? '#FDF1F0' : '#EEF8F2',
            borderColor: toast.type === 'error' ? '#B3261E' : '#1F8E4D',
            color: toast.type === 'error' ? '#B3261E' : '#176E3B',
          }}
        >
          {toast.type === 'error' ? (
            <XCircle className="w-5 h-5 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          )}
          <span className="truncate">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
