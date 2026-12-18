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
    <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-stone-100 bg-[#F6F2F0]/50 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#2F2F2E] truncate">{guide.title}</span>
        {activeCategory === 'Bra' && onChangeBraZone && (
          <div className="inline-flex rounded-md bg-white border border-stone-200 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setImgFailed(false);
                onChangeBraZone('underbust');
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                braFocusZone === 'underbust'
                  ? 'bg-[#676765] text-white'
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
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                braFocusZone === 'overbust'
                  ? 'bg-[#676765] text-white'
                  : 'text-[#676765] hover:text-[#2F2F2E]'
              }`}
            >
              Overbust
            </button>
          </div>
        )}
      </div>

      <div className="bg-white p-3 flex flex-col items-center justify-center">
        {!imgFailed ? (
          <img
            key={guide.src}
            src={guide.src}
            alt={guide.alt}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full max-w-[240px] aspect-square object-contain rounded-lg guide-bold-white"
          />
        ) : (
          <div className="w-full max-w-[240px] aspect-square rounded-lg bg-[#F6F2F0]/40 border border-stone-200 flex flex-col items-center justify-center p-5 text-center gap-2">
            <Ruler className="w-6 h-6 text-[#676765]" />
            <p className="text-xs text-[#676765]">{guide.alt}</p>
          </div>
        )}
        <p className="mt-2 text-[11px] font-medium text-[#676765] text-center">
          {guide.subtitle}
        </p>
      </div>
    </div>
  );
}
