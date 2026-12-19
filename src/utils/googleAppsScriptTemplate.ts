export const GOOGLE_SHEET_ID = '1L9Hai56JUptKQ4ucCEIZ3suoPLDkeE8z97XqoXDf8cY';

// Paste your deployed Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec)
// here OR set the GOOGLE_SCRIPT_URL environment variable on the server so the deployed link saves
// submissions for every visitor on every device.
export const DEFAULT_GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbziGiymbuBcF2ZZFY1RAc47qnAPZn8_6UFs5aKJ2WeRdEpUvrQlrTwrZoonnJ2dCBCv-A/exec';

export const GOOGLE_APPS_SCRIPT_CODE = `// SOIE Fit Consultation — Google Apps Script (Sheet ID + Product Category Column + Thank-You PDF Email)
// 1. Open Extensions -> Apps Script in your Google Sheet (ID: 1L9Hai56JUptKQ4ucCEIZ3suoPLDkeE8z97XqoXDf8cY)
// 2. Paste this entire code & Save
// 3. Select "setupSheet" at the top and click Run ONCE (this creates headers AND authorizes Sheet + Email permissions)
// 4. Click Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone)
// 5. Copy the Web App URL (/exec) and set it as GOOGLE_SCRIPT_URL (or in Sheet & Email Setup)

var SPREADSHEET_ID = '1L9Hai56JUptKQ4ucCEIZ3suoPLDkeE8z97XqoXDf8cY';

var SHEET_HEADERS = [
  'Timestamp',
  'Submission ID',
  'Full Name',
  'Contact Number',
  'Email ID',
  'Product Category',
  'Current Size',
  'Brands You Use',
  'Style Number',
  'Product Type',
  'Extra Details',
  'Preference',
  'Measurement (cm)',
  'Recommended SOIE Size',
  'Sample Interested'
];

// Default function: click Run once to create headers AND authorize Sheet + MailApp email permissions
function setupSheet() {
  var sheet = getTargetSheet();
  ensureHeaders(sheet, SHEET_HEADERS);
  SpreadsheetApp.flush();
  var remainingQuota = MailApp.getRemainingDailyQuota();
  Logger.log('SOIE Sheet ready: ' + sheet.getName() + ' | Daily email quota: ' + remainingQuota);
}

function getTargetSheet() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheets()[0];
  if (!sheet) {
    sheet = ss.insertSheet('Consultations');
  }
  return sheet;
}

function ensureHeaders(sheet, headers) {
  if (!sheet) sheet = getTargetSheet();
  if (!headers || !headers.length) headers = SHEET_HEADERS;
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, status: 'SOIE Fit Consultation Webhook Active' })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: 'Empty POST body (send JSON from the SOIE app).' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var data = JSON.parse(e.postData.contents);
    if (data.ping) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, pong: true, sheetId: SPREADSHEET_ID })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(15000);
    var rowsAdded = 0;
    var ts = data.timestampIST || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    var subId = data.id || '';
    var client = data.client || {};
    var sampleList = Array.isArray(data.sampleInterests) ? data.sampleInterests : [];

    try {
      var sheet = getTargetSheet();
      ensureHeaders(sheet, SHEET_HEADERS);

      if (data.bra) {
        var braExtra = [
          data.bra.padding ? 'Padding: ' + data.bra.padding : '',
          data.bra.wire ? 'Wire: ' + data.bra.wire : ''
        ].filter(Boolean).join(' | ');
        var braMeasure = 'Underbust: ' + (data.bra.underbustRange || '') + ' cm | Overbust: ' + (data.bra.overbustRange || '') + ' cm';
        sheet.appendRow([
          ts, subId, client.fullName || '', client.contactNumber || '', client.email || '',
          'Bra', data.bra.currentSize || '', data.bra.brandsUsed || '', data.bra.styleNumber || '',
          (data.bra.braTypes || []).join(', '), braExtra, data.bra.preference || '',
          braMeasure, data.bra.recommendedSize || '',
          sampleList.indexOf('Bra Sample') !== -1 ? 'Yes' : 'No'
        ]);
        rowsAdded++;
      }

      if (data.panty) {
        sheet.appendRow([
          ts, subId, client.fullName || '', client.contactNumber || '', client.email || '',
          'Panty', data.panty.currentSize || '', data.panty.brandsUsed || '', data.panty.styleNumber || '',
          (data.panty.pantyTypes || []).join(', '),
          (data.panty.rises || []).length ? 'Rise: ' + data.panty.rises.join(', ') : '',
          data.panty.preference || '', 'Hip: ' + (data.panty.hipRange || '') + ' cm',
          data.panty.recommendedSize || '',
          sampleList.indexOf('Panty Sample') !== -1 ? 'Yes' : 'No'
        ]);
        rowsAdded++;
      }

      if (data.shapewear) {
        sheet.appendRow([
          ts, subId, client.fullName || '', client.contactNumber || '', client.email || '',
          'Shapewear', data.shapewear.currentSize || '', data.shapewear.brandsUsed || '', data.shapewear.styleNumber || '',
          (data.shapewear.shapewearTypes || []).join(', '), '', data.shapewear.preference || '',
          'Hip: ' + (data.shapewear.hipRange || '') + ' cm', data.shapewear.recommendedSize || '',
          sampleList.indexOf('Shapewear Sample') !== -1 ? 'Yes' : 'No'
        ]);
        rowsAdded++;
      }

      if (data.swimwear) {
        sheet.appendRow([
          ts, subId, client.fullName || '', client.contactNumber || '', client.email || '',
          'Swimwear', data.swimwear.currentSize || '', data.swimwear.brandsUsed || '', data.swimwear.styleNumber || '',
          (data.swimwear.swimwearTypes || []).join(', '), '', data.swimwear.preference || '',
          'Body: ' + (data.swimwear.measurementRange || '') + ' cm', data.swimwear.recommendedSize || '',
          sampleList.indexOf('Swimwear Sample') !== -1 ? 'Yes' : 'No'
        ]);
        rowsAdded++;
      }

      if (data.activewear) {
        sheet.appendRow([
          ts, subId, client.fullName || '', client.contactNumber || '', client.email || '',
          'Activewear', data.activewear.currentSize || '', data.activewear.brandsUsed || '', data.activewear.styleNumber || '',
          (data.activewear.activewearTypes || []).join(', '), '', data.activewear.preference || '',
          'Body: ' + (data.activewear.measurementRange || '') + ' cm', data.activewear.recommendedSize || '',
          sampleList.indexOf('Activewear Sample') !== -1 ? 'Yes' : 'No'
        ]);
        rowsAdded++;
      }

      if (data.cycling) {
        sheet.appendRow([
          ts, subId, client.fullName || '', client.contactNumber || '', client.email || '',
          'Cycling', data.cycling.currentSize || '', data.cycling.brandsUsed || '', data.cycling.styleNumber || '',
          (data.cycling.cyclingTypes || []).join(', '), '', data.cycling.preference || '',
          (data.cycling.waistCm ? 'Waist: ' + data.cycling.waistCm + ' cm | ' : '') + 'Fit Hip: ' + (data.cycling.measurementRange || '') + ' cm', data.cycling.recommendedSize || '',
          sampleList.indexOf('Cycling Sample') !== -1 ? 'Yes' : 'No'
        ]);
        rowsAdded++;
      }

      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    // Send Thank-You Note + Personalized Size Summary (+ PDF copy if provided)
    var emailSent = false;
    var emailError = '';
    if (client.email) {
      try {
        var subject = 'Thank You for Your SOIE Fit Consultation — Your Recommended Sizes';
        var lines = [
          'Dear ' + (client.fullName || 'Valued Client') + ',',
          '',
          'Thank you for taking the time to complete your SOIE Fit & Size Consultation!',
          'We truly appreciate your trust in SOIE and are delighted to share your personalized fit recommendations below:',
          ''
        ];
        if (data.bra) lines.push('• Bra Recommended Size: ' + data.bra.recommendedSize);
        if (data.panty) lines.push('• Panty Recommended Size: ' + data.panty.recommendedSize);
        if (data.shapewear) lines.push('• Shapewear Recommended Size: ' + data.shapewear.recommendedSize);
        if (data.swimwear) lines.push('• Swimwear Recommended Size: ' + data.swimwear.recommendedSize);
        if (data.activewear) lines.push('• Activewear Recommended Size: ' + data.activewear.recommendedSize);
        if (data.cycling) lines.push('• Cycling Recommended Size: ' + data.cycling.recommendedSize);
        if (sampleList.length > 0) {
          lines.push('', 'Fitting Session Interest: ' + sampleList.join(', '));
        }
        lines.push(
          '',
          'Consultation Reference: ' + subId,
          'Recorded on: ' + ts,
          '',
          'Your full consultation summary is attached as a PDF for your convenience.',
          '',
          'Warm regards,',
          'SOIE Fit Consultation Team'
        );

        var mailPayload = {
          to: client.email,
          subject: subject,
          body: lines.join('\\n')
        };

        if (data.pdfBase64) {
          var decoded = Utilities.base64Decode(data.pdfBase64);
          var pdfBlob = Utilities.newBlob(decoded, 'application/pdf', data.pdfFilename || 'SOIE-Fit-Consultation.pdf');
          mailPayload.attachments = [pdfBlob];
        }

        MailApp.sendEmail(mailPayload);
        emailSent = true;
      } catch (mailErr) {
        emailError = String(mailErr);
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        rowsAdded: rowsAdded,
        emailSent: emailSent,
        emailError: emailError
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
`;
