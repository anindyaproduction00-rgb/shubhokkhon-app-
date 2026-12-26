import React, { useState } from 'react';
import { ArrowLeft, Briefcase, Loader2, Lock, Shield, Wrench } from 'lucide-react';
import { BRAND_NAMES, getBrandTagline } from '../i18n/translations';
import { staffLogin } from '../services/api';
import type { Language, StaffRole, StaffSession } from '../types';
import { ShubhokkhonLogo } from './ShubhokkhonLogo';

interface StaffPortalLoginProps {
  lang: Language;
  logoUrl?: string;
  tagline?: string;
  onSuccess: (session: StaffSession) => void;
  onCancel: () => void;
}

const ROLE_CARDS: { role: StaffRole; bn: string; hi: string; en: string; icon: React.ReactNode }[] = [
  { role: 'exec', bn: 'এক্সিকিউটিভ লগইন', hi: 'एग्जीक्यूटिव लॉगिन', en: 'Executive Login', icon: <Briefcase className="w-5 h-5" /> },
  { role: 'vendor', bn: 'ভেন্ডর লগইন', hi: 'वेंडर लॉगिन', en: 'Vendor Login', icon: <Wrench className="w-5 h-5" /> },
  { role: 'admin', bn: 'অ্যাডমিন লগইন', hi: 'एडमिन लॉगिन', en: 'Admin Control Panel', icon: <Shield className="w-5 h-5" /> },
];

export function StaffPortalLogin({
  lang,
  logoUrl,
  tagline,
  onSuccess,
  onCancel,
}: StaffPortalLoginProps) {
  const [selectedRole, setSelectedRole] = useState<StaffRole>('exec');
  const [staffId, setStaffId] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await staffLogin(staffId, pin);
      if (!res.ok || !res.session) {
        setError(res.error || 'Login failed');
        return;
      }
      onSuccess(res.session);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-3 space-y-4">
      <button
        type="button"
        onClick={onCancel}
        className="min-h-[46px] px-3.5 rounded-xl bg-white border border-[#E5C99E] text-[#8B1E2D] font-semibold inline-flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="rounded-3xl bg-white border-2 border-[#C89B3C] p-5 sm:p-6 wedding-shadow-lg space-y-5">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2.5">
            <ShubhokkhonLogo
              size={46}
              variant="badge"
              logoUrl={logoUrl}
              lang={lang}
              alt={BRAND_NAMES[lang]}
            />
            <span
              className={`text-[26px] font-bold text-[#8B1E2D] leading-relaxed py-0.5 ${
                lang === 'bn'
                  ? 'font-serif-bn'
                  : lang === 'hi'
                  ? 'font-sans-hi'
                  : 'font-display-en'
              }`}
            >
              {BRAND_NAMES[lang]}
            </span>
          </div>
          <div
            className="mx-auto flex items-center justify-center gap-1.5 w-20"
            aria-hidden="true"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C89B3C]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#C89B3C] shrink-0" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C89B3C]" />
          </div>
          <p className="text-[12.5px] text-[#6E5D57] leading-relaxed">
            {tagline || getBrandTagline(lang)}
          </p>
          <div className="inline-flex items-center gap-1 text-[#8B1E2D] bg-[#FBF1E4] px-3 py-1 rounded-full text-[13px] font-bold">
            <Lock className="w-3.5 h-3.5" />
            Staff Portal
          </div>
          <h2 className="text-[21px] font-bold text-[#2B211E]">
            {lang === 'bn' ? 'স্টাফ ও অ্যাডমিন প্রবেশ' : lang === 'hi' ? 'स्टाफ व एडमिन लॉगिन' : 'Staff & Admin Login'}
          </h2>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-3 gap-2">
          {ROLE_CARDS.map((r) => (
            <button
              key={r.role}
              type="button"
              onClick={() => {
                setSelectedRole(r.role);
                setError('');
              }}
              className={`p-2.5 rounded-2xl border-2 text-center flex flex-col items-center gap-1.5 transition-all ${
                selectedRole === r.role
                  ? 'bg-[#8B1E2D] border-[#8B1E2D] text-white'
                  : 'bg-[#FFF9F2] border-[#DFCBB3] text-[#2B211E]'
              }`}
            >
              {r.icon}
              <span className="text-[12px] font-bold leading-tight">
                {lang === 'bn' ? r.bn.split(' ')[0] : lang === 'hi' ? r.hi.split(' ')[0] : r.en.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[14px] font-semibold mb-1">Staff ID</label>
            <input
              type="text"
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              placeholder={selectedRole === 'exec' ? 'EX01' : selectedRole === 'vendor' ? 'VN01' : 'ADMIN'}
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#DFCBB3] text-[16px] uppercase"
            />
          </div>
          <div>
            <label className="block text-[14px] font-semibold mb-1">PIN</label>
            <input
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••"
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#DFCBB3] text-[18px] tracking-widest"
            />
          </div>

          {error && (
            <p className="text-[14px] font-semibold text-[#B3261E] bg-[#FDF1F0] border border-[#F2C9C6] rounded-xl p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[52px] rounded-2xl bg-[#8B1E2D] text-white font-bold text-[16px] inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
