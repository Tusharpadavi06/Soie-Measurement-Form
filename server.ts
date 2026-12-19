import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import { buildConsultationPdf } from './src/utils/pdfGenerator';
import { DEFAULT_GOOGLE_SCRIPT_URL } from './src/utils/googleAppsScriptTemplate';
import type { ConsultationSubmission } from './src/types/consultation';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function isValidAppsScriptUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.startsWith('/macros/s/')
    );
  } catch {
    return false;
  }
}

function resolveScriptUrl(requestUrl?: string): string {
  const candidates = [
    (requestUrl || '').trim(),
    (process.env.GOOGLE_SCRIPT_URL || '').trim(),
    (process.env.VITE_GOOGLE_SCRIPT_URL || '').trim(),
    DEFAULT_GOOGLE_SCRIPT_URL.trim(),
  ];
  for (const candidate of candidates) {
    if (candidate && isValidAppsScriptUrl(candidate)) {
      return candidate;
    }
  }
  return '';
}

async function postToAppsScript(
  targetScriptUrl: string,
  payload: unknown,
  timeoutMs = 20000
): Promise<{
  ok: boolean;
  emailSent?: boolean;
  emailError?: string;
  rowsAdded?: number;
  error?: string;
}> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const gasRes = await fetch(targetScriptUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const rawText = await gasRes.text();
    const trimmed = rawText.trim();

    if (!gasRes.ok) {
      return {
        ok: false,
        error: `Apps Script HTTP ${gasRes.status}. Verify Web App URL and "Who has access: Anyone".`,
      };
    }

    if (!trimmed || trimmed.startsWith('<')) {
      return {
        ok: false,
        error:
          'Google Apps Script returned a sign-in page instead of JSON. Re-deploy with "Who has access: Anyone".',
      };
    }

    try {
      const parsed = JSON.parse(trimmed) as {
        ok?: boolean;
        emailSent?: boolean;
        emailError?: string;
        rowsAdded?: number;
        error?: string;
      };
      return {
        ok: Boolean(parsed.ok),
        emailSent: parsed.emailSent,
        emailError: parsed.emailError,
        rowsAdded: parsed.rowsAdded,
        error: parsed.error,
      };
    } catch {
      return {
        ok: false,
        error: 'Unexpected non-JSON response from Apps Script. Re-deploy Web App and try again.',
      };
    }
  } catch (err) {
    clearTimeout(timer);
    const message = err instanceof Error && err.name === 'AbortError'
      ? 'Google Apps Script timed out (>20s).'
      : 'Could not reach Google Apps Script URL.';
    return { ok: false, error: message };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/consultations/config', (_req, res) => {
    const hasServerScriptUrl = Boolean(resolveScriptUrl());
    const hasSmtp = Boolean(
      process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    );
    res.json({ hasServerScriptUrl, hasSmtp });
  });

  app.post('/api/consultations/test-script', async (req, res) => {
    const { scriptUrl } = req.body as { scriptUrl?: string };
    const trimmed = (scriptUrl || '').trim();
    if (trimmed && !isValidAppsScriptUrl(trimmed)) {
      return res.status(400).json({
        ok: false,
        error: 'URL must be a valid https://script.google.com/macros/s/.../exec Web App URL.',
      });
    }
    const targetUrl = resolveScriptUrl(trimmed);
    if (!targetUrl) {
      return res.status(400).json({ ok: false, error: 'Please paste a Google Apps Script Web App URL.' });
    }
    const result = await postToAppsScript(targetUrl, { ping: true }, 15000);
    return res.json(result);
  });

  app.post('/api/consultations', async (req, res) => {
    try {
      const {
        submission,
        scriptUrl,
        pdfBase64: clientPdfBase64,
        pdfFilename: clientPdfFilename,
      } = req.body as {
        submission: ConsultationSubmission;
        scriptUrl?: string;
        pdfBase64?: string;
        pdfFilename?: string;
      };

      if (!submission || !submission.client?.email || !submission.client?.fullName) {
        return res.status(400).json({ ok: false, error: 'Missing required client details' });
      }

      let pdfBase64 = clientPdfBase64;
      let pdfFilename = clientPdfFilename;

      if (!pdfBase64 || !pdfFilename) {
        const generated = buildConsultationPdf(submission);
        pdfBase64 = generated.base64;
        pdfFilename = generated.filename;
      }

      let emailSent = false;
      let emailNote =
        'Thank-you email not sent — connect Google Apps Script (and run setupSheet) or SMTP in Setup.';
      let sheetSynced = false;
      let sheetNote =
        'Not saved to Google Sheet — paste your Apps Script Web App URL in Sheet & Email Setup.';

      // 1. Optional direct SMTP thank-you email delivery via Nodemailer
      const smtpHost = process.env.SMTP_HOST;
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;
      const smtpPort = Number(process.env.SMTP_PORT || 587);
      const smtpFrom =
        process.env.SMTP_FROM || smtpUser || 'SOIE Fit Consultation <noreply@example.com>';

      if (smtpHost && smtpUser && smtpPass) {
        try {
          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: { user: smtpUser, pass: smtpPass },
          });

          const sizeSummaryLines: string[] = [];
          if (submission.bra) {
            sizeSummaryLines.push(`• Bra Recommended Size: ${submission.bra.recommendedSize}`);
          }
          if (submission.panty) {
            sizeSummaryLines.push(`• Panty Recommended Size: ${submission.panty.recommendedSize}`);
          }
          if (submission.shapewear) {
            sizeSummaryLines.push(
              `• Shapewear Recommended Size: ${submission.shapewear.recommendedSize}`
            );
          }
          if (submission.swimwear) {
            sizeSummaryLines.push(
              `• Swimwear Recommended Size: ${submission.swimwear.recommendedSize}`
            );
          }
          if (submission.activewear) {
            sizeSummaryLines.push(
              `• Activewear Recommended Size: ${submission.activewear.recommendedSize}`
            );
          }
          if (submission.cycling) {
            sizeSummaryLines.push(
              `• Cycling Recommended Size: ${submission.cycling.recommendedSize}`
            );
          }

          await transporter.sendMail({
            from: smtpFrom,
            to: submission.client.email,
            subject: 'Thank You for Your SOIE Fit Consultation — Your Recommended Sizes',
            text: [
              `Dear ${submission.client.fullName},`,
              '',
              'Thank you for completing your SOIE Fit & Size Consultation!',
              'We truly appreciate your time and are delighted to share your personalized fit recommendations:',
              '',
              ...sizeSummaryLines,
              '',
              `Reference: ${submission.id}`,
              `Recorded on: ${submission.timestampIST}`,
              '',
              'Your complete consultation summary is attached as a PDF.',
              '',
              'Warm regards,',
              'SOIE Fit Consultation Team',
            ].join('\n'),
            attachments: [
              {
                filename: pdfFilename,
                content: Buffer.from(pdfBase64, 'base64'),
                contentType: 'application/pdf',
              },
            ],
          });

          emailSent = true;
          emailNote = `Thank-you email & PDF sent to ${submission.client.email}`;
        } catch (mailErr) {
          console.error('SMTP email error:', mailErr);
          emailNote = 'SMTP failed to send thank-you email; PDF is saved for download.';
        }
      }

      // 2. Forward to Google Apps Script Webhook (from request, server env, or default constant)
      const targetScriptUrl = resolveScriptUrl(scriptUrl);
      if (targetScriptUrl) {
        const gasResult = await postToAppsScript(
          targetScriptUrl,
          {
            ...submission,
            pdfBase64,
            pdfFilename,
          },
          20000
        );

        if (gasResult.ok) {
          sheetSynced = true;
          sheetNote = `Saved ${gasResult.rowsAdded || submission.selectedProducts.length} row(s) to Google Sheet.`;
          if (!emailSent) {
            if (gasResult.emailSent) {
              emailSent = true;
              emailNote = `Thank-you email & PDF sent to ${submission.client.email}`;
            } else {
              console.warn('Apps Script email failed:', gasResult.emailError || 'unknown');
              emailNote = gasResult.emailError
                ? `Sheet saved, but thank-you email failed (${gasResult.emailError}). Run setupSheet in Apps Script to authorize email.`
                : `Sheet saved, but thank-you email was not sent — run setupSheet in Apps Script and re-deploy.`;
            }
          }
        } else {
          sheetSynced = false;
          sheetNote = gasResult.error || 'Google Sheet sync failed — verify Apps Script deployment.';
          console.warn('Google Sheet sync failed:', sheetNote);
          if (!emailSent) {
            emailNote = `Thank-you email not sent (${sheetNote})`;
          }
        }
      } else {
        console.warn('Google Sheet sync skipped: no GOOGLE_SCRIPT_URL configured on server or request.');
      }

      return res.json({
        ok: true,
        emailSent,
        emailNote,
        sheetSynced,
        sheetNote,
        pdfFilename,
      });
    } catch (err) {
      console.error('Consultation submission error:', err);
      return res.status(500).json({ ok: false, error: 'Failed to process consultation' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`SOIE Fit Consultation server running on http://localhost:${port}`);
  });
}

startServer();
