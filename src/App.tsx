import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Home as HomeIcon,
  MessageCircle,
  Ticket,
  XCircle,
} from 'lucide-react';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from './config';
import {
  isCakeItem,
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
  OccasionKey,
  RateCardDepartment,
  RateCardItem,
  ShortlistItem,
  StaffSession,
} from './types';
import { toLocalDigits } from './utils/dateIST';
import { mapDepartmentToCategory } from './utils/media';
import { isStaffGuestOverrideRole } from './utils/payments';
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

  // Shared Launchpad & Strict Role-Based Guest State
  const [occasion, setOccasion] = useState<OccasionKey>('বিয়ে');
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [nearestLocation, setNearestLocation] = useState<string>('');
  const [customGuestCount, setCustomGuestCount] = useState<number>(150);
  const [overrideReason, setOverrideReason] = useState<string>('');

  const canOverrideGuests = isStaffGuestOverrideRole(staffSession?.role);

  // Re-clamp guest count immediately whenever staff logs out or role loses override permission
  useEffect(() => {
    if (!canOverrideGuests) {
      setCustomGuestCount((prev) => (prev < 150 ? 150 : prev));
      setOverrideReason('');
      setShortlist((prev) =>
        prev.map((item) =>
          item.isDayMeal || isDayMealCode(item.code)
            ? { ...item, qty: Math.min(50, Math.max(25, Math.round(item.qty || 25))) }
            : item
        )
      );
    }
  }, [canOverrideGuests]);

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
    : route.name === 'home'
    ? 'max-w-[460px]'
    : route.name === 'menu-card' ||
      route.name === 'selection-sheet' ||
      route.name === 'gallery'
    ? 'max-w-4xl'
    : 'max-w-2xl';

  const waUrl = `https://wa.me/${String(settings.WhatsApp_Number ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(
    `${BRAND_NAMES[activeLang]} — inquiry`
  )}`;

  return (
    <div
      className={`min-h-dvh text-[#0D254C] flex flex-col ${
        route.name === 'home' ? 'bg-[#F5EFE4]' : 'bg-[#FFF9F2]'
      }`}
    >
      {showSplash && (
        <SplashScreen
          lang={activeLang}
          logoUrl={settings.Logo_URL}
          taglineOverride={tagline}
          onFinish={handleSplashFinish}
        />
      )}

      {/* Persistent Top Header (HomeScreen renders its own integrated arched maroon header) */}
      {route.name === 'home' ? null : (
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
        className={`flex-1 w-full mx-auto ${
          route.name === 'home'
            ? 'max-w-[460px] min-h-[100dvh] flex flex-col bg-[#FFF9F2] shadow-xl relative overflow-x-hidden px-0 pt-0 pb-0'
            : `px-3 sm:px-4 pt-2 ${showBottomBar ? 'pb-32' : 'pb-8'} ${containerWidth}`
        }`}
      >
        {route.name === 'home' && (
          <HomeScreen
            lang={activeLang}
            settings={settings}
            dynamicCatalog={dynamicCatalog}
            shortlist={shortlist}
            occasion={occasion}
            onSelectOccasion={setOccasion}
            selectedArea={selectedArea}
            onSelectArea={setSelectedArea}
            nearestLocation={nearestLocation}
            onChangeNearestLocation={setNearestLocation}
            onSelectLanguage={handleSelectLanguage}
            onOpenDepartment={(deptId) => setRoute({ name: 'menu-card', deptId })}
            onOpenSelectionSheet={() =>
              setRoute({ name: 'selection-sheet', guestCount: customGuestCount })
            }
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
            staffSession={staffSession}
            occasion={occasion}
            guestCount={customGuestCount}
            onGuestCountChange={(next) => {
              const clamped = canOverrideGuests
                ? Math.max(1, Math.round(next || 1))
                : Math.max(150, Math.round(next || 150));
              setCustomGuestCount(clamped);
            }}
            overrideReason={overrideReason}
            onOverrideReasonChange={setOverrideReason}
            onUpdateShortlistItem={(
              item: RateCardItem,
              dept: RateCardDepartment,
              qty: number
            ) => {
              const key = isCakeItem(item) ? item.id : item.code;
              setShortlist((prev) => {
                const isDayMeal = isDayMealItem(item);
                const clampedQty = isDayMeal
                  ? qty <= 0
                    ? 0
                    : canOverrideGuests
                    ? Math.max(1, Math.round(qty))
                    : Math.min(50, Math.max(25, Math.round(qty)))
                  : qty;
                if (clampedQty <= 0) return prev.filter((x) => x.code !== key);
                const exists = prev.find((x) => x.code === key);
                if (exists) {
                  return prev.map((x) =>
                    x.code === key ? { ...x, qty: clampedQty } : x
                  );
                }
                const headingTitle = dynamicCatalog.headings.find(
                  (h) => h.id === item.heading_id
                )?.title_bn;
                showToast(t.addedToList);
                return [
                  ...prev,
                  {
                    code: key,
                    category: mapDepartmentToCategory(dept.id),
                    title_bn: item.title_bn,
                    title_hi: item.title_hi,
                    title_en: item.title_en,
                    base_price: item.price,
                    price_unit: item.unit,
                    qty: clampedQty,
                    note: '',
                    departmentId: isDayMeal ? 'day_meals' : item.department_id || dept.id,
                    section: headingTitle,
                    vegType: item.veg_type,
                    isDayMeal,
                    cakeWeight: isCakeItem(item) ? item.meta_bn : undefined,
                  },
                ];
              });
            }}
            onUpdateCakeOption={(item, options) => {
              const key = isCakeItem(item) ? item.id : item.code;
              setShortlist((prev) => {
                const eggless = Boolean(options.cakeEggless);
                const price = item.price + (eggless ? 50 : 0);
                const msg = (options.cakeMessage ?? '').trim();
                const exists = prev.find((x) => x.code === key);
                if (exists) {
                  return prev.map((x) =>
                    x.code === key
                      ? {
                          ...x,
                          base_price: price,
                          cakeEggless: eggless,
                          cakeMessage: msg,
                        }
                      : x
                  );
                }
                const headingTitle = dynamicCatalog.headings.find(
                  (h) => h.id === item.heading_id
                )?.title_bn;
                showToast(t.addedToList);
                return [
                  ...prev,
                  {
                    code: key,
                    category: 'Others',
                    title_bn: item.title_bn,
                    title_hi: item.title_hi,
                    title_en: item.title_en,
                    base_price: price,
                    price_unit: item.unit,
                    qty: 1,
                    note: '',
                    departmentId: 'cake_balloon',
                    section: headingTitle,
                    cakeEggless: eggless,
                    cakeMessage: msg,
                    cakeWeight: item.meta_bn,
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
            onOpenSelectionSheet={(guestCount) => {
              const nextG = canOverrideGuests
                ? Math.max(1, Math.round(guestCount || customGuestCount))
                : Math.max(150, Math.round(guestCount || customGuestCount));
              setCustomGuestCount(nextG);
              setRoute({ name: 'selection-sheet', guestCount: nextG });
            }}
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
            initialGuestCount={route.guestCount ?? customGuestCount}
            onGuestCountChange={(next) => {
              const clamped = canOverrideGuests
                ? Math.max(1, Math.round(next || 1))
                : Math.max(150, Math.round(next || 150));
              setCustomGuestCount(clamped);
            }}
            staffSession={staffSession}
            occasion={occasion}
            selectedArea={selectedArea}
            nearestLocation={nearestLocation}
            onChangeNearestLocation={setNearestLocation}
            overrideReason={overrideReason}
            onOverrideReasonChange={setOverrideReason}
            onUpdateQty={(code, qty) =>
              setShortlist((prev) => {
                const isDay = isDayMealCode(code);
                const nextQty =
                  isDay && qty > 0
                    ? canOverrideGuests
                      ? Math.max(1, Math.round(qty))
                      : Math.min(50, Math.max(25, Math.round(qty)))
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
            selectedArea={selectedArea}
            nearestLocation={nearestLocation}
            initialGuestCount={customGuestCount}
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

      {/* Sleek Flat 4-Tab Bottom Navigation Bar */}
      {showBottomBar && (
        <nav
          aria-label="Primary Navigation"
          className={`no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full ${containerWidth} h-[52px] bg-[#FFFDF9] border-t border-[#E4D1AE] grid grid-cols-4 z-40 shadow-[0_-2px_10px_rgba(100,14,26,0.05)]`}
        >
          <button
            type="button"
            onClick={() => setRoute({ name: 'home' })}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[12px] leading-tight transition-colors whitespace-nowrap ${
              route.name === 'home'
                ? 'text-[#640E1A] font-bold'
                : 'text-[#6B6560] font-semibold hover:text-[#640E1A]'
            }`}
          >
            {route.name === 'home' && (
              <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[3px] bg-[#640E1A]" />
            )}
            <HomeIcon
              className={`w-[22px] h-[22px] shrink-0 ${
                route.name === 'home' ? 'fill-[#640E1A] text-[#640E1A]' : ''
              }`}
            />
            <span className="truncate">{t.home}</span>
          </button>

          <button
            type="button"
            onClick={() => setRoute({ name: 'my-bookings' })}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[12px] leading-tight transition-colors whitespace-nowrap ${
              route.name === 'my-bookings'
                ? 'text-[#640E1A] font-bold'
                : 'text-[#6B6560] font-semibold hover:text-[#640E1A]'
            }`}
          >
            {route.name === 'my-bookings' && (
              <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[3px] bg-[#640E1A]" />
            )}
            <Ticket className="w-[22px] h-[22px] shrink-0" strokeWidth={1.75} />
            <span className="truncate">{activeLang === 'bn' ? 'আমার বুকিং' : t.myBookings}</span>
          </button>

          <button
            type="button"
            onClick={() => setRoute({ name: 'shortlist' })}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[12px] leading-tight transition-colors whitespace-nowrap ${
              route.name === 'shortlist'
                ? 'text-[#640E1A] font-bold'
                : 'text-[#6B6560] font-semibold hover:text-[#640E1A]'
            }`}
          >
            {route.name === 'shortlist' && (
              <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[3px] bg-[#640E1A]" />
            )}
            <Heart
              className={`w-[22px] h-[22px] shrink-0 ${
                route.name === 'shortlist' ? 'fill-[#640E1A] text-[#640E1A]' : ''
              }`}
              strokeWidth={1.75}
            />
            <span className="inline-flex items-center gap-1 leading-none">
              <span className="truncate">{activeLang === 'bn' ? 'পছন্দ' : t.shortlist}</span>
              <span className="w-5 h-5 rounded-full bg-[#F1DFBA] border border-[#CFA951] text-[#640E1A] text-[11px] font-bold inline-flex items-center justify-center leading-none tabular-nums">
                {toLocalDigits(shortlist.length, activeLang)}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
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
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[12px] leading-tight transition-colors whitespace-nowrap ${
              isStaffView
                ? 'text-[#640E1A] font-bold'
                : 'text-[#6B6560] font-semibold hover:text-[#640E1A]'
            }`}
          >
            {isStaffView && (
              <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[3px] bg-[#640E1A]" />
            )}
            <svg viewBox="0 0 24 24" className="w-[22px] h-[22px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3l7.5 3v6c0 4.5-3.2 7.8-7.5 9-4.3-1.2-7.5-4.5-7.5-9V6L12 3Z" />
              <circle cx="12" cy="10" r="2.3" />
              <path d="M8.5 16c.8-1.6 2-2.4 3.5-2.4s2.7.8 3.5 2.4" />
            </svg>
            <span className="truncate">
              {activeLang === 'bn' ? 'স্টাফ' : activeLang === 'hi' ? 'स्टाफ' : 'Staff'}
            </span>
          </button>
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
