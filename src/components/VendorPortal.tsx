import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  LogOut,
  MapPin,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { pickText } from '../i18n/translations';
import {
  vendorListJobs,
  vendorRespondJob,
  vendorUploadProof,
} from '../services/api';
import type {
  AppSettings,
  Language,
  StaffSession,
  VendorJob,
} from '../types';
import { formatINR, formatLocalDate, getNowISTTimestamp } from '../utils/dateIST';
import { stampImageWithISTTimestamp } from '../utils/media';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface VendorPortalProps {
  lang: Language;
  session: StaffSession;
  settings: AppSettings;
  onLogout: () => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export function VendorPortal({
  lang,
  session,
  settings,
  onLogout,
  onToast,
}: VendorPortalProps) {
  const [jobs, setJobs] = useState<VendorJob[]>([]);
  const [declineTarget, setDeclineTarget] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState('');

  const load = async () => {
    const list = await vendorListJobs(session.id);
    setJobs(list);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id]);

  const handleAccept = async (jobId: string) => {
    const next = await vendorRespondJob(jobId, 'ACCEPT', session.name);
    setJobs(next);
    onToast('Job accepted!');
  };

  const handleDeclineSubmit = async () => {
    if (!declineTarget) return;
    const next = await vendorRespondJob(
      declineTarget,
      'DECLINE',
      session.name,
      declineReason.trim() || 'Date unavailable'
    );
    setJobs(next);
    setDeclineTarget(null);
    setDeclineReason('');
    onToast('Job declined — Admin notified');
  };

  const handleProofUpload = async (jobId: string, file: File | null) => {
    if (!file) return;
    const ts = getNowISTTimestamp();
    const stamped = await stampImageWithISTTimestamp(file, ts, `VENDOR PROOF • ${jobId}`);
    const res = await vendorUploadProof({
      jobId,
      vendorName: session.name,
      proofUrl: stamped,
      timestampIST: ts,
      reviewWindowHours: settings.Review_Window_Hours,
    });
    if (res.ok) {
      setJobs(res.jobs);
      onToast('Timestamped completion proof uploaded!');
    }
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
            <h2 className="text-[20px] font-bold leading-snug">Vendor Partner Panel</h2>
            <p className="text-[13.5px] text-[#F5D996] truncate">
              {session.name} ({session.id})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center"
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

      {jobs.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#EBDCC8] p-8 text-center text-[#6E5D57]">
          No jobs assigned to {session.id} right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <article
              key={job.job_id}
              className="rounded-2xl bg-white border border-[#EBDCC8] p-4 space-y-3 wedding-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[12px] font-bold text-[#8B1E2D] bg-[#FBF1E4] px-2 py-0.5 rounded">
                    {job.job_id} • {job.item_code}
                  </span>
                  <h3 className="mt-1 text-[16.5px] font-bold">
                    {pickText(lang, job.item_title_bn, job.item_title_hi, job.item_title_en)}
                  </h3>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11.5px] font-bold ${
                    job.payout_status === 'HELD_DISPUTE'
                      ? 'bg-[#FDF1F0] text-[#B3261E]'
                      : job.payout_status === 'APPROVED' || job.payout_status === 'RELEASED'
                      ? 'bg-[#EEF8F2] text-[#176E3B]'
                      : 'bg-[#FFF5DE] text-[#8A5A12]'
                  }`}
                >
                  {job.payout_status}
                </span>
              </div>

              <div className="text-[14px] text-[#6E5D57] space-y-1">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#8B1E2D]" />
                  {job.kolkata_zone} • {formatLocalDate(job.event_date, lang)}
                </p>
                {job.specs_note && <p>Specs: {job.specs_note}</p>}
                <p className="font-bold text-[#2B211E]">
                  Assigned Payout: {formatINR(job.payout_amount, lang)} • Status: {job.status}
                </p>
              </div>

              {job.proof_url && (
                <div className="rounded-xl bg-[#FFF9F2] border border-[#E5C99E] p-2 space-y-1">
                  <p className="text-[12px] font-bold text-[#176E3B]">
                    Proof Uploaded: {job.proof_timestamp_ist}
                  </p>
                  <img
                    src={job.proof_url}
                    alt="Completion proof"
                    className="w-full max-h-40 object-cover rounded-lg"
                  />
                </div>
              )}

              {job.status === 'ASSIGNED' && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleAccept(job.job_id)}
                    className="min-h-[46px] rounded-xl bg-[#1F8E4D] text-white font-bold inline-flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    গ্রহণ করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeclineTarget(job.job_id)}
                    className="min-h-[46px] rounded-xl bg-[#FDF1F0] border border-[#B3261E] text-[#B3261E] font-bold inline-flex items-center justify-center gap-1"
                  >
                    <XCircle className="w-4 h-4" />
                    সমস্যা জানান
                  </button>
                </div>
              )}

              {(job.status === 'ACCEPTED' || job.status === 'PROOF_UPLOADED') && (
                <label className="w-full min-h-[48px] px-4 rounded-xl bg-[#8B1E2D] text-white font-bold flex items-center justify-center gap-2 cursor-pointer">
                  <Camera className="w-4 h-4" />
                  {job.proof_url ? 'Replace Timestamped Proof' : 'Upload Timestamped Proof'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleProofUpload(job.job_id, e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </article>
          ))}
        </div>
      )}

      {declineTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#2B211E]/55 flex items-center justify-center p-4"
          onClick={() => setDeclineTarget(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[18px] font-bold text-[#B3261E]">Decline Job Reason</h3>
            <textarea
              rows={3}
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Explain why you cannot take this job..."
              className="w-full p-3 rounded-xl border border-[#DFCBB3]"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeclineTarget(null)}
                className="min-h-[44px] rounded-xl bg-[#F3EFEA] font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeclineSubmit}
                className="min-h-[44px] rounded-xl bg-[#B3261E] text-white font-bold"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
