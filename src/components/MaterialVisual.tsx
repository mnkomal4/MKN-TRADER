import {useState} from 'react';
import {Layers} from 'lucide-react';
import type {ProductItem} from '../data/materials';

interface MaterialVisualProps {
  product: ProductItem;
}

function SpecimenPlate({type}: {type: NonNullable<ProductItem['specimenType']>}) {
  if (type === 'p-sand') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#DFD1BA] via-[#CBB89A] to-[#A99272]">
        <svg
          className="h-full w-full"
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <filter id="psand-grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="4" seed="14" />
              <feColorMatrix
                type="matrix"
                values="0.2 0 0 0 0.72  0.18 0 0 0 0.63  0.14 0 0 0 0.50  0 0 0 0.55 0"
              />
            </filter>
            <linearGradient id="psand-ridge" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EDE2CF" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#B89F7D" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#6D5A43" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#psand-ridge)" />
          <path
            d="M0 190 Q110 135 210 175 T400 145 L400 300 L0 300 Z"
            fill="#9C8466"
            opacity="0.45"
          />
          <path
            d="M0 225 Q130 185 260 220 T400 195 L400 300 L0 300 Z"
            fill="#7B664C"
            opacity="0.45"
          />
          <rect width="400" height="300" filter="url(#psand-grain)" opacity="0.85" />
        </svg>
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between border-t border-black/15 pt-2 font-mono text-[11px] font-medium text-[#1F1B16] tabular-nums">
          <span>SIEVE 0 – 2.36 MM</span>
          <span>ZONE III WASHED</span>
        </div>
      </div>
    );
  }

  if (type === '40mm') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#2B2E34] via-[#22252A] to-[#141619]">
        <svg
          className="h-full w-full"
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="stone-a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6B727E" />
              <stop offset="100%" stopColor="#32363E" />
            </linearGradient>
            <linearGradient id="stone-b" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#565C67" />
              <stop offset="100%" stopColor="#25282E" />
            </linearGradient>
          </defs>
          <polygon points="35,230 92,165 155,190 140,255 60,260" fill="url(#stone-a)" stroke="#141517" strokeWidth="2" />
          <polygon points="145,175 215,120 278,158 250,235 162,232" fill="url(#stone-b)" stroke="#141517" strokeWidth="2" />
          <polygon points="260,185 335,140 380,205 345,262 272,250" fill="url(#stone-a)" stroke="#141517" strokeWidth="2" />
          <polygon points="88,118 148,76 202,110 176,162 106,158" fill="url(#stone-b)" stroke="#141517" strokeWidth="2" />
          <polygon points="212,86 285,58 334,112 290,154 228,136" fill="url(#stone-a)" stroke="#141517" strokeWidth="2" />
          <polygon points="15,152 68,108 104,154 78,200 22,195" fill="#3E434C" stroke="#141517" strokeWidth="2" />
          <polygon points="315,72 378,52 395,120 342,144 306,115" fill="#464C56" stroke="#141517" strokeWidth="2" />
          <polygon points="92,165 122,192 155,190 132,168" fill="#8A92A0" opacity="0.35" />
          <polygon points="215,120 245,148 278,158 242,114" fill="#9AA2B0" opacity="0.3" />
        </svg>
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between border-t border-white/15 pt-2 font-mono text-[11px] font-medium text-white/85 tabular-nums">
          <span>NOMINAL 25 – 40 MM</span>
          <span>CRUSHED GRANITE</span>
        </div>
      </div>
    );
  }

  if (type === 'stone-dust') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#62666E] via-[#4C5058] to-[#34373D]">
        <svg
          className="h-full w-full"
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <filter id="dust-texture">
              <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="5" seed="8" />
              <feColorMatrix
                type="matrix"
                values="0.15 0 0 0 0.36  0.15 0 0 0 0.38  0.16 0 0 0 0.41  0 0 0 0.65 0"
              />
            </filter>
          </defs>
          <path
            d="M0 165 C90 120, 175 110, 260 148 C320 175, 365 155, 400 138 L400 300 L0 300 Z"
            fill="#53575F"
          />
          <path
            d="M0 212 C105 178, 220 198, 400 175 L400 300 L0 300 Z"
            fill="#3D4047"
          />
          <rect width="400" height="300" filter="url(#dust-texture)" opacity="0.9" />
        </svg>
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between border-t border-white/15 pt-2 font-mono text-[11px] font-medium text-white/90 tabular-nums">
          <span>FINES 0 – 150 µm</span>
          <span>COMPACTION FILLER</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1D1F23]">
      <svg
        className="h-full w-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="400" height="96" fill="#D5C6AE" />
        <rect x="0" y="96" width="400" height="96" fill="#4D525B" />
        <rect x="0" y="192" width="400" height="108" fill="#272A30" />
        <g fill="#1B1D21" opacity="0.35">
          <circle cx="52" cy="48" r="3" />
          <circle cx="118" cy="34" r="2.5" />
          <circle cx="185" cy="56" r="3" />
          <circle cx="256" cy="40" r="2" />
          <circle cx="328" cy="54" r="3" />
        </g>
        <g fill="#8F96A3" opacity="0.75">
          <polygon points="36,154 58,128 82,146 68,170" />
          <polygon points="108,162 136,132 160,152 142,174" />
          <polygon points="196,150 226,124 248,148 224,172" />
          <polygon points="278,158 308,130 334,154 312,174" />
        </g>
        <g fill="#616773">
          <polygon points="28,256 76,214 120,238 98,278 38,274" />
          <polygon points="134,252 184,210 232,236 206,276 146,272" />
          <polygon points="246,254 300,212 356,238 332,276 260,274" />
        </g>
      </svg>
      <div className="absolute inset-x-4 bottom-3 flex items-center justify-between border-t border-white/15 pt-2 font-mono text-[11px] font-medium text-white/90 tabular-nums">
        <span>GSB / WMM GRADED</span>
        <span>MULTI-LAYER SPEC</span>
      </div>
    </div>
  );
}

export function MaterialVisual({product}: MaterialVisualProps) {
  const [hasError, setHasError] = useState(false);

  if (product.specimenType) {
    return <SpecimenPlate type={product.specimenType} />;
  }

  if (!product.image || hasError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#23262B] to-[#141517] p-6 text-center text-white">
        <Layers className="h-8 w-8 text-[#E85D1A]" aria-hidden="true" />
        <span className="font-display text-sm font-bold tracking-wide">{product.name}</span>
        <span className="font-mono text-xs text-white/65 tabular-nums">{product.sieveGrade}</span>
      </div>
    );
  }

  return (
    <img
      src={product.image}
      alt={product.imageAlt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
    />
  );
}
