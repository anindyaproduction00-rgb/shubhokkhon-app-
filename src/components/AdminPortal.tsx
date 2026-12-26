import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Download,
  LogOut,
  PlayCircle,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { ESCALATION_LABELS, pickText } from '../i18n/translations';
import {
  adminApproveDiscount,
  adminFetchAllRecords,
  adminLoadAllRecords,
  adminReassignJob,
  adminResolveDispute,
  adminSaveCatalog,
  adminSaveStaff,
  adminUpdateEscalation,
  adminUpdateSettings,
} from '../services/api';
import type {
  AppSettings,
  CatalogByCategory,
  DisputeResolutionType,
  DynamicCatalogState,
  Language,
  LegalEscalationStage,
  MenuItem,
  StaffRole,
  StaffSession,
} from '../types';
import { formatINR, getSLACountdown } from '../utils/dateIST';
import { getBookingBreakdown } from '../utils/payments';
import {
  PWA_ICON_PRESETS,
  downloadAllPwaIcons,
  downloadRoyalSealPng,
} from '../utils/pwaIconExporter';
import { DynamicCatalogEditor } from './DynamicCatalogEditor';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

type AdminTab =
  | 'editor'
  | 'settings'
  | 'staff'
  | 'disputes'
  | 'ledger'
  | 'legal'
  | 'audit';

interface AdminPortalProps {
  lang: Language;
  session: StaffSession;
  settings: AppSettings;
  catalog: CatalogByCategory;
  dynamicCatalog: DynamicCatalogState;
  menuItems: MenuItem[];
  onSettingsChanged: (next: AppSettings) => void;
  onDynamicCatalogChanged: (next: DynamicCatalogState) => void;
  onMenuChanged: (next: MenuItem[]) => void;
  onLogout: () => void;
  onReplaySplash?: () => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

const ESCALATION_STAGES: LegalEscalationStage[] = [
  'NONE',
  'APP_SMS_REMINDER',
  'LAWYERS_NOTICE',
  'MEDIATION_LOK_ADALAT',
  'KOLKATA_CIVIL_SUIT',
];

export function AdminPortal({
  lang,
  session,
  settings,
  catalog,
  dynamicCatalog,
  menuItems,
  onSettingsChanged,
  onDynamicCatalogChanged,
  onMenuChanged,
  onLogout,
  onReplaySplash,
  onToast,
}: AdminPortalProps) {
  const [tab, setTab] = useState<AdminTab>('editor');
  const [records, setRecords] = useState(() => adminLoadAllRecords());
  const [draftSettings, setDraftSettings] = useState<AppSettings>({ ...settings });
  const [decisionMap, setDecisionMap] = useState<
    Record<string, { resolution: DisputeResolutionType; refund: string; note: string }>
  >({});

  // Add staff form
  const [newStaffId, setNewStaffId] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPhone, setNewStaffPhone] = useState('');
  const [newStaffZone, setNewStaffZone] = useState('কলকাতা');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('vendor');
  const [newStaffPin, setNewStaffPin] = useState('');
  const [exportingIcons, setExportingIcons] = useState(false);

  const handleExportAllIcons = async () => {
    setExportingIcons(true);
    try {
      await downloadAllPwaIcons(draftSettings.Logo_URL);
      onToast('সব PWA PNG আইকন ডাউনলোড শুরু হয়েছে!');
    } catch {
      onToast('PNG আইকন তৈরি করা যায়নি', 'error');
    } finally {
      setExportingIcons(false);
    }
  };

  const handleExportSingleIcon = async (preset: (typeof PWA_ICON_PRESETS)[number]) => {
    try {
      await downloadRoyalSealPng(preset.filename, {
        size: preset.size,
        maskable: preset.maskable,
        fullBg: preset.fullBg,
        logoUrl: draftSettings.Logo_URL,
      });
      onToast(`${preset.filename} ডাউনলোড হয়েছে`);
    } catch {
      onToast(`${preset.filename} তৈরি করা যায়নি`, 'error');
    }
  };

  const refresh = async () => {
    const bundle = await adminFetchAllRecords(session.pin);
    setRecords(bundle);
  };

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.pin]);

  const ledgerKPIs = useMemo(() => {
    const pencilCollected = records.payments
      .filter((p) => p.stage === 'PENCIL' && p.status === 'SUCCESS')
      .reduce((s, p) => s + p.amount, 0);
    const visit90 = records.payments
      .filter((p) => p.stage === 'VISIT_90' && p.status === 'SUCCESS')
      .reduce((s, p) => s + p.amount, 0);
    const finalPaid = records.payments
      .filter((p) => p.stage === 'FINAL_BALANCE' && p.status === 'SUCCESS')
      .reduce((s, p) => s + p.amount, 0);
    const refunds = records.payments
      .filter((p) => p.stage === 'REFUND')
      .reduce((s, p) => s + p.amount, 0);
    const heldDisputes = records.disputes
      .filter((d) => d.resolution === 'PENDING')
      .reduce((s, d) => s + d.held_amount, 0);
    const vendorPayoutsDue = records.vendorJobs
      .filter((j) => j.payout_status === 'PENDING' || j.payout_status === 'APPROVED')
      .reduce((s, j) => s + j.payout_amount, 0);
    const unpaidDues = records.bookings.reduce((s, b) => {
      const bd = getBookingBreakdown(b);
      return (
        s +
        Math.max(
          0,
          bd.finalTotal - b.pencil_fee - b.paid_90_amount - b.paid_final_amount - b.refunded_amount
        )
      );
    }, 0);

    return { pencilCollected, visit90, finalPaid, refunds, heldDisputes, vendorPayoutsDue, unpaidDues };
  }, [records]);

  const handleSaveSettings = async () => {
    await adminUpdateSettings(draftSettings, session.pin);
    onSettingsChanged(draftSettings);
    refresh();
    onToast('Settings updated & logged!');
  };

  const handleUpdateDishRate = async (dishId: string, rate: number) => {
    const next = menuItems.map((m) =>
      m.id === dishId ? { ...m, rate_per_plate: Math.max(10, rate) } : m
    );
    await adminSaveCatalog(catalog, next);
    onMenuChanged(next);
    refresh();
  };

  const handleAddStaff = async () => {
    if (!newStaffId.trim() || !newStaffName.trim() || newStaffPin.length < 4) {
      onToast('Enter ID, Name, and 4+ digit PIN', 'error');
      return;
    }
    const cleanPhone = newStaffPhone.replace(/\D/g, '').slice(-10);
    if (cleanPhone && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      onToast('Enter valid 10-digit mobile number', 'error');
      return;
    }
    const next = [
      ...records.staff,
      {
        id: newStaffId.trim().toUpperCase(),
        name: newStaffName.trim(),
        role: newStaffRole,
        zone: newStaffZone.trim() || 'কলকাতা',
        phone: cleanPhone,
        pin: newStaffPin.trim(),
        active: true,
      },
    ];
    const saved = await adminSaveStaff(next, session.pin);
    if (!saved.ok) {
      onToast(saved.error || 'Could not save staff to server', 'error');
      return;
    }
    setNewStaffId('');
    setNewStaffName('');
    setNewStaffPhone('');
    setNewStaffPin('');
    await refresh();
    onToast('Staff / Vendor added!');
  };

  const handleResolve = async (disputeId: string) => {
    const entry = decisionMap[disputeId] || {
      resolution: 'PARTIAL_REFUND',
      refund: '5000',
      note: '',
    };
    if (!entry.note.trim()) {
      onToast('Written decision is required', 'error');
      return;
    }
    await adminResolveDispute({
      disputeId,
      resolution: entry.resolution,
      refundAmount: Number(entry.refund) || 0,
      writtenDecision: entry.note.trim(),
      adminName: session.name,
      pin: session.pin,
    });
    await refresh();
    onToast('Written dispute decision saved!');
  };

  return (
    <div className="space-y-4 pb-16">
      <div className="rounded-2xl bg-[#8B1E2D] text-[#FFF9F2] p-4 flex items-center justify-between gap-3 wedding-shadow">
        <div className="flex items-center gap-3 min-w-0">
          <ShubhokkhonLogo
            size={38}
            variant="print"
            logoUrl={settings.Logo_URL}
            lang={lang}
            alt="Shubhokkhon"
          />
          <div className="min-w-0">
            <h2 className="text-[20px] font-bold leading-snug">Admin Control Panel</h2>
            <p className="text-[13.5px] text-[#F5D996] truncate">
              {session.name} • Full Operations, Disputes & Ledger
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="min-h-[42px] px-3.5 rounded-xl bg-white text-[#8B1E2D] font-bold text-[14px] inline-flex items-center gap-1"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
        {(
          [
            ['editor', 'মেনু ও রেট কার্ড এডিটর'],
            ['disputes', 'Disputes (7d)'],
            ['ledger', 'Accounting'],
            ['legal', 'Legal Escalation'],
            ['staff', 'Staff & Vendors'],
            ['settings', 'Settings & Logo'],
            ['audit', 'Audit Log'],
          ] as [AdminTab, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`min-h-[44px] px-4 rounded-full text-[14px] font-bold whitespace-nowrap border ${
              tab === k
                ? 'bg-[#8B1E2D] text-white border-[#8B1E2D]'
                : 'bg-white text-[#2B211E] border-[#DFCBB3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 0. DYNAMIC RATE-CARD & MENU EDITOR */}
      {tab === 'editor' && (
        <DynamicCatalogEditor
          lang={lang}
          catalog={dynamicCatalog}
          onCatalogChange={onDynamicCatalogChanged}
          onToast={onToast}
        />
      )}

      {/* 1. DISPUTE RESOLUTION DESK */}
      {tab === 'disputes' && (
        <div className="space-y-4">
          {records.disputes.map((d) => {
            const sla = getSLACountdown(d.dispute_deadline_iso, lang);
            const cur = decisionMap[d.dispute_id] || {
              resolution: 'PARTIAL_REFUND' as DisputeResolutionType,
              refund: '5000',
              note: '',
            };
            return (
              <article
                key={d.dispute_id}
                className="rounded-2xl bg-white border-2 border-[#C89B3C] p-4 space-y-3 wedding-shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[12.5px] font-bold bg-[#FDF1F0] text-[#B3261E] px-2 py-0.5 rounded">
                      {d.dispute_id} • {d.booking_id}
                    </span>
                    <h3 className="mt-1 text-[17px] font-bold">
                      {pickText(lang, d.item_title_bn, d.item_title_hi, d.item_title_en)}
                    </h3>
                    <p className="text-[13.5px] text-[#6E5D57]">
                      Customer: {d.customer_name} ({d.customer_phone}) • Held: {formatINR(d.held_amount, lang)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF5DE] border border-[#C89B3C] text-[12.5px] font-bold text-[#8A5A12]">
                    <Clock className="w-3.5 h-3.5" />
                    7d SLA: {sla.label}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#FFF9F2] border border-[#EBDCC8] p-3 space-y-1.5">
                    <p className="text-[12.5px] font-bold text-[#176E3B]">
                      Vendor Timestamped Proof ({d.vendor_id})
                    </p>
                    {d.vendor_proof_url && (
                      <img src={d.vendor_proof_url} alt="Vendor proof" className="w-full h-36 object-cover rounded-lg" />
                    )}
                    <p className="text-[12px] text-[#6E5D57]">{d.vendor_proof_at_ist}</p>
                  </div>
                  <div className="rounded-xl bg-[#FDF1F0] border border-[#F2C9C6] p-3 space-y-1.5">
                    <p className="text-[12.5px] font-bold text-[#B3261E]">
                      Customer Complaint Proof
                    </p>
                    {d.customer_proof_url && (
                      <img src={d.customer_proof_url} alt="Customer proof" className="w-full h-36 object-cover rounded-lg" />
                    )}
                    <p className="text-[13px] font-medium text-[#2B211E]">{d.customer_reason}</p>
                  </div>
                </div>

                {d.resolution !== 'PENDING' ? (
                  <div className="rounded-xl bg-[#EEF8F2] border border-[#1F8E4D] p-3 text-[14px]">
                    <strong>Resolved: {d.resolution}</strong> (Refund: {formatINR(d.refund_amount, lang)})
                    <p className="mt-0.5">{d.written_decision}</p>
                  </div>
                ) : (
                  <div className="space-y-2 pt-2 border-t border-[#F4E9DA]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={cur.resolution}
                        onChange={(e) =>
                          setDecisionMap((m) => ({
                            ...m,
                            [d.dispute_id]: { ...cur, resolution: e.target.value as DisputeResolutionType },
                          }))
                        }
                        className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-semibold"
                      >
                        <option value="RELEASE_FULL">RELEASE_FULL (No refund)</option>
                        <option value="PARTIAL_REFUND">PARTIAL_REFUND</option>
                        <option value="FULL_ITEM_REFUND">FULL_ITEM_REFUND</option>
                      </select>
                      <input
                        type="number"
                        value={cur.refund}
                        onChange={(e) =>
                          setDecisionMap((m) => ({
                            ...m,
                            [d.dispute_id]: { ...cur, refund: e.target.value },
                          }))
                        }
                        placeholder="Refund ₹"
                        className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-bold"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={cur.note}
                      onChange={(e) =>
                        setDecisionMap((m) => ({
                          ...m,
                          [d.dispute_id]: { ...cur, note: e.target.value },
                        }))
                      }
                      placeholder="Enter formal written decision (visible to customer)..."
                      className="w-full p-2.5 rounded-xl border border-[#DFCBB3] text-[14px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleResolve(d.dispute_id)}
                      className="min-h-[46px] px-5 rounded-xl bg-[#8B1E2D] text-white font-bold"
                    >
                      Issue Written Decision & Update Ledger
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* 2. ACCOUNTING & LEDGER */}
      {tab === 'ledger' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ['Pencil Advances', ledgerKPIs.pencilCollected, '#8B1E2D'],
              ['90% PA Receipts', ledgerKPIs.visit90, '#1F8E4D'],
              ['Final Balances', ledgerKPIs.finalPaid, '#1F8E4D'],
              ['Held Disputes', ledgerKPIs.heldDisputes, '#B3261E'],
              ['Refunds Issued', ledgerKPIs.refunds, '#B3261E'],
              ['Vendor Payouts Due', ledgerKPIs.vendorPayoutsDue, '#8A5A12'],
              ['Total Unpaid Dues', ledgerKPIs.unpaidDues, '#2B211E'],
            ].map(([label, amt, color]) => (
              <div key={String(label)} className="rounded-2xl bg-white border border-[#EBDCC8] p-3.5 wedding-shadow">
                <p className="text-[12.5px] text-[#6E5D57] font-semibold">{label}</p>
                <p className="mt-1 text-[20px] font-bold" style={{ color: String(color) }}>
                  {formatINR(Number(amt), lang)}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-[#EBDCC8] overflow-hidden wedding-shadow">
            <div className="px-4 py-3 bg-[#FFF5E8] border-b border-[#EBDCC8] font-bold text-[#8B1E2D]">
              Payment Transactions ({records.payments.length})
            </div>
            <div className="divide-y divide-[#F4E9DA] text-[13.5px]">
              {records.payments.map((p) => (
                <div key={p.id} className="p-3 flex justify-between gap-2">
                  <div>
                    <p className="font-bold">
                      {p.booking_id} • {p.stage} ({p.mode})
                    </p>
                    <p className="text-[#6E5D57]">
                      Ref: {p.reference} • {p.created_at_ist}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#8B1E2D]">{formatINR(p.amount, lang)}</p>
                    <p className="text-[11.5px] font-semibold text-[#176E3B]">{p.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. LEGAL ESCALATION TRACKER */}
      {tab === 'legal' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FFF5DE] border-2 border-[#C89B3C] p-4 flex items-start gap-2.5 text-[13.5px]">
            <Scale className="w-5 h-5 text-[#8B1E2D] shrink-0 mt-0.5" />
            <p className="text-[#2B211E] leading-relaxed">
              <strong>Internal Legal Guardrail:</strong> Cost-benefit check for small amounts •
              Honest complaints are <strong>not defamation</strong> • Knowingly false defamation
              reference: <strong>BNS Section 356</strong> (only after qualified lawyer&apos;s written
              opinion) • Cannot waive Consumer Commission rights.
            </p>
          </div>

          <div className="space-y-3">
            {records.bookings.map((b) => (
              <div key={b.booking_id} className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-2.5">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="font-bold text-[15.5px]">
                      {b.booking_id} — {b.customer_name}
                    </p>
                    <p className="text-[13px] text-[#6E5D57]">{b.phone} • {b.status}</p>
                  </div>
                  <span className="text-[12px] font-bold px-2.5 py-1 rounded-full bg-[#FBF1E4] text-[#8B1E2D]">
                    {ESCALATION_LABELS[b.legal_escalation][lang]}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={b.legal_escalation}
                    onChange={async (e) => {
                      await adminUpdateEscalation(
                        b.booking_id,
                        e.target.value as LegalEscalationStage,
                        b.legal_note,
                        session.pin
                      );
                      await refresh();
                      onToast('Legal stage updated');
                    }}
                    className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-semibold"
                  >
                    {ESCALATION_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {ESCALATION_LABELS[st].en}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    defaultValue={b.legal_note}
                    onBlur={async (e) => {
                      await adminUpdateEscalation(b.booking_id, b.legal_escalation, e.target.value, session.pin);
                      await refresh();
                    }}
                    placeholder="Internal lawyer/recovery note..."
                    className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] text-[14px]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. STAFF & VENDORS */}
      {tab === 'staff' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-3">
            <h3 className="font-bold text-[#8B1E2D]">Add Executive / Vendor</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input value={newStaffId} onChange={(e) => setNewStaffId(e.target.value)} placeholder="ID (e.g. EX03 / VN04)" className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              <input value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} placeholder="Full Name" className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              <select value={newStaffRole} onChange={(e) => setNewStaffRole(e.target.value as StaffRole)} className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]">
                <option value="vendor">Vendor</option>
                <option value="exec">Executive</option>
              </select>
              <input type="tel" inputMode="numeric" maxLength={10} value={newStaffPhone} onChange={(e) => setNewStaffPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit Phone" className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              <input value={newStaffZone} onChange={(e) => setNewStaffZone(e.target.value)} placeholder="Zone (e.g. দক্ষিণ কলকাতা)" className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              <input value={newStaffPin} onChange={(e) => setNewStaffPin(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="4+ digit PIN" className="min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
            </div>
            <button type="button" onClick={handleAddStaff} className="min-h-[44px] px-5 rounded-xl bg-[#8B1E2D] text-white font-bold">
              Add Staff
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-2">
            <h3 className="font-bold text-[#8B1E2D]">Active Team ({records.staff.length})</h3>
            {records.staff.map((s) => (
              <div key={s.id} className="p-2.5 rounded-xl bg-[#FFF9F2] border border-[#EBDCC8] flex justify-between gap-2 text-[14px]">
                <span className="font-bold truncate">
                  {s.id} — {s.name}
                  {s.phone ? ` (${s.phone})` : ''}
                </span>
                <span className="uppercase text-[12px] font-bold text-[#8B1E2D] shrink-0">{s.role}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-2">
            <h3 className="font-bold text-[#8B1E2D]">Reassign Dispatched Vendor Jobs</h3>
            {records.vendorJobs.map((j) => (
              <div key={j.job_id} className="p-3 rounded-xl bg-[#FFF9F2] border border-[#EBDCC8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13.5px]">
                <div>
                  <p className="font-bold">{j.job_id} ({j.booking_id}) — {j.item_code}</p>
                  <p className="text-[#6E5D57]">Current: {j.vendor_name} • {j.status}</p>
                </div>
                <select
                  value={j.vendor_id}
                  onChange={async (e) => {
                    await adminReassignJob(j.job_id, e.target.value, session.pin);
                    await refresh();
                    onToast('Job reassigned!');
                  }}
                  className="min-h-[40px] px-2.5 rounded-lg border border-[#DFCBB3] bg-white font-semibold"
                >
                  {records.staff
                    .filter((s) => s.role === 'vendor')
                    .map((v) => (
                      <option key={v.id} value={v.id}>{v.id} - {v.name}</option>
                    ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. PRICING, SETTINGS & DISCOUNT OVERRIDES */}
      {tab === 'settings' && (
        <div className="space-y-4">
          {records.bookings.some((b) => b.discount_approval_needed) && (
            <div className="rounded-2xl bg-[#FDF1F0] border border-[#B3261E] p-4 space-y-2">
              <h3 className="font-bold text-[#B3261E] inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Pending Discount Override Requests
              </h3>
              {records.bookings
                .filter((b) => b.discount_approval_needed)
                .map((b) => (
                  <div key={b.booking_id} className="flex items-center justify-between bg-white p-2.5 rounded-xl">
                    <span>{b.booking_id} — Discount {formatINR(b.discount_amount, lang)}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApproveDiscount(b.booking_id, session.pin);
                        await refresh();
                        onToast('Discount override approved!');
                      }}
                      className="min-h-[38px] px-3 rounded-lg bg-[#1F8E4D] text-white text-[13px] font-bold"
                    >
                      Approve
                    </button>
                  </div>
                ))}
            </div>
          )}

          <div className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-3">
            <h3 className="font-bold text-[#8B1E2D]">Global Rules & Payment Mode</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[14px]">
              <label className="space-y-1">
                <span className="font-semibold">Pencil Fee (₹)</span>
                <input type="number" value={draftSettings.Pencil_Fee} onChange={(e) => setDraftSettings({ ...draftSettings, Pencil_Fee: Number(e.target.value) || 0 })} className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-bold" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Min Advance Days</span>
                <input type="number" value={draftSettings.Min_Advance_Days} onChange={(e) => setDraftSettings({ ...draftSettings, Min_Advance_Days: Number(e.target.value) || 10 })} className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-bold" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Max Discount %</span>
                <input type="number" value={draftSettings.Max_Discount_Percent} onChange={(e) => setDraftSettings({ ...draftSettings, Max_Discount_Percent: Number(e.target.value) || 0 })} className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-bold" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Payment Mode</span>
                <select value={draftSettings.Payment_Mode} onChange={(e) => setDraftSettings({ ...draftSettings, Payment_Mode: e.target.value as 'PA_GATEWAY' | 'UPI_QR' })} className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3] font-bold">
                  <option value="PA_GATEWAY">PA_GATEWAY (RBI PA)</option>
                  <option value="UPI_QR">UPI_QR (Pilot QR)</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold">Active Kolkata Zones (comma-separated)</span>
                <input type="text" value={draftSettings.Active_Zones} onChange={(e) => setDraftSettings({ ...draftSettings, Active_Zones: e.target.value })} className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">WhatsApp Number</span>
                <input type="text" value={draftSettings.WhatsApp_Number} onChange={(e) => setDraftSettings({ ...draftSettings, WhatsApp_Number: e.target.value })} className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">UPI ID (Pilot QR Mode)</span>
                <input type="text" value={draftSettings.UPI_ID} onChange={(e) => setDraftSettings({ ...draftSettings, UPI_ID: e.target.value })} className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Razorpay Key ID (PA)</span>
                <input type="text" value={draftSettings.Razorpay_Key_ID} onChange={(e) => setDraftSettings({ ...draftSettings, Razorpay_Key_ID: e.target.value })} placeholder="rzp_live_..." className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              </label>
              <label className="space-y-1 sm:col-span-3">
                <span className="font-semibold">Custom Logo_URL Override (Optional PNG/SVG/Drive link — leave blank for Royal &apos;শু&apos; Seal)</span>
                <input type="text" value={draftSettings.Logo_URL || ''} onChange={(e) => setDraftSettings({ ...draftSettings, Logo_URL: e.target.value })} placeholder="খালি রাখলে রাজকীয় 'শু' সিল দেখানো হবে" className="w-full min-h-[44px] px-3 rounded-xl border border-[#DFCBB3]" />
              </label>
            </div>
            <button type="button" onClick={handleSaveSettings} className="min-h-[46px] px-5 rounded-xl bg-[#8B1E2D] text-white font-bold">
              Save Global Settings
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-[#C89B3C] p-4 space-y-3 wedding-shadow">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-[#8B1E2D] text-[17px]">
                  PWA আইকন ডাউনলোড (Royal &apos;শু&apos; PNG Exporter)
                </h3>
                <p className="text-[13px] text-[#6E5D57] leading-relaxed">
                  Noto Serif Bengali ফন্ট লোড করে HTML5 Canvas থেকে ক্রিস্প PNG আইকন তৈরি করে।
                  ডাউনলোড করে <code className="px-1 rounded bg-[#FBF1E4]">public/</code> ফোল্ডারে রেখে GitHub/Vercel/PWABuilder-এ পুশ করুন।
                </p>
              </div>
              {onReplaySplash && (
                <button
                  type="button"
                  onClick={onReplaySplash}
                  className="min-h-[38px] px-3 rounded-xl border border-[#C89B3C] bg-[#FBF1E4] text-[#8B1E2D] text-[12.5px] font-bold inline-flex items-center gap-1.5 shrink-0"
                >
                  <PlayCircle className="w-4 h-4" />
                  স্প্ল্যাশ অ্যানিমেশন দেখুন (5.4s)
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PWA_ICON_PRESETS.map((preset) => (
                <button
                  key={preset.filename}
                  type="button"
                  onClick={() => handleExportSingleIcon(preset)}
                  className="rounded-xl border border-[#EBDCC8] bg-[#FFF9F2] hover:border-[#C89B3C] p-3 flex flex-col items-center text-center gap-2 transition"
                >
                  <div
                    className={`w-16 h-16 flex items-center justify-center overflow-hidden ${
                      preset.maskable ? 'rounded-xl bg-[#8B1E2D]' : 'rounded-full bg-transparent'
                    }`}
                  >
                    <ShubhokkhonLogo
                      size={preset.maskable ? 50 : 60}
                      variant="badge"
                      logoUrl={draftSettings.Logo_URL}
                      lang={lang}
                      alt={preset.filename}
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[12.5px] font-bold text-[#2B211E]">{preset.filename}</p>
                    <p className="text-[11px] text-[#6E5D57]">{preset.purpose}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#8B1E2D]">
                    <Download className="w-3.5 h-3.5" />
                    {preset.label}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={exportingIcons}
              onClick={handleExportAllIcons}
              className="min-h-[44px] px-5 rounded-xl bg-[#8B1E2D] disabled:opacity-60 text-white text-[14px] font-bold inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {exportingIcons
                ? 'PNG তৈরি হচ্ছে...'
                : 'সব PNG আইকন ডাউনলোড করুন (192 / 512 / Maskable / iOS)'}
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-2">
            <h3 className="font-bold text-[#8B1E2D]">Quick Edit Catering Dish Rates (₹/plate)</h3>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#F4E9DA]">
              {menuItems.map((m) => (
                <div key={m.id} className="py-2 flex items-center justify-between gap-2 text-[14px]">
                  <span className="truncate">{m.name_en} ({m.veg_type})</span>
                  <input
                    type="number"
                    defaultValue={m.rate_per_plate}
                    onBlur={(e) => handleUpdateDishRate(m.id, Number(e.target.value) || m.rate_per_plate)}
                    className="w-20 min-h-[36px] px-2 rounded-lg border border-[#DFCBB3] text-right font-bold"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. IMMUTABLE AUDIT LOG */}
      {tab === 'audit' && (
        <div className="rounded-2xl bg-white border border-[#EBDCC8] overflow-hidden wedding-shadow">
          <div className="px-4 py-3 bg-[#FFF5E8] border-b border-[#EBDCC8] font-bold text-[#8B1E2D] inline-flex items-center gap-2 w-full">
            <ShieldCheck className="w-5 h-5" />
            Immutable IST Audit Log ({records.auditLogs.length})
          </div>
          <div className="divide-y divide-[#F4E9DA] text-[13.5px]">
            {records.auditLogs.map((log) => (
              <div key={log.id} className="p-3 space-y-0.5">
                <div className="flex justify-between gap-2">
                  <strong className="text-[#8B1E2D]">{log.action}</strong>
                  <span className="text-[12px] text-[#6E5D57]">{log.timestamp_ist}</span>
                </div>
                <p className="text-[#2B211E]">{log.details}</p>
                <p className="text-[12px] text-[#6E5D57]">
                  Actor: {log.actor_role.toUpperCase()} ({log.actor_name})
                  {log.booking_id ? ` • ${log.booking_id}` : ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
