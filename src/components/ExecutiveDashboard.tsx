import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  FileSpreadsheet,
  LogOut,
  MapPin,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { STATUS_LABELS, UI_TEXT } from '../i18n/translations';
import { execListBookings } from '../services/api';
import type {
  AppSettings,
  Booking,
  CatalogByCategory,
  DynamicCatalogState,
  Language,
  MenuItem,
  StaffSession,
} from '../types';
import { formatLocalDate, getSLACountdown } from '../utils/dateIST';
import { ExecutiveOrderDrawer } from './ExecutiveOrderDrawer';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface ExecutiveDashboardProps {
  lang: Language;
  session: StaffSession;
  settings: AppSettings;
  catalog: CatalogByCategory;
  dynamicCatalog: DynamicCatalogState;
  menuItems: MenuItem[];
  onLogout: () => void;
  onOpenReceipt: (booking: Booking) => void;
  onOpenSelectionSheet?: () => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export function ExecutiveDashboard({
  lang,
  session,
  settings,
  catalog,
  dynamicCatalog,
  menuItems,
  onLogout,
  onOpenReceipt,
  onOpenSelectionSheet,
  onToast,
}: ExecutiveDashboardProps) {
  const t = UI_TEXT[lang];
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selected, setSelected] = useState<Booking | null>(null);

  const load = async () => {
    const list = await execListBookings();
    setBookings(list);
  };

  useEffect(() => {
    load();
  }, []);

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
            <h2 className="text-[20px] font-bold leading-snug">Executive Panel</h2>
            <p className="text-[13.5px] text-[#F5D996] truncate">
              {session.name} ({session.id}) • {session.zone}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center"
            aria-label="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[42px] px-3 rounded-xl bg-white text-[#8B1E2D] text-[14px] font-bold inline-flex items-center gap-1"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Zero Cash Policy Enforcement Banner */}
      <div className="rounded-2xl bg-[#FFF5DE] border border-[#C89B3C] p-3 flex items-start gap-2 text-[14px] font-semibold">
        <ShieldAlert className="w-5 h-5 text-[#8B1E2D] shrink-0" />
        <span>{t.zeroCashWarning}</span>
      </div>

      {onOpenSelectionSheet && (
        <button
          type="button"
          onClick={onOpenSelectionSheet}
          className="w-full min-h-[50px] px-4 rounded-2xl bg-white border-2 border-[#C89B3C] hover:bg-[#FFF5E8] text-[#8B1E2D] font-bold text-[15px] inline-flex items-center justify-center gap-2 wedding-shadow"
        >
          <FileSpreadsheet className="w-5 h-5" />
          <span>নতুন ভিজিট এস্টিমেট / অর্ডার শিট তৈরি করুন ({session.name})</span>
        </button>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {bookings.map((b) => {
          const sla = getSLACountdown(b.visit_sla_deadline_iso, lang);
          const showSla = b.status === 'PENCIL_BOOKED' || b.status === 'VISIT_SCHEDULED';
          return (
            <button
              key={b.booking_id}
              type="button"
              onClick={() => setSelected(b)}
              className="text-left bg-white rounded-2xl border border-[#EBDCC8] hover:border-[#C89B3C] p-4 space-y-2.5 wedding-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[12.5px] font-bold text-[#8B1E2D] bg-[#FBF1E4] px-2 py-0.5 rounded">
                    {b.booking_id} • v{b.order_version}
                  </span>
                  <h3 className="mt-1 text-[17px] font-bold text-[#0D254C]">
                    {b.customer_name}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#FBF1E4] border border-[#C89B3C] text-[#8B1E2D] text-[12px] font-bold shrink-0">
                  {STATUS_LABELS[b.status][lang]}
                </span>
              </div>

              <div className="text-[13.5px] text-[#6E5D57] space-y-1">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#8B1E2D]" />
                  {b.kolkata_zone}
                </p>
                <p className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#8B1E2D]" />
                  {formatLocalDate(b.event_date, lang)} ({b.event_type})
                </p>
              </div>

              {showSla && (
                <div
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12.5px] font-bold ${
                    sla.isOverdue
                      ? 'bg-[#FDF1F0] text-[#B3261E] border border-[#B3261E]/40'
                      : sla.isUrgent
                      ? 'bg-[#FFF5DE] text-[#8A5A12] border border-[#C89B3C]'
                      : 'bg-[#EEF8F2] text-[#176E3B]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  48h Visit SLA: {sla.label}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selected && (
        <ExecutiveOrderDrawer
          lang={lang}
          booking={selected}
          settings={settings}
          catalog={catalog}
          dynamicCatalog={dynamicCatalog}
          menuItems={menuItems}
          execName={session.name}
          onClose={() => setSelected(null)}
          onUpdated={async (updated) => {
            await load();
            setSelected(updated);
          }}
          onOpenReceipt={onOpenReceipt}
          onToast={onToast}
        />
      )}
    </div>
  );
}
