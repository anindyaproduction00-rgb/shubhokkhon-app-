import React, { useEffect, useMemo, useState } from 'react';
import { DEFAULT_SETTINGS } from '../config';
import { normalizeDriveImageUrl } from '../utils/media';

export interface ShubhokkhonLogoProps {
  size?: number;
  fluid?: boolean;
  variant?: 'badge' | 'print';
  fit?: 'cover' | 'contain';
  logoUrl?: string;
  /** Accepted for API compatibility; the iconic seal always renders "শু" across all languages. */
  lang?: 'bn' | 'hi' | 'en';
  className?: string;
  alt?: string;
}

const CARDINAL_DOT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

/**
 * Finalized signature logo: Royal 'শু' (রাজকীয় ‘শু’) Circular Seal.
 * Deep Sindoor Maroon (#8B1E2D) circle, symmetric antique-gold (#C89B3C) concentric outer ring,
 * subtle alpana cardinal dots, fine inner hairline circle, and bold 'শু' monogram in warm antique gold.
 * Always keeps "শু" across ALL 3 languages (bn, hi, en).
 * Supports an optional Admin-configured Logo_URL image override clipped inside the same gold frame.
 */
export function ShubhokkhonLogo({
  size = 48,
  fluid = false,
  variant = 'badge',
  fit = 'cover',
  logoUrl,
  className = '',
  alt = 'শুভক্ষণ',
}: ShubhokkhonLogoProps) {
  const customCandidates = useMemo(() => {
    const list: string[] = [];
    const sheetUrl = normalizeDriveImageUrl(logoUrl || '');
    const defaultUrl = normalizeDriveImageUrl(DEFAULT_SETTINGS.Logo_URL || '');
    if (sheetUrl) list.push(sheetUrl);
    if (defaultUrl && !list.includes(defaultUrl)) list.push(defaultUrl);
    return list;
  }, [logoUrl]);

  const [candidateIdx, setCandidateIdx] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setCandidateIdx(0);
    setImageFailed(false);
  }, [logoUrl]);

  const activeCustomSrc =
    customCandidates.length > 0 && !imageFailed
      ? customCandidates[candidateIdx]
      : '';

  const handleImgError = () => {
    if (candidateIdx + 1 < customCandidates.length) {
      setCandidateIdx((i) => i + 1);
    } else {
      setImageFailed(true);
    }
  };

  const innerDiameter = Math.max(16, Math.round(size * 0.74));
  const sealBg = variant === 'print' ? '#8B1E2D' : '#8B1E2D';
  const outerRingColor = variant === 'print' ? '#C89B3C' : '#C89B3C';
  const fineGold = '#E5C169';

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        fluid ? 'w-full h-full' : ''
      } ${className}`}
      style={fluid ? undefined : { width: size, height: size }}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`shk-seal-bg-${variant}`} cx="50%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#9E2536" />
            <stop offset="68%" stopColor={sealBg} />
            <stop offset="100%" stopColor="#6A1420" />
          </radialGradient>
        </defs>

        {/* Deep Sindoor Maroon circular seal backdrop */}
        <circle cx="60" cy="60" r="58" fill={`url(#shk-seal-bg-${variant})`} />

        {/* Symmetric antique-gold concentric outer ring */}
        <circle
          cx="60"
          cy="60"
          r="54.5"
          stroke={outerRingColor}
          strokeWidth={size <= 30 ? '2.8' : '2.2'}
        />

        {/* Subtle dotted alpana ring */}
        <circle
          cx="60"
          cy="60"
          r="49.5"
          stroke={fineGold}
          strokeWidth={size <= 30 ? '1.3' : '1.0'}
          strokeDasharray="2.4 3.8"
          opacity="0.88"
        />

        {/* Subtle cardinal & diagonal alpana decorative dots */}
        {CARDINAL_DOT_ANGLES.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x = 60 + 54.5 * Math.cos(rad);
          const y = 60 + 54.5 * Math.sin(rad);
          const isCardinal = deg % 90 === 0;
          return (
            <circle
              key={deg}
              cx={x}
              cy={y}
              r={isCardinal ? 2.7 : 1.7}
              fill={isCardinal ? fineGold : outerRingColor}
            />
          );
        })}

        {/* Fine inner hairline circle framing the monogram */}
        <circle
          cx="60"
          cy="60"
          r="43.5"
          stroke={fineGold}
          strokeWidth="0.95"
          opacity="0.72"
        />

        {/* Render Royal 'শু' calligraphic-serif monogram ONLY when no custom Logo_URL override is active */}
        {!activeCustomSrc && (
          <text
            x="60"
            y="69"
            textAnchor="middle"
            fill={fineGold}
            fontFamily="'Noto Serif Bengali', Georgia, serif"
            fontWeight="700"
            fontSize="45"
          >
            শু
          </text>
        )}
      </svg>

      {/* Optional custom PNG/SVG override from Admin Settings.Logo_URL, clipped neatly inside the gold ring */}
      {activeCustomSrc && (
        <span
          className="absolute rounded-full overflow-hidden flex items-center justify-center bg-[#8B1E2D]"
          style={
            fluid
              ? {
                  width: '74%',
                  height: '74%',
                  padding: fit === 'contain' ? '5%' : 0,
                }
              : {
                  width: innerDiameter,
                  height: innerDiameter,
                  padding: fit === 'contain' ? Math.max(2, Math.round(size * 0.05)) : 0,
                }
          }
        >
          <img
            src={activeCustomSrc}
            alt={alt}
            onError={handleImgError}
            className={`w-full h-full ${fit === 'contain' ? 'object-contain' : 'object-cover'}`}
            draggable={false}
          />
        </span>
      )}
    </span>
  );
}
