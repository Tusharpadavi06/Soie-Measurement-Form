import { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Loader2, X } from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../utils/googleAppsScriptTemplate';
import type { ConsultationSubmission } from '../types/consultation';
import { STORAGE_KEY_SUBMISSIONS } from '../data/sizingData';

interface SheetEmailSetupModalProps {
  isOpen: boolean;
  scriptUrl: string;
  onSaveScriptUrl: (url: string) => void;
  onClose: () => void;
}

export function SheetEmailSetupModal({
  isOpen,
  scriptUrl,
  onSaveScriptUrl,
  onClose,
}: SheetEmailSetupModalProps) {
  const [urlInput, setUrlInput] = useState(scriptUrl);
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUrlInput(scriptUrl);
      setTestResult(null);
    }
  }, [isOpen, scriptUrl]);

  if (!isOpen) return null;

  const savedRaw = localStorage.getItem(STORAGE_KEY_SUBMISSIONS);
  const savedList: ConsultationSubmission[] = savedRaw ? JSON.parse(savedRaw) : [];

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    const trimmed = urlInput.trim();
    onSaveScriptUrl(trimmed);
    setTestResult(
      trimmed
        ? { ok: true, text: 'Web App URL saved. Click "Test Ping" to verify Sheet & Email connection.' }
        : { ok: false, text: 'URL cleared.' }
    );
  };

  const handleTestPing = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setTestResult({
        ok: false,
        text: 'Please paste your Google Apps Script Web App URL (/exec) first.',
      });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/consultations/test-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scriptUrl: trimmed }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (data.ok) {
          onSaveScriptUrl(trimmed);
          setTestResult({
            ok: true,
            text: 'Connected! Google Sheet & Thank-You Email webhook is active and saved.',
          });
        } else {
          setTestResult({
            ok: false,
            text: data.error || 'Apps Script rejected the ping. Re-deploy with "Who has access: Anyone".',
          });
        }
        return;
      }
      // Static host fallback (e.g. Netlify)
      await fetch(trimmed, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ping: true }),
      });
      onSaveScriptUrl(trimmed);
      setTestResult({
        ok: true,
        text: 'URL saved & ping dispatched from browser (static host mode). Submit a test form to confirm row + email.',
      });
    } catch {
      setTestResult({
        ok: false,
        text: 'Could not reach that URL. Verify it starts with https://script.google.com/macros/s/ and ends with /exec.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleExportCsv = () => {
    if (savedList.length === 0) return;
    const headers = [
      'Timestamp IST',
      'Name',
      'Contact',
      'Email',
      'Products',
      'Bra Size (SOIE)',
      'Panty Size (SOIE)',
      'Shapewear Size (SOIE)',
      'Swimwear Size (SOIE)',
      'Activewear Size (SOIE)',
      'Cycling Size (SOIE)',
      'Samples',
    ];
    const rows = savedList.map((item) => [
      item.timestampIST,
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
      aria-labelledby="setup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden border border-stone-200 animate-step-in">
        <div className="bg-[#676765] px-6 py-4 text-white flex items-center justify-between">
          <div>
            <h3 id="setup-modal-title" className="text-lg font-semibold">
              Google Sheet &amp; PDF Email Setup
            </h3>
            <p className="text-xs text-white/80 mt-0.5">
              Connect your Google Sheet to route Bra, Panty &amp; Shapewear tabs and email PDF copies automatically
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          <div className="space-y-2">
            <label htmlFor="gas-url" className="block font-semibold text-[#2F2F2E]">
              Google Apps Script Web App URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="gas-url"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-lg border border-stone-300 focus:outline-none focus:border-[#efa4a9]"
              />
              <button
                type="button"
                onClick={handleSave}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#676765] hover:bg-[#575755] text-white font-medium whitespace-nowrap"
              >
                Save URL
              </button>
              <button
                type="button"
                disabled={testing}
                onClick={handleTestPing}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-stone-300 hover:bg-[#F6F2F0] text-[#2F2F2E] font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Test Ping</span>
              </button>
            </div>
            {testResult && (
              <p
                className={`text-xs font-medium ${
                  testResult.ok ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {testResult.text}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-[#F6F2F0] border border-stone-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#2F2F2E]">
                Ready-to-Deploy Google Apps Script (Code.gs)
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-50 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Copied Script</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Apps Script</span>
                  </>
                )}
              </button>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-xs text-[#676765]">
              <li>
                Open Google Sheet{' '}
                <code className="px-1 py-0.5 rounded bg-white text-[11px]">
                  1L9Hai56JUptKQ4ucCEIZ3suoPLDkeE8z97XqoXDf8cY
                </code>{' '}
                and click <strong>Extensions → Apps Script</strong>.
              </li>
              <li>
                Paste the copied script, select <strong>setupSheet</strong> at the top, and click{' '}
                <strong>Run</strong> once to authorize <strong>Sheets + MailApp Thank-You Email</strong>{' '}
                permissions.
              </li>
              <li>
                Click <strong>Deploy → New deployment → Web app</strong> (Execute as: <em>Me</em>,
                Who has access: <em>Anyone</em>), paste the <code>/exec</code> URL above, and click{' '}
                <strong>Test Ping</strong>.
              </li>
            </ol>
            <a
              href="https://docs.google.com/spreadsheets/d/1L9Hai56JUptKQ4ucCEIZ3suoPLDkeE8z97XqoXDf8cY/edit"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#676765] hover:text-[#2F2F2E] underline"
            >
              <span>Open Connected SOIE Google Sheet</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-stone-200">
            <span className="text-xs text-[#676765]">
              Local Records Saved: <strong>{savedList.length}</strong>
            </span>
            <button
              type="button"
              disabled={savedList.length === 0}
              onClick={handleExportCsv}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-300 hover:bg-[#F6F2F0] disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Local CSV</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
