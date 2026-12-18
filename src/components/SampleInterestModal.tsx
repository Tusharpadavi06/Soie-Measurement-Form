import { useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { SAMPLE_OPTIONS } from '../data/sizingData';

interface SampleInterestModalProps {
  isOpen: boolean;
  clientName: string;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirmSave: (selectedSamples: string[]) => void;
}

export function SampleInterestModal({
  isOpen,
  clientName,
  isSubmitting,
  onClose,
  onConfirmSave,
}: SampleInterestModalProps) {
  const [selectedSamples, setSelectedSamples] = useState<string[]>([]);

  if (!isOpen) return null;

  const allSelected = selectedSamples.length === SAMPLE_OPTIONS.length;

  const toggleSample = (id: string) => {
    setSelectedSamples((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedSamples([]);
    } else {
      setSelectedSamples(SAMPLE_OPTIONS.map((o) => o.id));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden border border-stone-200 animate-step-in">
        {/* Modal Header (#efa4a9) */}
        <div className="bg-[#efa4a9] px-6 py-5 text-white relative">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="absolute top-4 right-4 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-white/90 hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h3 id="sample-modal-title" className="font-editorial text-2xl sm:text-3xl font-semibold pr-8">
            Thank you for your response!
          </h3>
          <p className="text-sm text-white/95 mt-1">
            Your response is very valuable to us.
          </p>
          <p className="text-xs font-medium text-white/90 mt-2">
            Client: {clientName}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <p className="text-sm sm:text-base text-[#2F2F2E] leading-relaxed">
            If you&apos;re interested in participating in our product fitting sessions, please select the product you would be interested in trying.
          </p>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#676765]">
              Optional sample selection
            </span>
            <button
              type="button"
              onClick={toggleSelectAll}
              className="min-h-[36px] px-3 py-1 text-xs font-semibold text-[#676765] hover:text-[#2F2F2E] border border-stone-300 rounded-md hover:bg-[#F6F2F0] transition-colors whitespace-nowrap"
            >
              {allSelected ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SAMPLE_OPTIONS.map((option) => {
              const checked = selectedSamples.includes(option.id);
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => toggleSample(option.id)}
                  className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                    checked
                      ? 'border-[#e59298] bg-[#efa4a9]/12 text-[#2F2F2E]'
                      : 'border-stone-200 bg-white hover:bg-[#F6F2F0] text-[#2F2F2E]'
                  }`}
                >
                  <span className="text-sm font-medium">{option.label}</span>
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${
                      checked
                        ? 'bg-[#676765] border-[#676765] text-white'
                        : 'border-stone-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[48px] px-5 py-2.5 rounded-xl border border-stone-300 text-sm font-medium text-[#676765] hover:bg-[#F6F2F0] transition-colors whitespace-nowrap"
            >
              Back
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onConfirmSave(selectedSamples)}
              className="flex-1 min-h-[48px] px-6 py-2.5 rounded-xl bg-[#676765] hover:bg-[#575755] border border-[#555553] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-70 whitespace-nowrap"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Consultation &amp; Generating PDF...</span>
                </>
              ) : (
                <span>Final Submission &amp; Save</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
