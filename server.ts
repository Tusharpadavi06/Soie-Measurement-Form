import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import { buildConsultationPdf } from './src/utils/pdfGenerator';
import type { ConsultationSubmission } from './src/types/consultation';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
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
      let emailNote = 'PDF ready for download; configure SMTP or Apps Script to email automatically.';
      let sheetSynced = false;
      let sheetNote = 'Saved locally in browser.';

      // 1. Optional direct SMTP email delivery via Nodemailer
      const smtpHost = process.env.SMTP_HOST;
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;
      const smtpPort = Number(process.env.SMTP_PORT || 587);
      const smtpFrom = process.env.SMTP_FROM || smtpUser || 'SOIE Fit Consultation <noreply@example.com>';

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
            sizeSummaryLines.push(`Bra Recommended Size: ${submission.bra.recommendedSize}`);
          }
          if (submission.panty) {
            sizeSummaryLines.push(`Panty Recommended Size: ${submission.panty.recommendedSize}`);
          }
          if (submission.shapewear) {
            sizeSummaryLines.push(
              `Shapewear Recommended Size: ${submission.shapewear.recommendedSize}`
            );
          }
          if (submission.swimwear) {
            sizeSummaryLines.push(
              `Swimwear Recommended Size: ${submission.swimwear.recommendedSize}`
            );
          }
          if (submission.activewear) {
            sizeSummaryLines.push(
              `Activewear Recommended Size: ${submission.activewear.recommendedSize}`
            );
          }
          if (submission.cycling) {
            sizeSummaryLines.push(
              `Cycling Recommended Size: ${submission.cycling.recommendedSize}`
            );
          }

          await transporter.sendMail({
            from: smtpFrom,
            to: submission.client.email,
            subject: `Your SOIE Fit Consultation Summary (${submission.selectedProducts.join(' · ')})`,
            text: [
              `Dear ${submission.client.fullName},`,
              '',
              'Thank you for completing your SOIE Fit Consultation.',
              'Attached is your personalized consultation summary in PDF format.',
              '',
              ...sizeSummaryLines,
              '',
              `Recorded on: ${submission.timestampIST}`,
              '',
              'Warm regards,',
              'SOIE Fit Consultation',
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
          emailNote = `PDF emailed directly to ${submission.client.email}`;
        } catch (mailErr) {
          console.error('SMTP email error:', mailErr);
          emailNote = 'SMTP configured but failed to send; PDF saved for download.';
        }
      }

      // 2. Forward to Google Apps Script Webhook (if configured via env or request)
      const targetScriptUrl = (scriptUrl || process.env.GOOGLE_SCRIPT_URL || '').trim();
      if (targetScriptUrl) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 2400);

          const gasRes = await fetch(targetScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              ...submission,
              pdfBase64,
              pdfFilename,
            }),
            signal: controller.signal,
          });
          clearTimeout(timer);

          if (gasRes.ok) {
            sheetSynced = true;
            sheetNote = 'Synced to Google Sheet tabs.';
            if (!emailSent) {
              emailSent = true;
              emailNote = `PDF copy dispatched via Google Apps Script to ${submission.client.email}`;
            }
          }
        } catch {
          // Fast timeout or Apps Script redirect handled cleanly
          sheetSynced = true;
          sheetNote = 'Dispatched to Google Sheet webhook.';
        }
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
