import React, { useState } from 'react';
import type { ArtworkVariant } from '../types/models';

interface ProductArtworkProps {
  name: string;
  imageUrl: string | null;
  variant: ArtworkVariant;
  accent?: string;
  className?: string;
  imgClassName?: string;
}

const StudioIllustration: React.FC<{ variant: ArtworkVariant; accent: string }> = ({
  variant,
  accent,
}) => {
  switch (variant) {
    case 'earbuds':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="eb-glow" cx="50%" cy="46%" r="52%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.10" />
              <stop offset="100%" stopColor="#EEF1F6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="eb-case" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#DCE2EC" />
            </linearGradient>
            <linearGradient id="eb-stem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="118" rx="120" ry="88" fill="url(#eb-glow)" />
          <ellipse cx="160" cy="194" rx="68" ry="10" fill="#94A3B8" opacity="0.22" />
          {/* Charging Case */}
          <rect x="98" y="102" width="124" height="86" rx="28" fill="url(#eb-case)" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M98 134 C132 138 188 138 222 134" fill="none" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="148" y="128" width="24" height="6" rx="3" fill="#E2E8F0" />
          <circle cx="160" cy="158" r="3" fill={accent} />
          {/* Left Earbud */}
          <g transform="translate(120, 62)">
            <rect x="10" y="24" width="11" height="44" rx="5.5" fill="url(#eb-stem)" />
            <ellipse cx="18" cy="20" rx="18" ry="15" fill="#1E293B" />
            <ellipse cx="11" cy="19" rx="7" ry="6" fill={accent} opacity="0.85" />
          </g>
          {/* Right Earbud */}
          <g transform="translate(166, 62)">
            <rect x="12" y="24" width="11" height="44" rx="5.5" fill="url(#eb-stem)" />
            <ellipse cx="15" cy="20" rx="18" ry="15" fill="#1E293B" />
            <ellipse cx="22" cy="19" rx="7" ry="6" fill={accent} opacity="0.85" />
          </g>
        </svg>
      );

    case 'smartwatch':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="sw-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="sw-screen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
            <linearGradient id="sw-band" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="50%" stopColor={accent} />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="204" rx="44" ry="8" fill="#94A3B8" opacity="0.22" />
          {/* Straps */}
          <path d="M134 28 L186 28 L192 86 L128 86 Z" fill="url(#sw-band)" />
          <path d="M128 154 L192 154 L186 208 L134 208 Z" fill="url(#sw-band)" />
          {/* Crown */}
          <rect x="205" y="102" width="7" height="22" rx="3" fill="#64748B" />
          <rect x="205" y="132" width="5" height="16" rx="2" fill="#94A3B8" />
          {/* Case */}
          <rect x="114" y="68" width="92" height="104" rx="24" fill="url(#sw-metal)" />
          <rect x="120" y="74" width="80" height="92" rx="19" fill="url(#sw-screen)" />
          {/* Watch face arcs */}
          <circle cx="160" cy="120" r="27" fill="none" stroke="#334155" strokeWidth="4" />
          <path d="M160 93 A27 27 0 0 1 187 120" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <path d="M160 99 A21 21 0 1 1 142 132" fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
          <text x="160" y="125" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            10:09
          </text>
        </svg>
      );

    case 'tablet':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="tb-screen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="55%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="196" rx="94" ry="8" fill="#94A3B8" opacity="0.22" />
          <rect x="66" y="42" width="188" height="142" rx="14" fill="#94A3B8" />
          <rect x="70" y="46" width="180" height="134" rx="11" fill="#0F172A" />
          <rect x="76" y="52" width="168" height="122" rx="6" fill="url(#tb-screen)" />
          <circle cx="195" cy="96" r="44" fill="#93C5FD" opacity="0.28" />
          <circle cx="118" cy="148" r="52" fill="#A5B4FC" opacity="0.22" />
          {/* Stylus resting beside */}
          <rect x="86" y="191" width="148" height="7" rx="3.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <polygon points="86,191 74,194.5 86,198" fill="#475569" />
        </svg>
      );

    case 'keyboard':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="kb-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="184" rx="126" ry="9" fill="#94A3B8" opacity="0.22" />
          <g transform="translate(32, 66)">
            <rect x="0" y="12" width="256" height="106" rx="14" fill="#94A3B8" />
            <rect x="0" y="0" width="256" height="104" rx="12" fill="url(#kb-body)" stroke="#CBD5E1" strokeWidth="1" />
            <rect x="10" y="10" width="236" height="84" rx="7" fill="#334155" />
            {/* Key rows */}
            {[0, 1, 2, 3].map((row) =>
              Array.from({ length: 12 }).map((_, col) => {
                const isAccent = (row === 0 && col === 0) || (row === 2 && col === 11);
                const isDark = col === 0 || col === 11 || row === 0;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={16 + col * 18.6}
                    y={16 + row * 18}
                    width={15.5}
                    height={14}
                    rx="3"
                    fill={isAccent ? accent : isDark ? '#475569' : '#F8FAFC'}
                  />
                );
              })
            )}
            {/* Spacebar row */}
            <rect x="16" y="88" width="26" height="10" rx="2.5" fill="#475569" />
            <rect x="46" y="88" width="22" height="10" rx="2.5" fill="#475569" />
            <rect x="72" y="88" width="108" height="10" rx="2.5" fill="#F8FAFC" />
            <rect x="184" y="88" width="26" height="10" rx="2.5" fill="#475569" />
            <rect x="214" y="88" width="26" height="10" rx="2.5" fill={accent} />
            {/* Rotary dial */}
            <circle cx="242" cy="20" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'jacket':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="jk-main" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="204" rx="72" ry="8" fill="#94A3B8" opacity="0.22" />
          {/* Overshirt silhouette */}
          <path
            d="M120 40 L90 56 L58 140 L84 152 L104 94 L104 196 L216 196 L216 94 L236 152 L262 140 L230 56 L200 40 L160 54 Z"
            fill="url(#jk-main)"
          />
          {/* Collar */}
          <path d="M120 40 L160 66 L140 76 L112 50 Z" fill="#475569" />
          <path d="M200 40 L160 66 L180 76 L208 50 Z" fill="#475569" />
          {/* Placket & Buttons */}
          <line x1="160" y1="66" x2="160" y2="196" stroke="#1E293B" strokeWidth="2.5" />
          {[86, 114, 142, 170].map((y) => (
            <circle key={y} cx="160" cy={y} r="3" fill="#CBD5E1" />
          ))}
          {/* Chest pocket */}
          <rect x="176" y="88" width="28" height="32" rx="3" fill="#1E293B" stroke="#475569" strokeWidth="1" />
          <line x1="176" y1="96" x2="204" y2="96" stroke="#475569" strokeWidth="1" />
        </svg>
      );

    case 'hoodie':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="hd-main" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="55%" stopColor={accent} />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="206" rx="70" ry="8" fill="#94A3B8" opacity="0.22" />
          {/* Hood */}
          <path d="M126 52 C126 26 194 26 194 52 L198 68 L122 68 Z" fill="#1E40AF" />
          <ellipse cx="160" cy="54" rx="22" ry="14" fill="#0F172A" opacity="0.35" />
          {/* Body & Sleeves */}
          <path
            d="M122 58 L84 74 L56 154 L84 166 L104 108 L104 196 L216 196 L216 108 L236 166 L264 154 L236 74 L198 58 L160 72 Z"
            fill="url(#hd-main)"
          />
          {/* Kangaroo Pocket */}
          <path d="M126 146 L194 146 L200 178 L120 178 Z" fill="#1E3A8A" opacity="0.45" />
          {/* Ribbed Hem */}
          <rect x="104" y="186" width="112" height="10" rx="3" fill="#1E3A8A" opacity="0.65" />
        </svg>
      );

    case 'backpack':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bp-body" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="206" rx="64" ry="8" fill="#94A3B8" opacity="0.22" />
          {/* Top Handle */}
          <path d="M140 50 C140 30 180 30 180 50" fill="none" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
          {/* Main Bag */}
          <rect x="100" y="48" width="120" height="150" rx="28" fill="url(#bp-body)" />
          {/* Front Panel */}
          <rect x="112" y="108" width="96" height="76" rx="18" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          {/* Zip line */}
          <path d="M118 76 C140 70 180 70 202 76" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <line x1="126" y1="128" x2="194" y2="128" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Side pockets */}
          <rect x="92" y="128" width="10" height="50" rx="5" fill="#475569" />
          <rect x="218" y="128" width="10" height="50" rx="5" fill="#475569" />
        </svg>
      );

    case 'sunglasses':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="sg-lens" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#1E293B" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="176" rx="108" ry="10" fill="#94A3B8" opacity="0.2" />
          {/* Temple arms */}
          <path d="M56 106 L88 86 L232 86 L264 106" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
          {/* Bridge */}
          <path d="M144 114 Q160 100 176 114" fill="none" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          {/* Left lens */}
          <rect x="64" y="96" width="84" height="58" rx="22" fill="url(#sg-lens)" stroke="#94A3B8" strokeWidth="4" />
          {/* Right lens */}
          <rect x="172" y="96" width="84" height="58" rx="22" fill="url(#sg-lens)" stroke="#94A3B8" strokeWidth="4" />
          {/* Specular sheen */}
          <path d="M78 108 L104 108 L82 140 Z" fill="#FFFFFF" opacity="0.16" />
          <path d="M186 108 L212 108 L190 140 Z" fill="#FFFFFF" opacity="0.16" />
        </svg>
      );

    case 'air-purifier':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="ap-body" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="204" rx="64" ry="8" fill="#94A3B8" opacity="0.22" />
          {/* Main Tower */}
          <rect x="114" y="42" width="92" height="156" rx="18" fill="url(#ap-body)" stroke="#CBD5E1" strokeWidth="1.5" />
          {/* Top Rim */}
          <ellipse cx="160" cy="48" rx="44" ry="9" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" />
          <ellipse cx="160" cy="48" rx="30" ry="5" fill="#1E293B" />
          {/* Indicator ring */}
          <circle cx="160" cy="76" r="10" fill="#0F172A" />
          <circle cx="160" cy="76" r="6" fill="none" stroke={accent} strokeWidth="2.5" />
          {/* Perforation dots */}
          {[0, 1, 2, 3, 4, 5, 6].map((r) =>
            [0, 1, 2, 3, 4, 5, 6].map((c) => (
              <circle
                key={`${r}-${c}`}
                cx={130 + c * 10}
                cy={108 + r * 11}
                r="1.8"
                fill="#94A3B8"
                opacity="0.7"
              />
            ))
          )}
        </svg>
      );

    case 'vacuum':
    default:
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="vc-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="#EEF1F6" />
          <ellipse cx="160" cy="184" rx="96" ry="18" fill="#94A3B8" opacity="0.24" />
          {/* Base Bumper */}
          <ellipse cx="160" cy="146" rx="92" ry="44" fill="#1E293B" />
          {/* Top Lid */}
          <ellipse cx="160" cy="134" rx="92" ry="42" fill="url(#vc-top)" stroke="#CBD5E1" strokeWidth="1.5" />
          <ellipse cx="160" cy="134" rx="74" ry="33" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          {/* LiDAR turret */}
          <ellipse cx="160" cy="126" rx="26" ry="12" fill="#0F172A" />
          <ellipse cx="160" cy="119" rx="26" ry="11" fill="#334155" />
          <circle cx="160" cy="119" r="6" fill={accent} />
        </svg>
      );
  }
};

const FULL_BLEED_UPLOADS = new Set([
  // Laptops (lifestyle/studio full-bleed)
  '/assets/aistudio/image_8f657e91.png', // Dell lifestyle desk shot
  '/assets/aistudio/image_a00a4ffd.png', // MacBook Pro studio backdrop
  '/assets/aistudio/image_3757c4be.png', // 2-in-1 detachable lifestyle shot
  // Shoes (lifestyle/studio full-bleed)
  '/assets/aistudio/image_1fe2eea3.png',
  '/assets/aistudio/image_66195b55.png',
  '/assets/aistudio/image_2a8ab59b.png',
  '/assets/aistudio/image_961a47e2.png',
  '/assets/aistudio/image_bc4ad014.png',
  '/assets/aistudio/image_66094502.png',
  '/assets/aistudio/image_74765343.png',
  '/assets/aistudio/image_70606e31.png',
  '/assets/aistudio/image_a744c115.png',
  '/assets/aistudio/image_6fc606cb.png',
  '/assets/aistudio/image_836cb445.png',
  // Fashion (editorial full-bleed portraits)
  '/assets/aistudio/image_cf31f5af.png',
  '/assets/aistudio/image_4c9a2e29.png',
  '/assets/aistudio/image_195f3920.png',
  '/assets/aistudio/image_853b15fa.png',
  '/assets/aistudio/image_ec28619d.png',
  '/assets/aistudio/image_362aa786.png',
  '/assets/aistudio/image_d670511f.png',
  '/assets/aistudio/image_25803d55.png',
  '/assets/aistudio/image_b47361c8.png',
  '/assets/aistudio/image_c213de1d.png',
  '/assets/aistudio/image_1d2b44c9.png',
  '/assets/aistudio/image_25a9f31f.png',
  '/assets/aistudio/image_6627656b.png',
  '/assets/aistudio/image_eb5bfd0a.png',
  '/assets/aistudio/image_c8f73dc9.png',
  '/assets/aistudio/image_d63d8b87.png',
  '/assets/aistudio/image_83fe4589.png',
  '/assets/aistudio/image_2a0f4fc8.png',
  // Airbuds & Audio (outdoor lifestyle photo)
  '/assets/aistudio/image_1fa685a4.png',
]);

const PORTRAIT_UPLOADS = new Set([
  '/assets/aistudio/image_cf31f5af.png',
  '/assets/aistudio/image_4c9a2e29.png',
  '/assets/aistudio/image_195f3920.png',
  '/assets/aistudio/image_853b15fa.png',
  '/assets/aistudio/image_ec28619d.png',
  '/assets/aistudio/image_362aa786.png',
  '/assets/aistudio/image_d670511f.png',
  '/assets/aistudio/image_25803d55.png',
  '/assets/aistudio/image_b47361c8.png',
  '/assets/aistudio/image_c213de1d.png',
  '/assets/aistudio/image_1d2b44c9.png',
  '/assets/aistudio/image_25a9f31f.png',
  '/assets/aistudio/image_6627656b.png',
  '/assets/aistudio/image_eb5bfd0a.png',
  '/assets/aistudio/image_c8f73dc9.png',
  '/assets/aistudio/image_d63d8b87.png',
  '/assets/aistudio/image_83fe4589.png',
  '/assets/aistudio/image_2a0f4fc8.png',
]);

export function isCutoutImage(imageUrl: string | null | undefined): boolean {
  return Boolean(
    imageUrl && imageUrl.startsWith('/assets/aistudio/') && !FULL_BLEED_UPLOADS.has(imageUrl)
  );
}

export function isPortraitImage(imageUrl: string | null | undefined): boolean {
  return Boolean(imageUrl && PORTRAIT_UPLOADS.has(imageUrl));
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  name,
  imageUrl,
  variant,
  accent = '#2563EB',
  className = '',
  imgClassName = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    const isCutoutAsset = isCutoutImage(imageUrl);
    const isPortraitAsset = isPortraitImage(imageUrl);
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center ${
          isCutoutAsset ? 'bg-white p-3 sm:p-4' : 'bg-[#EEF1F6]'
        } ${className}`}
      >
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isCutoutAsset
              ? 'object-contain'
              : isPortraitAsset
                ? 'object-cover object-[50%_16%]'
                : 'object-cover'
          } ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EEF1F6] ${className}`}>
      <StudioIllustration variant={variant === 'photo' ? 'earbuds' : variant} accent={accent} />
    </div>
  );
};
