import { CheckCircle2, Download, FileCheck2, Mail, RotateCcw, Sheet } from 'lucide-react';
import type { ConsultationSubmission } from '../types/consultation';
import { SoieLogo } from './SoieLogo';
import { downloadConsultationPdf } from '../utils/pdfGenerator';

interface SuccessReceiptProps {
  submission: ConsultationSubmission;
  onReset: () => void;
  onOpenSetup: () => void;
}

export function SuccessReceipt({
  submission,
  onReset,
  onOpenSetup,
}: SuccessReceiptProps) {
  const recommendedCards: { product: string; size: string }[] = [];
  if (submission.bra) {
    recommendedCards.push({ product: 'Bra', size: submission.bra.recommendedSize });
  }
  if (submission.panty) {
    recommendedCards.push({ product: 'Panty', size: submission.panty.recommendedSize });
  }
  if (submission.shapewear) {
    recommendedCards.push({
      product: 'Shapewear',
      size: submission.shapewear.recommendedSize,
    });
  }
  if (submission.swimwear) {
    recommendedCards.push({
      product: 'Swimwear',
      size: submission.swimwear.recommendedSize,
    });
  }
  if (submission.activewear) {
    recommendedCards.push({
      product: 'Activewear',
      size: submission.activewear.recommendedSize,
    });
  }
  if (submission.cycling) {
    recommendedCards.push({
      product: 'Cycling',
      size: submission.cycling.recommendedSize,
    });
  }

  return (
    <div className="w-full max-w-4xl mx-auto animate-step-in">
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
        {/* Top Banner (#efa4a9) */}
        <div className="bg-[#efa4a9] px-6 sm:px-8 py-6 text-white">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5 text-white" />
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight">
                Fit Consultation Complete
              </h1>
              <p className="text-sm sm:text-base text-white/95 mt-1">
                Consultation Successfully Recorded!
              </p>
              <p className="text-xs sm:text-sm text-white/90 mt-2 font-medium">
                Client: {submission.client.fullName} · Category:{' '}
                {submission.selectedProducts.join(' · ')}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Receipt Logo + IST Timestamp */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
            <SoieLogo variant="receipt" />
            <div className="text-xs sm:text-sm text-[#676765] tabular-nums sm:text-right">
              <div>{submission.timestampIST}</div>
              <div className="text-xs text-stone-500 mt-0.5">Ref: {submission.id}</div>
            </div>
          </div>

          {/* PDF Copy, Thank-You Email & Google Sheet Delivery Strip */}
          <div className="rounded-xl bg-[#F6F2F0] border border-stone-200/80 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#2F2F2E]">
                <Mail
                  className={`w-4 h-4 shrink-0 ${
                    submission.deliveryStatus?.emailSent ? 'text-emerald-700' : 'text-amber-600'
                  }`}
                />
                <span>
                  {submission.deliveryStatus?.emailNote ||
                    (submission.deliveryStatus?.emailSent
                      ? `Thank-you email & PDF sent to ${submission.client.email}`
                      : `PDF copy prepared for ${submission.client.email}`)}
                </span>
              </div>
              <p className="text-xs text-[#676765] flex flex-wrap items-center gap-1.5">
                <Sheet
                  className={`w-3.5 h-3.5 shrink-0 ${
                    submission.deliveryStatus?.sheetSynced ? 'text-emerald-700' : 'text-amber-600'
                  }`}
                />
                <span>
                  {submission.deliveryStatus?.sheetNote ||
                    (submission.deliveryStatus?.sheetSynced
                      ? 'Saved to Google Sheet.'
                      : 'Not synced to Google Sheet — connect your Apps Script URL in Setup.')}
                </span>
                {(!submission.deliveryStatus?.sheetSynced ||
                  !submission.deliveryStatus?.emailSent) && (
                  <button
                    type="button"
                    onClick={onOpenSetup}
                    className="underline font-semibold text-[#2F2F2E] hover:text-[#676765] ml-1"
                  >
                    Connect / Fix Sheet &amp; Email
                  </button>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => downloadConsultationPdf(submission)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-[#2F2F2E] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-[#676765]" />
              <span>Download PDF Copy</span>
            </button>
          </div>

          {/* Your Fit Size Recommendations */}
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2F2F2E]">
              Your Fit Size Recommendations
            </h2>
            <p className="text-sm text-[#676765] mt-1">
              Based on your input, we provide your ideal sizes as follows.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {recommendedCards.map((card) => (
                <div
                  key={card.product}
                  className="bg-[#676765] border border-[#555553] rounded-xl px-5 py-5 text-center text-white"
                >
                  <div className="text-xs font-medium text-[#efa4a9] tracking-wide">
                    {card.product}
                  </div>
                  <div className="font-sans-clean text-3xl font-bold mt-1.5 tabular-nums tracking-tight">
                    {card.size}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Product Fit Details Breakdown */}
          <div className="space-y-5">
            <h3 className="text-base font-semibold text-[#2F2F2E]">
              Consultation Details Breakdown
            </h3>

            <div className="grid grid-cols-1 gap-4">
              <div className="rounded-xl border border-stone-200 bg-[#F6F2F0]/50 p-5">
                <div className="text-sm font-semibold text-[#2F2F2E] mb-3">
                  Client Information
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-[#676765]">Full Name</dt>
                    <dd className="font-medium text-[#2F2F2E] mt-0.5">
                      {submission.client.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#676765]">Contact Number</dt>
                    <dd className="font-medium text-[#2F2F2E] mt-0.5 tabular-nums">
                      {submission.client.contactNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#676765]">Email ID</dt>
                    <dd className="font-medium text-[#2F2F2E] mt-0.5 break-all">
                      {submission.client.email}
                    </dd>
                  </div>
                </dl>
              </div>

              {submission.bra && (
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-200/80">
                    <span className="text-sm font-semibold text-[#2F2F2E]">
                      Section 1 · Bra Fit Details
                    </span>
                    <span className="text-sm font-sans-clean font-bold text-[#676765] tabular-nums">
                      SOIE Size: {submission.bra.recommendedSize}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-[#676765]">Current Bra Size</dt>
                      <dd className="font-medium mt-0.5">{submission.bra.currentSize || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Brands Used</dt>
                      <dd className="font-medium mt-0.5">{submission.bra.brandsUsed || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Style Number</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.bra.styleNumber || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Bra Type</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.bra.braTypes.length > 0
                          ? submission.bra.braTypes.join(', ')
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Padding &amp; Wire</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.bra.padding || '—'} · {submission.bra.wire || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Measurements</dt>
                      <dd className="font-medium mt-0.5 tabular-nums">
                        Underbust {submission.bra.underbustRange} cm · Overbust{' '}
                        {submission.bra.overbustRange} cm
                      </dd>
                    </div>
                    {submission.bra.preference && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-xs text-[#676765]">Preference</dt>
                        <dd className="font-medium mt-0.5">{submission.bra.preference}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {submission.panty && (
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-200/80">
                    <span className="text-sm font-semibold text-[#2F2F2E]">
                      Section 2 · Panty Fit Details
                    </span>
                    <span className="text-sm font-sans-clean font-bold text-[#676765] tabular-nums">
                      SOIE Size: {submission.panty.recommendedSize}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-[#676765]">Current Panty Size</dt>
                      <dd className="font-medium mt-0.5">{submission.panty.currentSize}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Brands Used</dt>
                      <dd className="font-medium mt-0.5">{submission.panty.brandsUsed}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Style Number</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.panty.styleNumber || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Panty Type</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.panty.pantyTypes.join(', ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Rise</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.panty.rises.join(', ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">To Fit Hip (Cm)</dt>
                      <dd className="font-medium mt-0.5 tabular-nums">
                        {submission.panty.hipRange} cm
                      </dd>
                    </div>
                    {submission.panty.preference && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-xs text-[#676765]">Preference</dt>
                        <dd className="font-medium mt-0.5">{submission.panty.preference}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {submission.shapewear && (
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-200/80">
                    <span className="text-sm font-semibold text-[#2F2F2E]">
                      Section 3 · Shapewear Fit Details
                    </span>
                    <span className="text-sm font-sans-clean font-bold text-[#676765] tabular-nums">
                      SOIE Size: {submission.shapewear.recommendedSize}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-[#676765]">Current Shapewear Size</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.shapewear.currentSize}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Brands Used</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.shapewear.brandsUsed}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Style Number</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.shapewear.styleNumber || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Type</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.shapewear.shapewearTypes.join(', ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">To Fit Hip (cm)</dt>
                      <dd className="font-medium mt-0.5 tabular-nums">
                        {submission.shapewear.hipRange} cm
                      </dd>
                    </div>
                    {submission.shapewear.preference && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-xs text-[#676765]">Preference</dt>
                        <dd className="font-medium mt-0.5">
                          {submission.shapewear.preference}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {submission.swimwear && (
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-200/80">
                    <span className="text-sm font-semibold text-[#2F2F2E]">
                      Section 4 · Swimwear Fit Details
                    </span>
                    <span className="text-sm font-sans-clean font-bold text-[#676765] tabular-nums">
                      SOIE Size: {submission.swimwear.recommendedSize}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-[#676765]">Current Swimwear Size</dt>
                      <dd className="font-medium mt-0.5">{submission.swimwear.currentSize}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Brands Used</dt>
                      <dd className="font-medium mt-0.5">{submission.swimwear.brandsUsed}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Style Number</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.swimwear.styleNumber || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Swimwear Type</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.swimwear.swimwearTypes.join(', ') || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Measurement Range</dt>
                      <dd className="font-medium mt-0.5 tabular-nums">
                        {submission.swimwear.measurementRange} cm
                      </dd>
                    </div>
                    {submission.swimwear.preference && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-xs text-[#676765]">Preference</dt>
                        <dd className="font-medium mt-0.5">{submission.swimwear.preference}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {submission.activewear && (
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-200/80">
                    <span className="text-sm font-semibold text-[#2F2F2E]">
                      Section 5 · Activewear Fit Details
                    </span>
                    <span className="text-sm font-sans-clean font-bold text-[#676765] tabular-nums">
                      SOIE Size: {submission.activewear.recommendedSize}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-[#676765]">Current Activewear Size</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.activewear.currentSize || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Brands Used</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.activewear.brandsUsed || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Style Number</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.activewear.styleNumber || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Activewear Type</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.activewear.activewearTypes.join(', ') || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Measurement Range</dt>
                      <dd className="font-medium mt-0.5 tabular-nums">
                        {submission.activewear.measurementRange} cm
                      </dd>
                    </div>
                    {submission.activewear.preference && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-xs text-[#676765]">Preference</dt>
                        <dd className="font-medium mt-0.5">{submission.activewear.preference}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {submission.cycling && (
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-200/80">
                    <span className="text-sm font-semibold text-[#2F2F2E]">
                      Section 6 · Cycling Fit Details
                    </span>
                    <span className="text-sm font-sans-clean font-bold text-[#676765] tabular-nums">
                      SOIE Size: {submission.cycling.recommendedSize}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-[#676765]">Current Cycling Size</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.cycling.currentSize || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Brands Used</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.cycling.brandsUsed || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Style Number</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.cycling.styleNumber || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Cycling Apparel Type</dt>
                      <dd className="font-medium mt-0.5">
                        {submission.cycling.cyclingTypes.join(', ') || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#676765]">Measurement Range</dt>
                      <dd className="font-medium mt-0.5 tabular-nums">
                        {submission.cycling.measurementRange} cm
                      </dd>
                    </div>
                    {submission.cycling.preference && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-xs text-[#676765]">Preference</dt>
                        <dd className="font-medium mt-0.5">{submission.cycling.preference}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              <div className="rounded-xl border border-stone-200 bg-[#F6F2F0]/40 px-5 py-3.5 flex items-center gap-2.5 text-sm">
                <FileCheck2 className="w-4 h-4 text-[#676765] shrink-0" />
                <span className="text-[#676765]">Fitting Session Sample Interest:</span>
                <span className="font-medium text-[#2F2F2E]">
                  {submission.sampleInterests.length > 0
                    ? submission.sampleInterests.join(', ')
                    : 'Not selected'}
                </span>
              </div>
            </div>
          </div>

          {/* Reset Button (#676765) */}
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={onReset}
              className="min-h-[48px] px-7 py-3 rounded-xl bg-[#676765] hover:bg-[#575755] border border-[#555553] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Submit Another Consultation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
