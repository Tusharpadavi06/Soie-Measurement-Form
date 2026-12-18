import { useMemo, useState } from 'react';
import { Download, FileText, Search, Trash2, X } from 'lucide-react';
import type { ConsultationSubmission } from '../types/consultation';
import { STORAGE_KEY_SUBMISSIONS } from '../data/sizingData';
import { downloadConsultationPdf } from '../utils/pdfGenerator';

interface RecordsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  records: ConsultationSubmission[];
  onClearRecords: () => void;
}

export function RecordsDrawer({
  isOpen,
  onClose,
  records,
  onClearRecords,
}: RecordsDrawerProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.client.fullName.toLowerCase().includes(q) ||
        r.client.email.toLowerCase().includes(q) ||
        r.selectedProducts.some((p) => p.toLowerCase().includes(q)) ||
        r.id.toLowerCase().includes(q)
    );
  }, [records, query]);

  if (!isOpen) return null;

  const handleExportCsv = () => {
    if (records.length === 0) return;
    const headers = [
      'Timestamp IST',
      'ID',
      'Name',
      'Contact',
      'Email',
      'Products',
      'Bra Size',
      'Panty Size',
      'Shapewear Size',
      'Swimwear Size',
      'Activewear Size',
      'Cycling Size',
      'Samples',
    ];
    const rows = records.map((item) => [
      item.timestampIST,
      item.id,
      item.client.fullName,
      item.client.contactNumber,
      item.client.email,
      item.selectedProducts.join(' | '),
      item.bra?.recommendedSize || '',
      item.panty?.recommendedSize || '',
      item.shapewear?.recommendedSize || '',
      item.swimwear?.recommendedSize || '',
      item.activewear?.recommendedSize || '',
      item.cycling?.recommendedSize || '',
      item.sampleInterests.join(' | '),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'soie-consultations-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Consultation Records"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-stone-200 animate-step-in">
        <div className="bg-[#676765] px-5 py-4 text-white flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">Saved Consultations</h3>
            <p className="text-xs text-white/80 mt-0.5">
              {records.length} recorded session{records.length === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close records drawer"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-stone-200 space-y-3 bg-[#F6F2F0]/50">
          <div className="relative">
            <Search className="w-4 h-4 text-[#676765] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search client name, email, or category..."
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-stone-300 bg-white text-sm focus:outline-none focus:border-[#efa4a9]"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={records.length === 0}
              onClick={handleExportCsv}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-50 text-xs font-semibold text-[#2F2F2E] inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            {records.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(STORAGE_KEY_SUBMISSIONS);
                  onClearRecords();
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Local</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#676765]">
              No consultations recorded yet. Complete a consultation to view and re-download PDF copies here.
            </div>
          ) : (
            filtered.map((rec) => {
              const sizes: string[] = [];
              if (rec.bra?.recommendedSize) sizes.push(`Bra: ${rec.bra.recommendedSize}`);
              if (rec.panty?.recommendedSize) sizes.push(`Panty: ${rec.panty.recommendedSize}`);
              if (rec.shapewear?.recommendedSize)
                sizes.push(`Shapewear: ${rec.shapewear.recommendedSize}`);
              if (rec.swimwear?.recommendedSize)
                sizes.push(`Swimwear: ${rec.swimwear.recommendedSize}`);
              if (rec.activewear?.recommendedSize)
                sizes.push(`Activewear: ${rec.activewear.recommendedSize}`);
              if (rec.cycling?.recommendedSize)
                sizes.push(`Cycling: ${rec.cycling.recommendedSize}`);

              return (
                <div
                  key={rec.id}
                  className="rounded-xl border border-stone-200 bg-white p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[#2F2F2E]">
                        {rec.client.fullName}
                      </div>
                      <div className="text-xs text-[#676765]">{rec.client.email}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadConsultationPdf(rec)}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg border border-stone-300 hover:bg-[#F6F2F0] text-xs font-semibold text-[#2F2F2E] inline-flex items-center gap-1 shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#676765]" />
                      <span>PDF</span>
                    </button>
                  </div>

                  <div className="text-xs text-[#676765] tabular-nums">
                    {rec.timestampIST} · {rec.id}
                  </div>

                  {sizes.length > 0 && (
                    <div className="pt-1.5 border-t border-stone-100 text-xs font-medium text-[#2F2F2E]">
                      {sizes.join(' · ')}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
