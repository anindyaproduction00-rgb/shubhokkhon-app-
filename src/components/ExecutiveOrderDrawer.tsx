import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  FileText,
  Lock,
  Plus,
  Send,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { UI_TEXT, pickText } from '../i18n/translations';
import { execRequest90Payment, execSaveOrder } from '../services/api';
import type {
  AppSettings,
  Booking,
  CatalogByCategory,
  CategoryKey,
  CustomMenuSelection,
  DynamicCatalogState,
  Language,
  MenuItem,
  OrderLineItem,
  RateCardDepartment,
  RateCardItem,
} from '../types';
import { formatINR } from '../utils/dateIST';
import { CATEGORY_ORDER, getCategoryTitle, mapDepartmentToCategory } from '../utils/media';
import {
  calculatePaymentBreakdown,
  computeItemLineTotal,
  computeOrderSubtotal,
} from '../utils/payments';
import { MenuCardView } from './MenuCardView';
import { PaymentBreakdownTable } from './PaymentBreakdownTable';

interface ExecutiveOrderDrawerProps {
  lang: Language;
  booking: Booking;
  settings: AppSettings;
  catalog: CatalogByCategory;
  dynamicCatalog: DynamicCatalogState;
  menuItems: MenuItem[];
  execName: string;
  onClose: () => void;
  onUpdated: (booking: Booking) => Promise<void>;
  onOpenReceipt: (booking: Booking) => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export function ExecutiveOrderDrawer({
  lang,
  booking,
  settings,
  catalog,
  dynamicCatalog,
  execName,
  onClose,
  onUpdated,
  onOpenReceipt,
  onToast,
}: ExecutiveOrderDrawerProps) {
  const t = UI_TEXT[lang];
  const [items, setItems] = useState<OrderLineItem[]>(() =>
    booking.items.map((i) => ({ ...i }))
  );
  const [discount, setDiscount] = useState(String(booking.discount_amount || 0));
  const [showAddCat, setShowAddCat] = useState(false);
  const [addCategory, setAddCategory] = useState<CategoryKey>('Venue_Decor');
  const [showMenuBuilder, setShowMenuBuilder] = useState(false);
  const [editingMenuLineId, setEditingMenuLineId] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [saving, setSaving] = useState(false);

  const subtotal = useMemo(() => computeOrderSubtotal(items), [items]);
  const numDiscount = Math.max(0, Number(discount) || 0);
  const maxAllowedDiscount = Math.round((subtotal * settings.Max_Discount_Percent) / 100);
  const discountExceedsCap = numDiscount > maxAllowedDiscount && !booking.discount_approved_by_admin;
  const finalTotal = Math.max(0, subtotal - numDiscount);
  const bd = calculatePaymentBreakdown(finalTotal, booking.pencil_fee, numDiscount, subtotal);

  const handleSaveMenuSelection = (selection: CustomMenuSelection) => {
    const labelSuffix =
      selection.dietaryMode === 'veg' ? 'নিরামিষ' : 'আমিষ';
    const enSuffix = selection.dietaryMode === 'veg' ? 'Veg' : 'Non-Veg';

    if (editingMenuLineId) {
      setItems((prev) =>
        prev.map((it) =>
          it.line_id === editingMenuLineId
            ? {
                ...it,
                title_bn: `কাস্টম ক্যাটারিং মেনু (${labelSuffix})`,
                title_hi: `कस्टम कैटरिंग मेनू (${enSuffix})`,
                title_en: `Custom Catering Menu (${enSuffix})`,
                base_price: selection.perPlateTotal,
                qty: selection.guestCount,
                customMenu: selection,
              }
            : it
        )
      );
    } else {
      setItems((prev) => [
        ...prev,
        {
          line_id: `L-MN-${Date.now().toString().slice(-4)}`,
          code: 'FD-MENU',
          category: 'Food_Dining',
          title_bn: `কাস্টম ক্যাটারিং মেনু (${labelSuffix})`,
          title_hi: `कस्टम कैटरिंग मेनू (${enSuffix})`,
          title_en: `Custom Catering Menu (${enSuffix})`,
          base_price: selection.perPlateTotal,
          price_unit: 'per_plate',
          qty: selection.guestCount,
          note: `${selection.dishesSnapshot.length} dishes`,
          customMenu: selection,
          review_status: 'PENDING',
        },
      ]);
    }
    setShowMenuBuilder(false);
    setEditingMenuLineId(null);
    onToast('Catering menu updated in quote!');
  };

  const handleAddCatalogItem = (code: string) => {
    const found = (catalog[addCategory] || []).find((c) => c.code === code);
    if (!found) return;
    if (found.is_catering_builder) {
      setShowAddCat(false);
      setEditingMenuLineId(null);
      setShowMenuBuilder(true);
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        line_id: `L-${Date.now().toString().slice(-4)}`,
        code: found.code,
        category: addCategory,
        title_bn: found.title_bn,
        title_hi: found.title_hi,
        title_en: found.title_en,
        base_price: found.base_price,
        price_unit: found.price_unit,
        qty: found.price_unit === 'per_plate' ? booking.guest_count || 100 : 1,
        note: '',
        review_status: 'PENDING',
      },
    ]);
    setShowAddCat(false);
  };

  const handleAddCustom = () => {
    const p = Number(customPrice) || 0;
    if (!customTitle.trim() || p <= 0) return;
    setItems((prev) => [
      ...prev,
      {
        line_id: `L-EX-${Date.now().toString().slice(-4)}`,
        code: `EX-${prev.length + 1}`,
        category: 'Others',
        title_bn: customTitle.trim(),
        title_hi: customTitle.trim(),
        title_en: customTitle.trim(),
        base_price: p,
        price_unit: 'flat',
        qty: 1,
        note: 'Custom line item',
        review_status: 'PENDING',
      },
    ]);
    setCustomTitle('');
    setCustomPrice('');
  };

  const handleSave = async (sendForOtp: boolean) => {
    setSaving(true);
    try {
      const res = await execSaveOrder({
        bookingId: booking.booking_id,
        items,
        discountAmount: numDiscount,
        discountApprovalNeeded: discountExceedsCap,
        execName,
        sendForOtp,
      });
      if (!res.ok || !res.booking) {
        onToast(res.error || 'Save failed', 'error');
        return;
      }
      await onUpdated(res.booking);
      if (res.versionIncremented) {
        onToast(
          'পুনরায় কাস্টমার OTP লাগবে — অর্ডার ভার্সন বৃদ্ধি করা হয়েছে!',
          'error'
        );
      } else {
        onToast(sendForOtp ? 'Sent to Customer for OTP approval!' : 'Draft saved');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRequest90 = async () => {
    setSaving(true);
    try {
      const res = await execRequest90Payment(booking.booking_id, execName);
      if (res.ok && res.booking) {
        await onUpdated(res.booking);
        onToast('৯০% অনলাইন পেমেন্টের অনুরোধ পাঠানো হয়েছে (কোনো নগদ নয়)');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2B211E]/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[94dvh] bg-[#FFF9F2] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col wedding-shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3.5 bg-[#8B1E2D] text-[#FFF9F2] flex items-center justify-between">
          <div>
            <p className="text-[12.5px] font-bold text-[#F5D996]">
              {booking.booking_id} • v{booking.order_version}
            </p>
            <h3 className="text-[19px] font-bold">{booking.customer_name}</h3>
          </div>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {showMenuBuilder ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setShowMenuBuilder(false);
                  setEditingMenuLineId(null);
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-white border border-[#8B1E2D] text-[#8B1E2D] font-bold text-[13.5px]"
              >
                ← Back to Order Summary
              </button>
              <MenuCardView
                lang={lang}
                settings={settings}
                catalog={dynamicCatalog}
                shortlist={items}
                compact
                onUpdateShortlistItem={(item: RateCardItem, dept: RateCardDepartment, qty: number) => {
                  setItems((prev) => {
                    if (qty <= 0) return prev.filter((x) => x.code !== item.code);
                    const exists = prev.find((x) => x.code === item.code);
                    if (exists) return prev.map((x) => (x.code === item.code ? { ...x, qty } : x));
                    return [
                      ...prev,
                      {
                        line_id: `L-${Date.now().toString().slice(-4)}`,
                        code: item.code,
                        category: mapDepartmentToCategory(dept.id),
                        title_bn: item.title_bn,
                        title_hi: item.title_hi,
                        title_en: item.title_en,
                        base_price: item.price,
                        price_unit: item.unit,
                        qty,
                        note: '',
                        review_status: 'PENDING',
                      },
                    ];
                  });
                }}
                onSaveFoodMenuPlate={(sel) => handleSaveMenuSelection(sel)}
              />
            </div>
          ) : (
            <>
              {booking.order_otp_confirmed && (
                <div className="rounded-xl bg-[#EEF8F2] border-2 border-[#1F8E4D] p-3 flex items-start gap-2 text-[14px] text-[#176E3B]">
                  <Lock className="w-5 h-5 shrink-0 mt-0.5" />
                  <p>
                    <strong>OTP-Confirmed Order Lock Active:</strong> Any edit to items, qty, or
                    price will increment Order Version and require a fresh Customer OTP!
                  </p>
                </div>
              )}

              {/* Quick Add Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingMenuLineId(null);
                    setShowMenuBuilder(true);
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#8B1E2D] text-white text-[14px] font-bold inline-flex items-center gap-1.5"
                >
                  <UtensilsCrossed className="w-4 h-4" />
                  Open Dynamic Menu Card (6 Depts)
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddCat((v) => !v)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] text-[14px] font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add Service
                </button>
                <button
                  type="button"
                  onClick={() => onOpenReceipt(booking)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#DFCBB3] text-[#2B211E] text-[14px] font-bold inline-flex items-center gap-1"
                >
                  <FileText className="w-4 h-4" />
                  Receipt
                </button>
              </div>

              {showAddCat && (
                <div className="rounded-2xl bg-white border border-[#C89B3C] p-3 space-y-2">
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {CATEGORY_ORDER.map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setAddCategory(k)}
                        className={`px-3 py-1 rounded-full text-[12.5px] font-bold whitespace-nowrap ${
                          addCategory === k ? 'bg-[#8B1E2D] text-white' : 'bg-[#FBF1E4]'
                        }`}
                      >
                        {getCategoryTitle(k, lang)}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {(catalog[addCategory] || []).map((ci) => (
                      <button
                        key={ci.code}
                        type="button"
                        onClick={() => handleAddCatalogItem(ci.code)}
                        className="w-full text-left p-2 rounded-lg bg-[#FFF9F2] border border-[#EBDCC8] flex justify-between text-[13.5px]"
                      >
                        <span className="truncate font-semibold">
                          [{ci.code}] {pickText(lang, ci.title_bn, ci.title_hi, ci.title_en)}
                        </span>
                        <span className="font-bold text-[#8B1E2D]">
                          {formatINR(ci.base_price, lang)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Order Line Items */}
              <div className="space-y-2">
                {items.map((it) => (
                  <div
                    key={it.line_id}
                    className="rounded-xl bg-white border border-[#EBDCC8] p-3 space-y-2"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-bold text-[14.5px]">
                          [{it.code}] {pickText(lang, it.title_bn, it.title_hi, it.title_en)}
                        </p>
                        {it.customMenu && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMenuLineId(it.line_id);
                              setShowMenuBuilder(true);
                            }}
                            className="text-[12.5px] font-bold text-[#8B1E2D] underline"
                          >
                            Edit Menu ({it.customMenu.dishesSnapshot.length} dishes @ ₹{it.customMenu.perPlateTotal})
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setItems((p) => p.filter((x) => x.line_id !== it.line_id))}
                        className="text-[#B3261E] p-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[13.5px]">
                      <div className="flex items-center gap-2">
                        <span>Qty:</span>
                        <input
                          type="number"
                          min={1}
                          value={it.qty}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 1);
                            setItems((prev) =>
                              prev.map((x) =>
                                x.line_id === it.line_id
                                  ? {
                                      ...x,
                                      qty: val,
                                      customMenu: x.customMenu
                                        ? { ...x.customMenu, guestCount: val }
                                        : undefined,
                                    }
                                  : x
                              )
                            );
                          }}
                          className="w-20 min-h-[36px] px-2 rounded-lg border border-[#DFCBB3] font-bold"
                        />
                        <span>× ₹{it.base_price}</span>
                      </div>
                      <strong className="text-[#8B1E2D]">
                        {formatINR(computeItemLineTotal(it), lang)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Custom Line */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Custom item name"
                  className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-[#DFCBB3] text-[14px]"
                />
                <input
                  type="number"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="₹ Price"
                  className="w-28 min-h-[42px] px-3 rounded-xl bg-white border border-[#DFCBB3] text-[14px]"
                />
                <button
                  type="button"
                  onClick={handleAddCustom}
                  className="min-h-[42px] px-4 rounded-xl bg-[#8B1E2D] text-white font-bold text-[14px]"
                >
                  Add
                </button>
              </div>

              {/* Discount Cap Enforcement */}
              <div className="rounded-xl bg-white border border-[#EBDCC8] p-3 space-y-1.5">
                <label className="block text-[14px] font-semibold">
                  Discount (₹) — Max Cap {settings.Max_Discount_Percent}% ({formatINR(maxAllowedDiscount, lang)})
                </label>
                <input
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-bold"
                />
                {discountExceedsCap && (
                  <p className="text-[13px] font-bold text-[#B3261E] inline-flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    অ্যাডমিন অনুমোদন প্রয়োজন (Exceeds {settings.Max_Discount_Percent}% cap)
                  </p>
                )}
              </div>

              <PaymentBreakdownTable breakdown={bd} lang={lang} />

              <p className="text-[12.5px] font-semibold text-[#8B1E2D] bg-[#FFF5DE] border border-[#C89B3C] rounded-xl p-2.5">
                {t.zeroCashWarning}
              </p>
            </>
          )}
        </div>

        {!showMenuBuilder && (
          <div className="p-3.5 bg-white border-t border-[#EBDCC8] pb-safe flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="min-h-[48px] px-4 rounded-xl bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] font-bold text-[14.5px]"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving || discountExceedsCap}
              onClick={() => handleSave(true)}
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#8B1E2D] disabled:bg-[#CBBAB2] text-white font-bold text-[14.5px] inline-flex items-center justify-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              {discountExceedsCap ? 'অ্যাডমিন অনুমোদন প্রয়োজন' : 'Send for Customer OTP'}
            </button>
            {booking.order_otp_confirmed && booking.paid_90_amount === 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={handleRequest90}
                className="w-full min-h-[48px] rounded-xl bg-[#1F8E4D] text-white font-bold text-[15px]"
              >
                ৯০% পেমেন্টের অনুরোধ পাঠান (In-App Digital Only)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
