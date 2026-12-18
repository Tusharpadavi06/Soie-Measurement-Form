import { useState } from 'react';
import { Ruler } from 'lucide-react';
import type { ProductCategory } from '../types/consultation';
import { BRAND_ASSETS } from '../data/sizingData';

interface CategoryGuideCardProps {
  activeCategory: ProductCategory;
  braFocusZone: 'underbust' | 'overbust';
  onChangeBraZone?: (zone: 'underbust' | 'overbust') => void;
}

const GUIDE_CONFIG: Record<ProductCategory, { src: string; alt: string; title: string; subtitle: string }> = {
  Bra: {
    src: BRAND_ASSETS.guideBraUnderbust,
    alt: 'SOIE Underbust measuring guide directly under the bust band',
    title: 'Underbust Measuring Guide',
    subtitle: 'Wrap tape snug directly under bust band',
  },
  Panty: {
    src: BRAND_ASSETS.guidePantyHip,
    alt: 'SOIE Hip measuring guide around widest hip line',
    title: 'Hip Measuring Guide',
    subtitle: 'Measure around widest hip line',
  },
  Shapewear: {
    src: BRAND_ASSETS.guideShapewearHip,
    alt: 'SOIE Compression Fit Guide around widest hip line',
    title: 'Compression Fit Guide',
    subtitle: 'Measure snugly around widest hip line',
  },
  Swimwear: {
    src: BRAND_ASSETS.guideSwimwear,
    alt: 'SOIE Swimwear body measurement guide',
    title: 'Swimwear Fit Guide',
    subtitle: 'Measure around fullest hip & torso line',
  },
  Activewear: {
    src: BRAND_ASSETS.guideActivewear,
    alt: 'SOIE Activewear fit measurement guide',
    title: 'Activewear Fit Guide',
    subtitle: 'Measure around fullest hip line',
  },
  Cycling: {
    src: BRAND_ASSETS.guideCycling,
    alt: 'SOIE Cycling compression fit measurement guide',
    title: 'Cycling Fit Guide',
    subtitle: 'Measure snugly around fullest hip & thigh',
  },
};

export function CategoryGuideCard({
  activeCategory,
  braFocusZone,
  onChangeBraZone,
}: CategoryGuideCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const isBraOverbust = activeCategory === 'Bra' && braFocusZone === 'overbust';
  const guide = isBraOverbust
    ? {
        src: BRAND_ASSETS.guideBraOverbust,
        alt: 'SOIE Overbust measuring guide around fullest apex of the breast',
        title: 'Overbust Measuring Guide',
        subtitle: 'Measure around fullest apex of breast',
      }
    : GUIDE_CONFIG[activeCategory];

  return (
    <div className="rounded-3xl border border-stone-200/80 bg-white overflow-hidden shadow-[0_2px_20px_-6px_rgba(47,47,46,0.06)]">
      <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#575755] truncate">
          {guide.title}
        </span>
        {activeCategory === 'Bra' && onChangeBraZone && (
          <div className="inline-flex rounded-lg bg-[#F6F2F0] p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setImgFailed(false);
                onChangeBraZone('underbust');
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                braFocusZone === 'underbust'
                  ? 'bg-white text-[#2F2F2E] shadow-xs'
                  : 'text-[#676765] hover:text-[#2F2F2E]'
              }`}
            >
              Underbust
            </button>
            <button
              type="button"
              onClick={() => {
                setImgFailed(false);
                onChangeBraZone('overbust');
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                braFocusZone === 'overbust'
                  ? 'bg-white text-[#2F2F2E] shadow-xs'
                  : 'text-[#676765] hover:text-[#2F2F2E]'
              }`}
            >
              Overbust
            </button>
          </div>
        )}
      </div>

      <div className="bg-white px-4 py-4 flex flex-col items-center justify-center">
        {!imgFailed ? (
          <img
            key={guide.src}
            src={guide.src}
            alt={guide.alt}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full max-w-[230px] aspect-square object-contain rounded-xl guide-bold-white"
          />
        ) : (
          <div className="w-full max-w-[230px] aspect-square rounded-xl bg-[#F6F2F0]/50 flex flex-col items-center justify-center p-5 text-center gap-2">
            <Ruler className="w-6 h-6 text-[#676765]" />
            <p className="text-xs text-[#676765]">{guide.alt}</p>
          </div>
        )}
        <p className="mt-2.5 text-xs font-medium text-[#676765] text-center">
          {guide.subtitle}
        </p>
      </div>
    </div>
  );
}
