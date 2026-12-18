import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

export interface ChipOption {
  label: string;
  chipBg: string;
  chipText: string;
  chipBorder: string;
}

interface MultiSelectDropdownProps {
  id: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  options: ChipOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  error?: string;
}

export function MultiSelectDropdown({
  id,
  label,
  required,
  placeholder = 'Select one or more options...',
  options,
  selected,
  onChange,
  error,
}: MultiSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const removeChip = (e: React.MouseEvent, value: string) => {
    e.stopPropagation();
    onChange(selected.filter((item) => item !== value));
  };

  const getOptionStyle = (value: string) => {
    return (
      options.find((opt) => opt.label === value) || {
        label: value,
        chipBg: 'bg-stone-100',
        chipText: 'text-stone-800',
        chipBorder: 'border-stone-300',
      }
    );
  };

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#575755] mb-1.5"
      >
        {label}
        {required && <span className="text-[#d45d66] ml-0.5">*</span>}
      </label>

      <button
        id={id}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-h-[46px] px-3.5 py-2 text-left rounded-xl border transition-all flex items-center justify-between gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#efa4a9]/35 ${
          error
            ? 'border-rose-400 bg-rose-50/40'
            : open
            ? 'border-[#efa4a9] bg-white ring-2 ring-[#efa4a9]/20'
            : 'border-stone-200/90 bg-[#FBF9F8] hover:bg-white hover:border-stone-300'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5 flex-1">
          {selected.length === 0 ? (
            <span className="text-sm text-stone-400">{placeholder}</span>
          ) : (
            selected.map((val) => {
              const style = getOptionStyle(val);
              return (
                <span
                  key={val}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${style.chipBg} ${style.chipText} ${style.chipBorder}`}
                >
                  <span>{val}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${val}`}
                    onClick={(e) => removeChip(e, val)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        removeChip(e as unknown as React.MouseEvent, val);
                      }
                    }}
                    className="hover:opacity-75 p-0.5 rounded cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </span>
                </span>
              );
            })
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute z-30 mt-1.5 w-full rounded-lg border border-stone-200 bg-white shadow-lg py-1 max-h-60 overflow-y-auto"
        >
          {options.map((opt) => {
            const isSelected = selected.includes(opt.label);
            return (
              <button
                key={opt.label}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => toggleOption(opt.label)}
                className={`w-full min-h-[44px] px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'bg-[#efa4a9]/15 text-[#2F2F2E] font-medium'
                    : 'text-[#2F2F2E] hover:bg-[#F6F2F0]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-sm border ${opt.chipBg} ${opt.chipBorder}`}
                  />
                  <span>{opt.label}</span>
                </span>
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center border ${
                    isSelected
                      ? 'bg-[#676765] border-[#676765] text-white'
                      : 'border-stone-300 bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
