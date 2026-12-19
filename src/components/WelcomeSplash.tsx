import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS } from '../data/sizingData';

interface WelcomeSplashProps {
  onGetStarted: () => void;
}

export function WelcomeSplash({ onGetStarted }: WelcomeSplashProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#efa4a9]/35 flex flex-col justify-between overflow-y-auto no-scrollbar">
      {/* Top Centered Tagline matching reference mood */}
      <header className="pt-6 pb-3 px-4 text-center">
        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#2F2F2E] text-balance leading-tight">
          Fit <span className="italic font-medium text-[#c8666e]">Anywhere</span>{' '}
          <span className="font-normal text-[#676765] mx-0.5">=</span> Feel{' '}
          <span className="italic font-medium text-[#c8666e]">Good</span>
        </h1>
      </header>

      {/* Main Showcase Card: Full-bleed portrait style on mobile, balanced 2-col editorial frame on desktop */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pb-6 flex items-center justify-center">
        <div className="w-full max-w-md md:max-w-4xl bg-white rounded-3xl shadow-xl overflow-hidden border border-white/80 grid grid-cols-1 md:grid-cols-12 md:items-stretch">
          {/* Portrait Image Panel */}
          <div className="md:col-span-7 relative min-h-[500px] sm:min-h-[560px] bg-stone-200">
            {!imgFailed ? (
              <img
                src={BRAND_ASSETS.welcomeHero}
                alt="SOIE Fit & Size Calculator editorial portrait"
                loading="eager"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-top absolute inset-0"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#efa4a9]/40 to-[#F6F2F0] absolute inset-0" />
            )}

            {/* Contrast Scrim for crisp white logo & mobile CTA */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15" />

            {/* Overlaid Bold White SOIE Logo + Mobile CTA */}
            <div className="relative z-10 h-full min-h-[500px] sm:min-h-[560px] p-6 sm:p-8 flex flex-col justify-end items-center text-center">
              <div className="w-full flex flex-col items-center justify-center">
                <span className="font-editorial font-bold text-5xl sm:text-6xl tracking-[0.28em] pl-[0.28em] text-white leading-none select-none drop-shadow-[0_3px_16px_rgba(0,0,0,0.5)]">
                  SOIE
                </span>
                <p className="mt-2.5 text-sm sm:text-base font-semibold tracking-wide text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
                  Fit &amp; Size Calculator
                </p>
              </div>

              {/* Mobile primary CTA right on photo (matches reference screen) */}
              <div className="w-full mt-6 md:hidden">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-[#efa4a9] hover:bg-[#e79298] border border-[#e59298] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-lg transition-colors"
                >
                  <span>Let&apos;s Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Action Panel */}
          <div className="hidden md:flex md:col-span-5 bg-white p-8 lg:p-10 flex-col justify-between">
            <div className="space-y-4">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#676765]">
                SOIE Fit Studio
              </div>
              <h2 className="font-editorial text-3xl lg:text-4xl font-semibold text-[#2F2F2E] leading-tight text-balance">
                Discover Your Exact SOIE Size
              </h2>
              <p className="text-sm text-[#676765] leading-relaxed">
                Select from Bra, Panty, Shapewear, Swimwear, Activewear, and Cycling to get
                precision size recommendations, alternate fit options, and a downloadable PDF
                consultation record.
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t border-stone-100">
              <button
                type="button"
                onClick={onGetStarted}
                className="w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-[#efa4a9] hover:bg-[#e79298] border border-[#e59298] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <span>Let&apos;s Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-xs text-[#676765] text-center">
                Guided measurements · Instant size chart match
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Compact Bottom Footer */}
      <footer className="w-full px-4 py-3 text-center space-y-0.5 text-xs text-[#676765]">
        <div className="font-semibold tracking-[0.2em] text-[#2F2F2E]">SOIE</div>
        <div>Official Intimate Wear Fit &amp; Size Consultation</div>
        <div>© {new Date().getFullYear()} SOIE · All rights reserved</div>
      </footer>
    </div>
  );
}
