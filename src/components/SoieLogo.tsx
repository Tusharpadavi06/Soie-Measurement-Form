import { useState } from 'react';
import { BRAND_ASSETS } from '../data/sizingData';

interface LogoProps {
  variant?: 'header' | 'receipt';
  className?: string;
}

export function SoieLogo({ variant = 'header', className = '' }: LogoProps) {
  const primary =
    variant === 'header' ? BRAND_ASSETS.headerLogoPrimary : BRAND_ASSETS.receiptLogoPrimary;
  const fallback =
    variant === 'header' ? BRAND_ASSETS.headerLogoFallback : BRAND_ASSETS.receiptLogoFallback;

  const [src, setSrc] = useState<string>(primary);
  const [failedAll, setFailedAll] = useState(false);

  const handleError = () => {
    if (src === primary) {
      setSrc(fallback);
    } else {
      setFailedAll(true);
    }
  };

  if (failedAll) {
    return (
      <span
        className={`font-editorial font-semibold tracking-[0.28em] select-none ${
          variant === 'header' ? 'text-4xl sm:text-5xl text-white' : 'text-3xl text-[#2F2F2E]'
        } ${className}`}
      >
        SOIE
      </span>
    );
  }

  return (
    <img
      src={src}
      alt="SOIE"
      referrerPolicy="no-referrer"
      onError={handleError}
      className={
        variant === 'header'
          ? `h-14 sm:h-16 w-auto mx-auto object-contain select-none ${className}`
          : `h-11 sm:h-12 w-auto object-contain select-none ${className}`
      }
    />
  );
}
