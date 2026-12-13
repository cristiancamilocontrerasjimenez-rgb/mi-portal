import { useState } from 'react';
import type { IllustrationType } from '../shared/types.ts';

interface ShoeVisualProps {
  imageUrl: string;
  alt: string;
  illustrationType?: IllustrationType;
  className?: string;
}

function ArchitecturalShoeSvg({ type }: { type: IllustrationType }) {
  if (type === 'oxford') {
    return (
      <svg
        viewBox="0 0 320 220"
        className="w-4/5 h-4/5 text-[#1A1A1E]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse cx="160" cy="182" rx="118" ry="11" fill="#111113" fillOpacity="0.08" />
        <path
          d="M52 152C52 152 64 102 88 88C104 79 116 95 130 95C148 95 162 84 176 92C195 103 224 128 264 134C276 136 284 146 282 156C280 164 268 168 252 168H66C57 168 52 162 52 152Z"
          fill="#3E2723"
        />
        <path
          d="M52 156H282V165C282 169 276 172 268 172H132L124 177H60C54 177 52 173 52 168V156Z"
          fill="#1F1614"
        />
        <path d="M134 96L158 110M144 91L168 105M154 88L178 102" stroke="#D7CCC8" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M88 88C104 98 118 112 124 136" stroke="#281815" strokeWidth="2" />
      </svg>
    );
  }

  if (type === 'loafer') {
    return (
      <svg
        viewBox="0 0 320 220"
        className="w-4/5 h-4/5 text-[#1A1A1E]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse cx="160" cy="182" rx="116" ry="11" fill="#111113" fillOpacity="0.08" />
        <path
          d="M54 148C56 122 70 100 84 96C106 90 116 112 146 112C170 112 184 96 198 102C214 108 238 130 266 136C278 138 282 148 280 156C278 164 268 168 254 168H66C56 168 53 160 54 148Z"
          fill="#EAE6DC"
          stroke="#111113"
          strokeOpacity="0.16"
          strokeWidth="2"
        />
        <path d="M54 156H280V166C280 170 274 173 264 173H64C57 173 54 169 54 164V156Z" fill="#2A2826" />
        <rect x="148" y="102" width="38" height="12" rx="3" fill="#1D4ED8" fillOpacity="0.88" />
        <path d="M188 106C216 116 244 132 266 142" stroke="#BDB6A7" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'boot') {
    return (
      <svg
        viewBox="0 0 320 220"
        className="w-4/5 h-4/5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse cx="160" cy="184" rx="114" ry="11" fill="#111113" fillOpacity="0.09" />
        <path
          d="M72 48H144L154 106C174 118 214 128 254 134C268 136 276 146 274 156H68L72 48Z"
          fill="#1B1B1F"
        />
        <rect x="92" y="64" width="36" height="58" rx="10" fill="#2D2D34" />
        <path d="M68 156H274V168C274 172 268 175 260 175H122L114 179H72C68 179 68 174 68 168V156Z" fill="#0F0F12" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 220"
      className="w-4/5 h-4/5"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="160" cy="182" rx="118" ry="11" fill="#111113" fillOpacity="0.08" />
      <path
        d="M54 146C56 112 72 86 92 80C108 75 118 96 140 96C162 96 172 78 186 84C204 92 228 122 266 130C278 133 284 144 282 154H54V146Z"
        fill="#FFFFFF"
        stroke="#111113"
        strokeOpacity="0.16"
        strokeWidth="2"
      />
      <path d="M54 150H282L276 168C274 172 268 174 260 174H64C57 174 54 168 54 162V150Z" fill="#111113" />
      <path d="M132 104L214 138" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" />
      <path d="M148 86L172 100M160 82L184 96" stroke="#111113" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function ShoeVisual({
  imageUrl,
  alt,
  illustrationType = 'sneaker',
  className = '',
}: ShoeVisualProps) {
  const [hasError, setHasError] = useState(false);
  const isVector = !imageUrl || imageUrl.startsWith('vector://') || hasError;

  return (
    <div
      className={`relative overflow-hidden bg-[#EFEFEA] flex items-center justify-center ${className}`}
    >
      {isVector ? (
        <ArchitecturalShoeSvg type={illustrationType} />
      ) : (
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          loading="lazy"
        />
      )}
    </div>
  );
}
