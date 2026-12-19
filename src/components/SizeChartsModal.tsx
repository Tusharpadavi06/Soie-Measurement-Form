import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { ProductCategory } from '../types/consultation';
import {
  ACTIVEWEAR_SIZE_OPTIONS,
  CYCLING_SIZE_OPTIONS,
  PANTY_HIP_OPTIONS,
  SHAPEWEAR_HIP_OPTIONS,
  SWIMWEAR_SIZE_OPTIONS,
  UNDERBUST_OPTIONS,
  getOverbustOptionsForBand,
} from '../data/sizingData';

interface SizeChartsModalProps {
  isOpen: boolean;
  initialCategory: ProductCategory;
  activeSizes: Partial<Record<ProductCategory, string>>;
  onClose: () => void;
}

const CHART_TABS: ProductCategory[] = [
  'Bra',
  'Panty',
  'Shapewear',
  'Swimwear',
  'Activewear',
  'Cycling',
];

export function SizeChartsModal({
  isOpen,
  initialCategory,
  activeSizes,
  onClose,
}: SizeChartsModalProps) {
  const [tab, setTab] = useState<ProductCategory>(initialCategory);

  useEffect(() => {
    if (isOpen) {
      setTab(initialCategory);
    }
  }, [isOpen, initialCategory]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-charts-title"
    >
      <div className="bg-white w-full max-w-3xl rounded-2xl border border-stone-200 shadow-xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="bg-[#efa4a9] px-5 py-4 flex items-center justify-between text-white">
          <div>
            <h2 id="size-charts-title" className="text-base sm:text-lg font-bold">
              SOIE Official Size Charts
            </h2>
            <p className="text-xs text-white/90">
              All measurements in centimetres (cm) matching SOIE fit standards
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size charts"
            className="w-9 h-9 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-stone-200 bg-[#F6F2F0]/60 flex items-center gap-1.5 overflow-x-auto">
          {CHART_TABS.map((item) => {
            const active = tab === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#676765] text-white'
                    : 'bg-white text-[#676765] hover:text-[#2F2F2E] border border-stone-200'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {tab === 'Bra' && (
            <div className="space-y-4">
              <p className="text-xs text-[#676765]">
                Step 1 determines your Band Size from Underbust (cm). Step 2 matches your Overbust (cm) across Cups B to F.
              </p>
              <div className="overflow-x-auto border border-stone-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#F6F2F0] text-[#2F2F2E] border-b border-stone-200">
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Underbust (cm)</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Band</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">B Cup</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">C Cup</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">D Cup</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">DD Cup</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">E Cup</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">F Cup</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 tabular-nums">
                    {UNDERBUST_OPTIONS.map((row) => {
                      const cups = getOverbustOptionsForBand(row.band);
                      const highlightedBand = activeSizes.Bra?.startsWith(String(row.band));
                      return (
                        <tr
                          key={row.band}
                          className={highlightedBand ? 'bg-[#efa4a9]/15 font-medium' : 'bg-white'}
                        >
                          <td className="px-3 py-2.5 font-semibold text-[#2F2F2E] whitespace-nowrap">
                            {row.range}
                          </td>
                          <td className="px-3 py-2.5 font-bold text-[#676765]">{row.band}</td>
                          {cups.map((c) => {
                            const isExact = activeSizes.Bra === `${row.band}${c.cup}`;
                            return (
                              <td
                                key={c.cup}
                                className={`px-3 py-2.5 whitespace-nowrap ${
                                  isExact
                                    ? 'bg-[#efa4a9] text-white font-bold'
                                    : 'text-[#676765]'
                                }`}
                              >
                                {c.range}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab !== 'Bra' && (
            <div className="space-y-3">
              <p className="text-xs text-[#676765]">
                {tab === 'Cycling'
                  ? 'Measure your natural waist and fullest hip line in centimetres (cm) to find your SOIE Cycling size.'
                  : `Wrap measuring tape around the fullest hip line in centimetres (cm) to find your SOIE ${tab} size.`}
              </p>
              <div className="overflow-x-auto border border-stone-200 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F6F2F0] text-[#2F2F2E] border-b border-stone-200">
                      <th className="px-4 py-3 font-semibold">SOIE Size</th>
                      {tab === 'Cycling' && (
                        <th className="px-4 py-3 font-semibold">Waist (cm)</th>
                      )}
                      <th className="px-4 py-3 font-semibold">
                        {tab === 'Cycling' ? 'Fit Hip (cm)' : 'Measurement Range (cm)'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 tabular-nums">
                    {(tab === 'Panty'
                      ? PANTY_HIP_OPTIONS
                      : tab === 'Shapewear'
                        ? SHAPEWEAR_HIP_OPTIONS
                        : tab === 'Swimwear'
                          ? SWIMWEAR_SIZE_OPTIONS
                          : tab === 'Activewear'
                            ? ACTIVEWEAR_SIZE_OPTIONS
                            : CYCLING_SIZE_OPTIONS
                    ).map((opt) => {
                      const isMatch = activeSizes[tab] === opt.size;
                      return (
                        <tr
                          key={opt.range}
                          className={isMatch ? 'bg-[#efa4a9]/20 font-semibold' : 'bg-white'}
                        >
                          <td className="px-4 py-2.5 text-[#2F2F2E] font-bold">{opt.size}</td>
                          {tab === 'Cycling' && (
                            <td className="px-4 py-2.5 text-[#676765]">
                              {opt.waistCm ? `${opt.waistCm} cm` : '—'}
                            </td>
                          )}
                          <td className="px-4 py-2.5 text-[#676765]">{opt.range} cm</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-stone-200 bg-[#F6F2F0]/40 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-[#676765] hover:bg-[#575755] text-white text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
