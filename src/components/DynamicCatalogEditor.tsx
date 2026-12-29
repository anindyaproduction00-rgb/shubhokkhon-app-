import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  FileJson,
  FileSpreadsheet,
  Pencil,
  Percent,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { UNIT_LABELS, formatUnitLabel, pickText } from '../i18n/translations';
import {
  applyBulkPercentPriceUpdate,
  resetDynamicCatalogToDefault,
  roundPriceValue,
  saveDynamicCatalog,
} from '../services/api';
import type {
  DepartmentIconKey,
  DynamicCatalogState,
  Language,
  PriceUnit,
  RateCardDepartment,
  RateCardHeading,
  RateCardItem,
} from '../types';
import { formatINR, toLocalDigits } from '../utils/dateIST';
import {
  exportCatalogToCSV,
  exportCatalogToJSON,
  importCatalogFromCSV,
  importCatalogFromJSON,
} from '../utils/csvBackup';
import { DepartmentIcon, DietaryDot } from '../utils/media';

interface DynamicCatalogEditorProps {
  lang: Language;
  catalog: DynamicCatalogState;
  onCatalogChange: (next: DynamicCatalogState) => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

const ALL_UNITS: PriceUnit[] = [
  'per_plate',
  'flat',
  'per_person',
  'per_session',
  'per_day',
  'per_hour',
  'per_piece',
  'per_set',
  'per_sqft',
];

const DEPT_ICON_OPTIONS: DepartmentIconKey[] = [
  'utensils',
  'building',
  'sparkles',
  'camera',
  'scroll',
  'briefcase',
  'crown',
  'gift',
  'music',
];

export function DynamicCatalogEditor({
  lang,
  catalog,
  onCatalogChange,
  onToast,
}: DynamicCatalogEditorProps) {
  const sortedDepts = useMemo(
    () => [...catalog.departments].sort((a, b) => a.sort_order - b.sort_order),
    [catalog.departments]
  );

  const [activeDeptId, setActiveDeptId] = useState<string>(sortedDepts[0]?.id || 'food');
  const [itemModal, setItemModal] = useState<{
    mode: 'add' | 'edit';
    headingId: string;
    draft: RateCardItem;
  } | null>(null);
  const [headingModal, setHeadingModal] = useState<{
    mode: 'add' | 'edit';
    draft: RateCardHeading;
  } | null>(null);
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [newDeptDraft, setNewDeptDraft] = useState({
    title_bn: '',
    title_hi: '',
    title_en: '',
    subtitle_bn: '',
    icon: 'briefcase' as DepartmentIconKey,
    is_catering: false,
  });

  // Bulk % price updater modal
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkScope, setBulkScope] = useState<'heading' | 'department' | 'all'>('department');
  const [bulkHeadingId, setBulkHeadingId] = useState<string>('');
  const [bulkPercent, setBulkPercent] = useState<string>('10');
  const [bulkRoundTo, setBulkRoundTo] = useState<0 | 5 | 10>(5);

  const jsonInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const activeDept =
    sortedDepts.find((d) => d.id === activeDeptId) || sortedDepts[0];
  const isFoodDept = Boolean(activeDept?.is_catering || activeDept?.id === 'food');

  const deptHeadings = useMemo(
    () =>
      [...catalog.headings]
        .filter((h) => h.department_id === activeDept?.id)
        .sort((a, b) => a.sort_order - b.sort_order),
    [catalog.headings, activeDept]
  );

  const persist = async (
    next: DynamicCatalogState,
    actionNote: string,
    syncPayload?: Record<string, unknown>
  ) => {
    const saved = await saveDynamicCatalog(next, actionNote, syncPayload);
    onCatalogChange(saved);
  };

  // ---- Item Inline Price / Toggle / Reorder / Delete ----
  const handleInlinePriceChange = (itemId: string, nextPrice: number) => {
    const safePrice = Math.max(0, Math.round(Number.isFinite(nextPrice) ? nextPrice : 0));
    const next: DynamicCatalogState = {
      ...catalog,
      items: catalog.items.map((i) =>
        i.id === itemId ? { ...i, price: safePrice } : i
      ),
    };
    persist(next, 'ITEM_PRICE_UPDATED', {
      action: 'admin_save_item',
      item: next.items.find((i) => i.id === itemId),
    });
  };

  const handleToggleItemActive = (item: RateCardItem) => {
    const updated = { ...item, is_active: !item.is_active };
    const next: DynamicCatalogState = {
      ...catalog,
      items: catalog.items.map((i) => (i.id === item.id ? updated : i)),
    };
    persist(next, 'ITEM_VISIBILITY_TOGGLED', { action: 'admin_save_item', item: updated });
  };

  const handleReorderItem = (headingId: string, itemId: string, dir: -1 | 1) => {
    const siblings = [...catalog.items]
      .filter((i) => i.heading_id === headingId)
      .sort((a, b) => a.sort_order - b.sort_order);
    const idx = siblings.findIndex((s) => s.id === itemId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= siblings.length) return;
    [siblings[idx], siblings[swapIdx]] = [siblings[swapIdx], siblings[idx]];
    const orderMap = new Map(siblings.map((s, i) => [s.id, i + 1]));
    const next: DynamicCatalogState = {
      ...catalog,
      items: catalog.items.map((i) =>
        orderMap.has(i.id) ? { ...i, sort_order: orderMap.get(i.id)! } : i
      ),
    };
    persist(next, 'ITEM_REORDERED');
  };

  const handleDeleteItem = (item: RateCardItem) => {
    if (!window.confirm(`"${item.title_bn}" আইটেমটি মুছে ফেলবেন?`)) return;
    const next: DynamicCatalogState = {
      ...catalog,
      items: catalog.items.filter((i) => i.id !== item.id),
    };
    persist(next, 'ITEM_DELETED', { action: 'admin_delete_item', itemId: item.id });
    onToast('আইটেম মুছে ফেলা হয়েছে');
  };

  // ---- Open Add Item Modal inside a specific Heading ----
  const openAddItemModal = (heading: RateCardHeading) => {
    const countInHeading = catalog.items.filter((i) => i.heading_id === heading.id).length;
    const uid = `ITM-${Date.now().toString().slice(-5)}`;
    setItemModal({
      mode: 'add',
      headingId: heading.id,
      draft: {
        id: uid,
        department_id: heading.department_id,
        heading_id: heading.id,
        code: `${heading.department_id.slice(0, 2).toUpperCase()}-${countInHeading + 101}`,
        title_bn: '',
        title_hi: '',
        title_en: '',
        desc_bn: '',
        desc_hi: '',
        desc_en: '',
        price: isFoodDept ? 50 : 5000,
        unit: isFoodDept ? 'per_plate' : 'flat',
        veg_type: isFoodDept
          ? heading.veg_rule === 'nonveg_only'
            ? 'nonveg'
            : 'veg'
          : undefined,
        badge_bn: '',
        image_url: '',
        video_url: '',
        is_active: true,
        sort_order: countInHeading + 1,
      },
    });
  };

  const handleSaveItemModal = async () => {
    if (!itemModal) return;
    const d = itemModal.draft;
    if (!d.title_bn.trim()) {
      onToast('বাংলা নাম লেখা আবশ্যক', 'error');
      return;
    }
    const clean: RateCardItem = {
      ...d,
      title_bn: d.title_bn.trim(),
      title_hi: d.title_hi.trim() || d.title_bn.trim(),
      title_en: d.title_en.trim() || d.title_bn.trim(),
      desc_hi: d.desc_hi || d.desc_bn,
      desc_en: d.desc_en || d.desc_bn,
      badge_hi: d.badge_bn || undefined,
      badge_en: d.badge_bn || undefined,
      price: Math.max(0, Math.round(Number(d.price) || 0)),
    };
    const nextItems =
      itemModal.mode === 'add'
        ? [...catalog.items, clean]
        : catalog.items.map((i) => (i.id === clean.id ? clean : i));
    await persist(
      { ...catalog, items: nextItems },
      itemModal.mode === 'add' ? 'ITEM_ADDED' : 'ITEM_UPDATED',
      { action: 'admin_save_item', item: clean }
    );
    setItemModal(null);
    onToast(itemModal.mode === 'add' ? '✓ নতুন আইটেম ও মূল্য যোগ হয়েছে!' : '✓ আইটেম আপডেট হয়েছে!');
  };

  // ---- Heading CRUD ----
  const openAddHeadingModal = () => {
    if (!activeDept) return;
    const id = `${activeDept.id}-${Date.now().toString().slice(-4)}`;
    setHeadingModal({
      mode: 'add',
      draft: {
        id,
        department_id: activeDept.id,
        title_bn: '',
        title_hi: '',
        title_en: '',
        subtitle_bn: '',
        veg_rule: isFoodDept ? 'both' : undefined,
        is_active: true,
        sort_order: deptHeadings.length + 1,
      },
    });
  };

  const handleSaveHeadingModal = async () => {
    if (!headingModal) return;
    const d = headingModal.draft;
    if (!d.title_bn.trim()) {
      onToast('হেডিং-এর বাংলা নাম দিন', 'error');
      return;
    }
    const clean: RateCardHeading = {
      ...d,
      title_bn: d.title_bn.trim(),
      title_hi: d.title_hi.trim() || d.title_bn.trim(),
      title_en: d.title_en.trim() || d.title_bn.trim(),
    };
    const nextHeadings =
      headingModal.mode === 'add'
        ? [...catalog.headings, clean]
        : catalog.headings.map((h) => (h.id === clean.id ? clean : h));
    await persist(
      { ...catalog, headings: nextHeadings },
      headingModal.mode === 'add' ? 'HEADING_ADDED' : 'HEADING_UPDATED',
      { action: 'admin_save_heading', heading: clean }
    );
    setHeadingModal(null);
    onToast(headingModal.mode === 'add' ? '✓ নতুন হেডিং যোগ হয়েছে!' : '✓ হেডিং আপডেট হয়েছে!');
  };

  const handleReorderHeading = (headingId: string, dir: -1 | 1) => {
    const list = [...deptHeadings];
    const idx = list.findIndex((h) => h.id === headingId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;
    [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
    const orderMap = new Map(list.map((h, i) => [h.id, i + 1]));
    persist(
      {
        ...catalog,
        headings: catalog.headings.map((h) =>
          orderMap.has(h.id) ? { ...h, sort_order: orderMap.get(h.id)! } : h
        ),
      },
      'HEADING_REORDERED'
    );
  };

  const handleDeleteHeading = (h: RateCardHeading) => {
    const count = catalog.items.filter((i) => i.heading_id === h.id).length;
    const msg =
      count > 0
        ? `"${h.title_bn}" হেডিং-এর ভিতরে ${count}টি আইটেম আছে। হেডিংসহ সব আইটেম মুছে ফেলবেন?`
        : `"${h.title_bn}" হেডিংটি মুছে ফেলবেন?`;
    if (!window.confirm(msg)) return;
    persist(
      {
        ...catalog,
        headings: catalog.headings.filter((x) => x.id !== h.id),
        items: catalog.items.filter((i) => i.heading_id !== h.id),
      },
      'HEADING_DELETED',
      { action: 'admin_delete_heading', headingId: h.id }
    );
    onToast('হেডিং মুছে ফেলা হয়েছে');
  };

  // ---- Add New Department ----
  const handleAddDepartment = async () => {
    if (!newDeptDraft.title_bn.trim()) {
      onToast('বিভাগের বাংলা নাম দিন', 'error');
      return;
    }
    const slug = `dept-${Date.now().toString().slice(-4)}`;
    const newDept: RateCardDepartment = {
      id: slug,
      title_bn: newDeptDraft.title_bn.trim(),
      title_hi: newDeptDraft.title_hi.trim() || newDeptDraft.title_bn.trim(),
      title_en: newDeptDraft.title_en.trim() || newDeptDraft.title_bn.trim(),
      subtitle_bn: newDeptDraft.subtitle_bn.trim() || 'কাস্টম বিভাগ',
      subtitle_hi: newDeptDraft.subtitle_bn.trim() || 'कस्टम विभाग',
      subtitle_en: newDeptDraft.subtitle_bn.trim() || 'Custom Service Department',
      icon: newDeptDraft.icon,
      is_catering: newDeptDraft.is_catering,
      is_active: true,
      sort_order: catalog.departments.length + 1,
    };
    await persist(
      { ...catalog, departments: [...catalog.departments, newDept] },
      'DEPARTMENT_ADDED',
      { action: 'admin_save_department', department: newDept }
    );
    setActiveDeptId(newDept.id);
    setNewDeptDraft({ title_bn: '', title_hi: '', title_en: '', subtitle_bn: '', icon: 'briefcase', is_catering: false });
    setDeptModalOpen(false);
    onToast('✓ নতুন বিভাগ যোগ হয়েছে!');
  };

  // ---- Bulk % Preview & Apply ----
  const bulkPreview = useMemo(() => {
    const pct = Number(bulkPercent) || 0;
    const sampleItems = catalog.items.filter(
      (i) =>
        bulkScope === 'all' ||
        (bulkScope === 'department' && i.department_id === activeDept?.id) ||
        (bulkScope === 'heading' && i.heading_id === (bulkHeadingId || deptHeadings[0]?.id))
    );
    const first = sampleItems[0];
    return {
      count: sampleItems.length,
      sampleBefore: first?.price || 0,
      sampleAfter: first ? roundPriceValue(first.price * (1 + pct / 100), bulkRoundTo) : 0,
      sampleName: first?.title_bn || '',
    };
  }, [catalog.items, bulkScope, activeDept, bulkHeadingId, deptHeadings, bulkPercent, bulkRoundTo]);

  const handleApplyBulk = async () => {
    const pct = Number(bulkPercent);
    if (!Number.isFinite(pct) || pct === 0) {
      onToast('সঠিক শতাংশ (%) মান দিন', 'error');
      return;
    }
    const targetId =
      bulkScope === 'department'
        ? activeDept?.id
        : bulkScope === 'heading'
        ? bulkHeadingId || deptHeadings[0]?.id
        : undefined;
    const { next, updatedCount } = applyBulkPercentPriceUpdate(catalog, {
      scope: bulkScope,
      targetId,
      percentDelta: pct,
      roundTo: bulkRoundTo,
    });
    await persist(next, 'BULK_PRICE_UPDATED', {
      action: 'admin_bulk_price_update',
      scope: bulkScope,
      targetId,
      percentDelta: pct,
    });
    setBulkOpen(false);
    onToast(`✓ ${updatedCount}টি আইটেমের মূল্য ${pct > 0 ? '+' : ''}${pct}% আপডেট হয়েছে!`);
  };

  // ---- Backup / Restore / Reset ----
  const handleFileImport = async (file: File | null, type: 'json' | 'csv') => {
    if (!file) return;
    const text = await file.text();
    if (type === 'json') {
      const res = importCatalogFromJSON(text);
      if (!res.ok || !res.catalog) {
        onToast(res.error || 'JSON ইম্পোর্ট ব্যর্থ', 'error');
        return;
      }
      await persist(res.catalog, 'CATALOG_RESTORED_JSON');
      onToast('✓ JSON ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!');
    } else {
      const res = importCatalogFromCSV(text, catalog);
      if (!res.ok || !res.catalog) {
        onToast(res.error || 'CSV ইম্পোর্ট ব্যর্থ', 'error');
        return;
      }
      await persist(res.catalog, 'CATALOG_IMPORTED_CSV');
      onToast(`✓ CSV থেকে ${res.count}টি আইটেম সফলভাবে ইম্পোর্ট হয়েছে!`);
    }
  };

  const handleResetDefault = () => {
    if (!window.confirm('সব কাস্টম পরিবর্তন মুছে ডিফল্ট কলকাতা ডেমো রেট কার্ড ফিরিয়ে আনবেন?')) return;
    const seeded = resetDynamicCatalogToDefault();
    onCatalogChange(seeded);
    onToast('ডিফল্ট রেট কার্ড রিস্টোর হয়েছে');
  };

  return (
    <div className="space-y-4">
      {/* Saved Status & Toolbar */}
      <div className="rounded-2xl bg-[#FFF5E8] border-2 border-[#C89B3C] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[18px] font-bold text-[#8B1E2D]">
              মেনু ও রেট কার্ড এডিটর (Live Editor)
            </h3>
            <p className="text-[12.5px] font-semibold text-[#176E3B]">
              ✓ শেষ সংরক্ষিত হয়েছে: {catalog.lastSavedIST}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setDeptModalOpen(true)}
              className="min-h-[38px] px-3 rounded-xl bg-white border border-[#8B1E2D] text-[#8B1E2D] text-[12.5px] font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              নতুন বিভাগ
            </button>
            <button
              type="button"
              onClick={() => {
                setBulkHeadingId(deptHeadings[0]?.id || '');
                setBulkOpen(true);
              }}
              className="min-h-[38px] px-3 rounded-xl bg-[#8B1E2D] text-white text-[12.5px] font-bold inline-flex items-center gap-1"
            >
              <Percent className="w-3.5 h-3.5" />
              একসাথে % দাম আপডেট
            </button>
          </div>
        </div>

        {/* Backup / CSV Toolbar */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-dotted border-[#DFCBB3]">
          <button
            type="button"
            onClick={() => exportCatalogToCSV(catalog)}
            className="min-h-[34px] px-2.5 rounded-lg bg-white border border-[#DFCBB3] text-[12px] font-bold inline-flex items-center gap-1"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#1F8E4D]" />
            CSV ডাউনলোড
          </button>
          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            className="min-h-[34px] px-2.5 rounded-lg bg-white border border-[#DFCBB3] text-[12px] font-bold inline-flex items-center gap-1"
          >
            <Upload className="w-3.5 h-3.5 text-[#1F8E4D]" />
            CSV আপলোড
          </button>
          <button
            type="button"
            onClick={() => exportCatalogToJSON(catalog)}
            className="min-h-[34px] px-2.5 rounded-lg bg-white border border-[#DFCBB3] text-[12px] font-bold inline-flex items-center gap-1"
          >
            <FileJson className="w-3.5 h-3.5 text-[#8B1E2D]" />
            JSON ব্যাকআপ
          </button>
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="min-h-[34px] px-2.5 rounded-lg bg-white border border-[#DFCBB3] text-[12px] font-bold inline-flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5 text-[#8B1E2D]" />
            JSON রিস্টোর
          </button>
          <button
            type="button"
            onClick={handleResetDefault}
            className="min-h-[34px] px-2.5 rounded-lg bg-[#FDF1F0] border border-[#F2C9C6] text-[#B3261E] text-[12px] font-bold inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            ডিফল্ট রিসেট
          </button>
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              handleFileImport(e.target.files?.[0] || null, 'csv');
              e.target.value = '';
            }}
          />
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              handleFileImport(e.target.files?.[0] || null, 'json');
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Department Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {sortedDepts.map((dept) => (
          <button
            key={dept.id}
            type="button"
            onClick={() => setActiveDeptId(dept.id)}
            className={`min-h-[42px] px-3.5 rounded-2xl border-2 text-[13.5px] font-bold whitespace-nowrap inline-flex items-center gap-1.5 shrink-0 ${
              dept.id === activeDept?.id
                ? 'bg-[#8B1E2D] border-[#8B1E2D] text-white'
                : 'bg-white border-[#E5C99E] text-[#0D254C]'
            }`}
          >
            <DepartmentIcon icon={dept.icon} className="w-4 h-4" />
            {dept.title_bn}
          </button>
        ))}
      </div>

      {/* Prominent Add Heading Button at top of every department */}
      <button
        type="button"
        onClick={openAddHeadingModal}
        className="w-full min-h-[48px] rounded-2xl border-2 border-dashed border-[#8B1E2D] bg-white hover:bg-[#FFF5E8] text-[#8B1E2D] font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-colors"
      >
        <Plus className="w-5 h-5" />
        + নতুন হেডিং যোগ করুন ({activeDept?.title_bn})
      </button>

      {/* Headings & Editable Rows */}
      <div className="space-y-4">
        {deptHeadings.map((h, hIdx) => {
          const rows = [...catalog.items]
            .filter((i) => i.heading_id === h.id)
            .sort((a, b) => a.sort_order - b.sort_order);

          return (
            <section
              key={h.id}
              className={`rounded-2xl bg-white border-2 overflow-hidden wedding-shadow ${
                h.is_active ? 'border-[#E5C99E]' : 'border-[#DFCBB3] opacity-70'
              }`}
            >
              {/* Heading Editor Header */}
              <div className="bg-[#FFF5E8] border-b border-[#E5C99E] px-3.5 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-[16px] sm:text-[17px] font-bold text-[#8B1E2D]">
                    {toLocalDigits(hIdx + 1, lang)}. {h.title_bn}
                  </h4>
                  <p className="text-[12px] text-[#6E5D57]">
                    {h.title_en} • {rows.length} টি আইটেম
                    {!h.is_active && ' • (লুকানো / OFF)'}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleReorderHeading(h.id, -1)}
                    className="w-8 h-8 rounded-lg bg-white border border-[#DFCBB3] flex items-center justify-center"
                    title="উপরে তুলুন"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReorderHeading(h.id, 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-[#DFCBB3] flex items-center justify-center"
                    title="নিচে নামান"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      persist(
                        {
                          ...catalog,
                          headings: catalog.headings.map((x) =>
                            x.id === h.id ? { ...x, is_active: !x.is_active } : x
                          ),
                        },
                        'HEADING_VISIBILITY_TOGGLED'
                      )
                    }
                    className={`min-h-[32px] px-2 rounded-lg text-[11.5px] font-bold border inline-flex items-center gap-1 ${
                      h.is_active
                        ? 'bg-[#EEF8F2] border-[#1F8E4D] text-[#176E3B]'
                        : 'bg-[#FDF1F0] border-[#B3261E] text-[#B3261E]'
                    }`}
                  >
                    {h.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {h.is_active ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeadingModal({ mode: 'edit', draft: { ...h } })}
                    className="min-h-[32px] px-2 rounded-lg bg-white border border-[#C89B3C] text-[#8B1E2D] text-[11.5px] font-bold inline-flex items-center gap-1"
                  >
                    <Pencil className="w-3 h-3" />
                    নাম
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteHeading(h)}
                    className="w-8 h-8 rounded-lg bg-[#FDF1F0] border border-[#F2C9C6] text-[#B3261E] flex items-center justify-center"
                    title="হেডিং মুছুন"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Rows inside heading */}
              <div className="divide-y divide-dotted divide-[#DFCBB3]">
                {rows.map((item) => {
                  const step =
                    item.unit === 'per_plate' || item.unit === 'per_piece' || item.unit === 'per_sqft'
                      ? 10
                      : 500;
                  return (
                    <div
                      key={item.id}
                      className={`p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                        item.is_active ? 'bg-white' : 'bg-[#F8F3EC] opacity-65'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {item.veg_type && <DietaryDot type={item.veg_type} size={13} />}
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#FBF1E4] text-[#8B1E2D]">
                            {item.code}
                          </span>
                          <p className="font-bold text-[14.5px] text-[#0D254C] truncate">
                            {item.title_bn}
                          </p>
                        </div>
                        <p className="text-[12px] text-[#6E5D57] mt-0.5 truncate">
                          {formatUnitLabel(item.unit, 'bn')}
                          {item.badge_bn ? ` • ${item.badge_bn}` : ''}
                          {item.desc_bn ? ` • ${item.desc_bn}` : ''}
                        </p>
                      </div>

                      {/* Inline Quick Price Nudge + Direct ₹ Input + Actions */}
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <div className="inline-flex items-center rounded-xl border border-[#C89B3C] bg-[#FFF9F2] overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              handleInlinePriceChange(item.id, Math.max(0, item.price - step))
                            }
                            className="px-2 h-9 text-[12px] font-bold text-[#8B1E2D] hover:bg-[#FBF1E4]"
                            title={`−₹${step}`}
                          >
                            −{step}
                          </button>
                          <span className="pl-1.5 text-[13px] font-bold text-[#6E5D57]">₹</span>
                          <input
                            type="number"
                            defaultValue={item.price}
                            key={`${item.id}-${item.price}`}
                            onBlur={(e) => {
                              const v = Number(e.target.value);
                              if (Number.isFinite(v) && v !== item.price) {
                                handleInlinePriceChange(item.id, v);
                              }
                            }}
                            className="w-20 h-9 px-1 bg-transparent font-bold text-[14.5px] text-[#8B1E2D] text-center focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleInlinePriceChange(item.id, item.price + step)}
                            className="px-2 h-9 text-[12px] font-bold text-[#176E3B] hover:bg-[#EEF8F2]"
                            title={`+₹${step}`}
                          >
                            +{step}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleReorderItem(h.id, item.id, -1)}
                          className="w-8 h-8 rounded-lg bg-[#FFF9F2] border border-[#DFCBB3] flex items-center justify-center"
                          title="উপরে"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReorderItem(h.id, item.id, 1)}
                          className="w-8 h-8 rounded-lg bg-[#FFF9F2] border border-[#DFCBB3] flex items-center justify-center"
                          title="নিচে"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleItemActive(item)}
                          className={`min-h-[32px] px-2 rounded-lg text-[11px] font-bold border ${
                            item.is_active
                              ? 'bg-[#EEF8F2] border-[#1F8E4D] text-[#176E3B]'
                              : 'bg-[#FDF1F0] border-[#B3261E] text-[#B3261E]'
                          }`}
                        >
                          {item.is_active ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setItemModal({
                              mode: 'edit',
                              headingId: h.id,
                              draft: { ...item },
                            })
                          }
                          className="min-h-[32px] px-2.5 rounded-lg bg-white border border-[#8B1E2D] text-[#8B1E2D] text-[12px] font-bold inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" />
                          এডিট
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item)}
                          className="w-8 h-8 rounded-lg bg-[#FDF1F0] border border-[#F2C9C6] text-[#B3261E] flex items-center justify-center"
                          title="মুছুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Prominent Add New Row Button INSIDE EVERY Heading */}
              <div className="p-3 bg-[#FFFBF3] border-t border-dotted border-[#DFCBB3]">
                <button
                  type="button"
                  onClick={() => openAddItemModal(h)}
                  className="w-full min-h-[46px] rounded-xl border-2 border-dashed border-[#C89B3C] hover:border-[#8B1E2D] bg-white hover:bg-[#FFF5E8] text-[#8B1E2D] font-bold text-[14px] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  + এই হেডিং-এ নতুন আইটেম/রো ও মূল্য যোগ করুন
                </button>
              </div>
            </section>
          );
        })}
      </div>

      {/* Add / Edit Item Modal */}
      {itemModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0D254C]/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setItemModal(null)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl border-2 border-[#C89B3C] p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[19px] font-bold text-[#8B1E2D]">
                {itemModal.mode === 'add' ? 'নতুন আইটেম ও মূল্য যোগ করুন' : 'আইটেম এডিট করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setItemModal(null)}
                className="w-9 h-9 rounded-full bg-[#FBF1E4] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[13.5px]">
              <label className="sm:col-span-2 space-y-1">
                <span className="font-bold">আইটেমের নাম (বাংলা) *</span>
                <input
                  value={itemModal.draft.title_bn}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, title_bn: e.target.value },
                    })
                  }
                  placeholder="যেমন: গন্ধরাজ ভেটকি ফ্রাই"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">নাম (হিন্দি — ঐচ্ছিক)</span>
                <input
                  value={itemModal.draft.title_hi}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, title_hi: e.target.value },
                    })
                  }
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Name (English — Optional)</span>
                <input
                  value={itemModal.draft.title_en}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, title_en: e.target.value },
                    })
                  }
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3]"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-semibold">ছোট বিবরণ / যা থাকছে</span>
                <input
                  value={itemModal.draft.desc_bn}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, desc_bn: e.target.value },
                    })
                  }
                  placeholder="সংক্ষিপ্ত বিবরণ..."
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#8B1E2D]">মূল্য (₹) *</span>
                <input
                  type="number"
                  min={0}
                  value={itemModal.draft.price}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, price: Number(e.target.value) || 0 },
                    })
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border-2 border-[#C89B3C] font-bold text-[16px]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">মূল্যের একক (Unit)</span>
                <select
                  value={itemModal.draft.unit}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, unit: e.target.value as PriceUnit },
                    })
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-semibold bg-white"
                >
                  {ALL_UNITS.map((u) => (
                    <option key={u} value={u}>
                      প্রতি {UNIT_LABELS[u].bn} ({UNIT_LABELS[u].en})
                    </option>
                  ))}
                </select>
              </label>

              {/* Move Row to Another Heading */}
              <label className="space-y-1">
                <span className="font-semibold">হেডিং</span>
                <select
                  value={itemModal.draft.heading_id}
                  onChange={(e) => {
                    const nextH = catalog.headings.find((x) => x.id === e.target.value);
                    setItemModal({
                      ...itemModal,
                      draft: {
                        ...itemModal.draft,
                        heading_id: e.target.value,
                        department_id: nextH?.department_id || itemModal.draft.department_id,
                      },
                    });
                  }}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3] bg-white"
                >
                  {catalog.headings
                    .filter((h) => h.department_id === itemModal.draft.department_id)
                    .map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.title_bn}
                      </option>
                    ))}
                </select>
              </label>

              {itemModal.draft.department_id === 'food' && (
                <label className="space-y-1">
                  <span className="font-semibold">খাবারের ধরন</span>
                  <select
                    value={itemModal.draft.veg_type || 'veg'}
                    onChange={(e) =>
                      setItemModal({
                        ...itemModal,
                        draft: {
                          ...itemModal.draft,
                          veg_type: e.target.value as 'veg' | 'nonveg',
                        },
                      })
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3] bg-white font-semibold"
                  >
                    <option value="veg">🟢 নিরামিষ (Veg)</option>
                    <option value="nonveg">🔴 আমিষ (Non-Veg)</option>
                  </select>
                </label>
              )}

              <label className="space-y-1">
                <span className="font-semibold">ট্যাগ / ব্যাজ (ঐচ্ছিক)</span>
                <input
                  value={itemModal.draft.badge_bn || ''}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, badge_bn: e.target.value },
                    })
                  }
                  placeholder="হোম সার্ভিস আছে / নতুন / জনপ্রিয়"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">অবস্থা</span>
                <select
                  value={itemModal.draft.is_active ? 'ON' : 'OFF'}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, is_active: e.target.value === 'ON' },
                    })
                  }
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3] bg-white font-semibold"
                >
                  <option value="ON">চালু (ON)</option>
                  <option value="OFF">বন্ধ / লুকানো (OFF)</option>
                </select>
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-semibold">ছবির লিংক (Google Drive URL — ঐচ্ছিক)</span>
                <input
                  value={itemModal.draft.image_url || ''}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, image_url: e.target.value },
                    })
                  }
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#DFCBB3]"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-semibold">ভিডিও লিংক (YouTube URL — ঐচ্ছিক)</span>
                <input
                  value={itemModal.draft.video_url || ''}
                  onChange={(e) =>
                    setItemModal({
                      ...itemModal,
                      draft: { ...itemModal.draft, video_url: e.target.value },
                    })
                  }
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#DFCBB3]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setItemModal(null)}
                className="min-h-[48px] rounded-xl bg-[#F3EFEA] font-bold"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleSaveItemModal}
                className="min-h-[48px] rounded-xl bg-[#8B1E2D] text-white font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                সংরক্ষণ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Heading Modal */}
      {headingModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0D254C]/60 flex items-center justify-center p-4"
          onClick={() => setHeadingModal(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border-2 border-[#C89B3C] p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[19px] font-bold text-[#8B1E2D]">
              {headingModal.mode === 'add' ? 'নতুন হেডিং যোগ করুন' : 'হেডিং এডিট করুন'}
            </h3>
            <label className="block space-y-1 text-[13.5px]">
              <span className="font-bold">হেডিং-এর নাম (বাংলা) *</span>
              <input
                value={headingModal.draft.title_bn}
                onChange={(e) =>
                  setHeadingModal({
                    ...headingModal,
                    draft: { ...headingModal.draft, title_bn: e.target.value },
                  })
                }
                placeholder="যেমন: ককটেল ও মকটেল বার"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]"
              />
            </label>
            <label className="block space-y-1 text-[13.5px]">
              <span className="font-semibold">नाम (हिंदी — ঐচ্ছিক)</span>
              <input
                value={headingModal.draft.title_hi}
                onChange={(e) =>
                  setHeadingModal({
                    ...headingModal,
                    draft: { ...headingModal.draft, title_hi: e.target.value },
                  })
                }
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3]"
              />
            </label>
            <label className="block space-y-1 text-[13.5px]">
              <span className="font-semibold">Title (English — Optional)</span>
              <input
                value={headingModal.draft.title_en}
                onChange={(e) =>
                  setHeadingModal({
                    ...headingModal,
                    draft: { ...headingModal.draft, title_en: e.target.value },
                  })
                }
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3]"
              />
            </label>
            {headingModal.draft.department_id === 'food' && (
              <label className="block space-y-1 text-[13.5px]">
                <span className="font-semibold">নিরামিষ / আমিষ নিয়ম</span>
                <select
                  value={headingModal.draft.veg_rule || 'both'}
                  onChange={(e) =>
                    setHeadingModal({
                      ...headingModal,
                      draft: {
                        ...headingModal.draft,
                        veg_rule: e.target.value as 'both' | 'veg_only' | 'nonveg_only',
                      },
                    })
                  }
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3] bg-white"
                >
                  <option value="both">উভয়ই দেখাবে</option>
                  <option value="veg_only">শুধু নিরামিষ</option>
                  <option value="nonveg_only">শুধু আমিষ (Veg মোডে লুকাবে)</option>
                </select>
              </label>
            )}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setHeadingModal(null)}
                className="min-h-[46px] rounded-xl bg-[#F3EFEA] font-bold"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleSaveHeadingModal}
                className="min-h-[46px] rounded-xl bg-[#8B1E2D] text-white font-bold"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Department Modal */}
      {deptModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0D254C]/60 flex items-center justify-center p-4"
          onClick={() => setDeptModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border-2 border-[#C89B3C] p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[19px] font-bold text-[#8B1E2D]">নতুন বিভাগ যোগ করুন</h3>
            <input
              value={newDeptDraft.title_bn}
              onChange={(e) => setNewDeptDraft({ ...newDeptDraft, title_bn: e.target.value })}
              placeholder="বিভাগের নাম (বাংলা) — যেমন: অন্নপ্রাশন স্পেশাল"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]"
            />
            <input
              value={newDeptDraft.title_en}
              onChange={(e) => setNewDeptDraft({ ...newDeptDraft, title_en: e.target.value })}
              placeholder="Department Name (English)"
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3]"
            />
            <input
              value={newDeptDraft.subtitle_bn}
              onChange={(e) => setNewDeptDraft({ ...newDeptDraft, subtitle_bn: e.target.value })}
              placeholder="সংক্ষিপ্ত সাবটাইটেল..."
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3]"
            />
            <div className="flex flex-wrap gap-1.5">
              {DEPT_ICON_OPTIONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setNewDeptDraft({ ...newDeptDraft, icon: ic })}
                  className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center ${
                    newDeptDraft.icon === ic
                      ? 'bg-[#8B1E2D] border-[#8B1E2D] text-white'
                      : 'bg-[#FFF9F2] border-[#DFCBB3] text-[#8B1E2D]'
                  }`}
                >
                  <DepartmentIcon icon={ic} className="w-5 h-5" />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="min-h-[46px] rounded-xl bg-[#F3EFEA] font-bold"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleAddDepartment}
                className="min-h-[46px] rounded-xl bg-[#8B1E2D] text-white font-bold"
              >
                যোগ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk % Price Updater Modal */}
      {bulkOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0D254C]/60 flex items-center justify-center p-4"
          onClick={() => setBulkOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border-2 border-[#C89B3C] p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[19px] font-bold text-[#8B1E2D]">
              একসাথে শতাংশ (%) মূল্য আপডেট
            </h3>
            <div className="grid grid-cols-3 gap-1.5 text-[12.5px] font-bold">
              {(
                [
                  ['heading', 'এই হেডিং'],
                  ['department', 'এই বিভাগ'],
                  ['all', 'সব ক্যাটালগ'],
                ] as ['heading' | 'department' | 'all', string][]
              ).map(([sc, lbl]) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setBulkScope(sc)}
                  className={`min-h-[40px] rounded-xl border-2 ${
                    bulkScope === sc
                      ? 'bg-[#8B1E2D] border-[#8B1E2D] text-white'
                      : 'bg-[#FFF9F2] border-[#DFCBB3] text-[#0D254C]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {bulkScope === 'heading' && (
              <select
                value={bulkHeadingId}
                onChange={(e) => setBulkHeadingId(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFCBB3] bg-white"
              >
                {deptHeadings.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.title_bn}
                  </option>
                ))}
              </select>
            )}

            <div className="grid grid-cols-2 gap-2.5 text-[13.5px]">
              <label className="space-y-1">
                <span className="font-bold">পরিবর্তন (%)</span>
                <input
                  type="number"
                  value={bulkPercent}
                  onChange={(e) => setBulkPercent(e.target.value)}
                  placeholder="যেমন: 10 বা -5"
                  className="w-full min-h-[44px] px-3 rounded-xl border-2 border-[#C89B3C] font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">রাউন্ডিং</span>
                <select
                  value={bulkRoundTo}
                  onChange={(e) => setBulkRoundTo(Number(e.target.value) as 0 | 5 | 10)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] bg-white font-semibold"
                >
                  <option value={0}>সঠিক মান</option>
                  <option value={5}>নিকটতম ₹৫</option>
                  <option value={10}>নিকটতম ₹১০</option>
                </select>
              </label>
            </div>

            <div className="rounded-xl bg-[#FBF1E4] border border-[#E5C99E] p-3 text-[13px] space-y-1">
              <p className="font-bold text-[#8B1E2D]">
                প্রিভিউ: {toLocalDigits(bulkPreview.count, lang)}টি আইটেম পরিবর্তিত হবে
              </p>
              {bulkPreview.sampleName && (
                <p className="text-[#0D254C]">
                  উদাহরণ: {bulkPreview.sampleName} —{' '}
                  <strong>{formatINR(bulkPreview.sampleBefore, lang)}</strong> →{' '}
                  <strong className="text-[#176E3B]">
                    {formatINR(bulkPreview.sampleAfter, lang)}
                  </strong>
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="min-h-[46px] rounded-xl bg-[#F3EFEA] font-bold"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleApplyBulk}
                className="min-h-[46px] rounded-xl bg-[#1F8E4D] text-white font-bold"
              >
                আপডেট প্রয়োগ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
