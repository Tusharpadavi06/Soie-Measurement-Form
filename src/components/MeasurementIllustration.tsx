import { useState } from 'react';
import { Ruler } from 'lucide-react';

interface MeasurementIllustrationProps {
  src: string;
  alt: string;
  caption: string;
}

export function MeasurementIllustration({
  src,
  alt,
  caption,
}: MeasurementIllustrationProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="rounded-xl bg-white border border-stone-200 overflow-hidden flex flex-col items-center justify-center p-4 shadow-xs">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full max-w-[230px] aspect-square object-contain rounded-lg guide-bold-white"
        />
      ) : (
        <div className="w-full max-w-[230px] aspect-square rounded-lg bg-white border border-stone-200 flex flex-col items-center justify-center p-6 text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#efa4a9]/20 flex items-center justify-center text-[#2F2F2E]">
            <Ruler className="w-6 h-6" />
          </div>
          <p className="text-xs text-[#2F2F2E] leading-relaxed">{alt}</p>
        </div>
      )}
      <p className="mt-2.5 text-xs text-[#2F2F2E] text-center font-semibold">{caption}</p>
    </div>
  );
}
