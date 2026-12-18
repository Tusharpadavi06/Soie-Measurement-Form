import { useState } from 'react';
import { Eye, Ruler } from 'lucide-react';
import type { ProductCategory } from '../types/consultation';
import { BRAND_ASSETS } from '../data/sizingData';
import { formatMeasurementDisplay, type MeasurementUnit } from '../utils/sizeCalculator';

interface InteractiveBodyDiagramProps {
  activeCategory: ProductCategory;
  unit: MeasurementUnit;
  underbustCm: number;
  overbustCm: number;
  hipCm: number;
  focusZone: 'underbust' | 'overbust' | 'hip';
}

const GUIDE_BY_CATEGORY: Record<ProductCategory, { src: string; alt: string; title: string }> = {
  Bra: {
    src: BRAND_ASSETS.guideBraUnderbust,
    alt: 'SOIE Underbust and Overbust measuring guide',
    title: 'Bra Measuring Guide',
  },
  Panty: {
    src: BRAND_ASSETS.guidePantyHip,
    alt: 'SOIE Hip measuring guide for Panty sizing',
    title: 'Hip Measuring Guide',
  },
  Shapewear: {
    src: BRAND_ASSETS.guideShapewearHip,
    alt: 'SOIE Compression Hip measuring guide',
    title: 'Compression Fit Guide',
  },
  Swimwear: {
    src: BRAND_ASSETS.guideSwimwear,
    alt: 'SOIE Swimwear body measurement guide',
    title: 'Swimwear Fit Guide',
  },
  Activewear: {
    src: BRAND_ASSETS.guideActivewear,
    alt: 'SOIE Activewear hip and fit measurement guide',
    title: 'Activewear Fit Guide',
  },
  Cycling: {
    src: BRAND_ASSETS.guideCycling,
    alt: 'SOIE Cycling fit measurement guide',
    title: 'Cycling Fit Guide',
  },
};

export function InteractiveBodyDiagram({
  activeCategory,
  unit,
  underbustCm,
  overbustCm,
  hipCm,
  focusZone,
}: InteractiveBodyDiagramProps) {
  const [showPhotoGuide, setShowPhotoGuide] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const isBra = activeCategory === 'Bra';
  const guide =
    isBra && focusZone === 'overbust'
      ? {
          src: BRAND_ASSETS.guideBraOverbust,
          alt: 'SOIE Overbust measuring guide around fullest apex',
          title: 'Overbust Guide',
        }
      : GUIDE_BY_CATEGORY[activeCategory];

  const overbustActive = isBra && focusZone === 'overbust';
  const underbustActive = isBra && focusZone === 'underbust';
  const hipActive = !isBra;

  return (
    <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-stone-100 flex items-center justify-between gap-2 bg-[#F6F2F0]/40">
        <span className="text-xs font-semibold text-[#2F2F2E] flex items-center gap-1.5">
          <Ruler className="w-3.5 h-3.5 text-[#676765]" />
          <span>{showPhotoGuide ? guide.title : 'Live Measurement Map'}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            setImgFailed(false);
            setShowPhotoGuide((prev) => !prev);
          }}
          className="text-xs font-medium text-[#676765] hover:text-[#2F2F2E] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{showPhotoGuide ? 'Body Map' : 'Photo Guide'}</span>
        </button>
      </div>

      {showPhotoGuide && !imgFailed ? (
        <div className="bg-white p-3 flex flex-col items-center justify-center min-h-[250px]">
          <img
            src={guide.src}
            alt={guide.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full max-h-[235px] object-contain guide-bold-white"
          />
        </div>
      ) : (
        <div className="bg-white px-3 py-4 flex items-center justify-center">
          <svg
            viewBox="0 0 320 265"
            className="w-full max-w-[310px] h-auto select-none"
            role="img"
            aria-label="Anatomical body measurement diagram showing Overbust, Underbust, and Hips"
          >
            {/* Clean bold black torso & hip contour on pure white */}
            {/* Neck & Shoulders */}
            <path
              d="M92 22V38C92 43 72 48 56 58C45 65 40 82 37 110L33 150"
              stroke="#1f1f1e"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M128 22V38C128 43 148 48 164 58C175 65 180 82 183 110L187 150"
              stroke="#1f1f1e"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />

            {/* Torso Sides & Hips */}
            <path
              d="M65 88C66 105 70 122 73 142C75 154 63 172 58 192C54 210 56 232 63 252"
              stroke="#1f1f1e"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M155 88C154 105 150 122 147 142C145 154 157 172 162 192C166 210 164 232 157 252"
              stroke="#1f1f1e"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />

            {/* Inner Thighs */}
            <path
              d="M110 218V252M103 218C101 230 98 242 96 252M117 218C119 230 122 242 124 252"
              stroke="#1f1f1e"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />

            {/* Bra & Brief Silhouette Outlines */}
            <path
              d="M84 52L78 88M136 52L142 88"
              stroke="#676765"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M67 96C70 112 87 118 110 107C133 118 150 112 153 96"
              stroke="#1f1f1e"
              strokeWidth="1.7"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M65 170C84 176 136 176 155 170C147 188 128 205 110 214C92 205 73 188 65 170Z"
              stroke="#1f1f1e"
              strokeWidth="1.6"
              strokeLinejoin="round"
              fill="none"
            />

            {/* 1. Full Bust / Overbust Tape Line */}
            <path
              d="M65 98C86 105 134 105 155 98"
              stroke={overbustActive ? '#e59298' : isBra ? '#676765' : '#b8b5b2'}
              strokeWidth={overbustActive ? '3.4' : '2'}
              strokeLinecap="round"
              fill="none"
            />
            <line
              x1="155"
              y1="98"
              x2="206"
              y2="82"
              stroke={overbustActive ? '#e59298' : '#7a7875'}
              strokeWidth={overbustActive ? '1.8' : '1.1'}
              strokeDasharray={overbustActive ? undefined : '3 2'}
            />
            <circle
              cx="155"
              cy="98"
              r={overbustActive ? '4' : '2.8'}
              fill={overbustActive ? '#efa4a9' : '#676765'}
            />
            <text
              x="212"
              y="79"
              className="text-[11px] font-semibold"
              fill={overbustActive ? '#2F2F2E' : '#676765'}
            >
              Full Bust
            </text>
            <text
              x="212"
              y="92"
              className="text-[10.5px] font-bold"
              fill={overbustActive ? '#d46a72' : '#7a7875'}
            >
              {isBra ? formatMeasurementDisplay(overbustCm, unit) : 'Cup Apex'}
            </text>

            {/* 2. Underbust Tape Line */}
            <path
              d="M68 117C89 123 131 123 152 117"
              stroke={underbustActive ? '#e59298' : isBra ? '#676765' : '#b8b5b2'}
              strokeWidth={underbustActive ? '3.4' : '2'}
              strokeLinecap="round"
              fill="none"
            />
            <line
              x1="152"
              y1="117"
              x2="206"
              y2="122"
              stroke={underbustActive ? '#e59298' : '#7a7875'}
              strokeWidth={underbustActive ? '1.8' : '1.1'}
              strokeDasharray={underbustActive ? undefined : '3 2'}
            />
            <circle
              cx="152"
              cy="117"
              r={underbustActive ? '4' : '2.8'}
              fill={underbustActive ? '#efa4a9' : '#676765'}
            />
            <text
              x="212"
              y="120"
              className="text-[11px] font-semibold"
              fill={underbustActive ? '#2F2F2E' : '#676765'}
            >
              Underbust
            </text>
            <text
              x="212"
              y="133"
              className="text-[10.5px] font-bold"
              fill={underbustActive ? '#d46a72' : '#7a7875'}
            >
              {isBra ? formatMeasurementDisplay(underbustCm, unit) : 'Band Line'}
            </text>

            {/* 3. Hips Tape Line */}
            <path
              d="M59 188C84 196 136 196 161 188"
              stroke={hipActive ? '#e59298' : '#b8b5b2'}
              strokeWidth={hipActive ? '3.6' : '2'}
              strokeLinecap="round"
              fill="none"
            />
            <line
              x1="161"
              y1="188"
              x2="206"
              y2="188"
              stroke={hipActive ? '#e59298' : '#7a7875'}
              strokeWidth={hipActive ? '1.8' : '1.1'}
              strokeDasharray={hipActive ? undefined : '3 2'}
            />
            <circle
              cx="161"
              cy="188"
              r={hipActive ? '4.2' : '2.8'}
              fill={hipActive ? '#efa4a9' : '#676765'}
            />
            <text
              x="212"
              y="185"
              className="text-[11px] font-semibold"
              fill={hipActive ? '#2F2F2E' : '#676765'}
            >
              Fullest Hips
            </text>
            <text
              x="212"
              y="198"
              className="text-[10.5px] font-bold"
              fill={hipActive ? '#d46a72' : '#7a7875'}
            >
              {hipActive ? formatMeasurementDisplay(hipCm, unit) : 'Hip Line'}
            </text>
          </svg>
        </div>
      )}
    </div>
  );
}
