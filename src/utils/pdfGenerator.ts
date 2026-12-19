import { jsPDF } from 'jspdf';
import type { ConsultationSubmission } from '../types/consultation';

export function buildConsultationPdf(submission: ConsultationSubmission): {
  doc: jsPDF;
  filename: string;
  base64: string;
} {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  // Top Pink Banner (#efa4a9)
  doc.setFillColor(239, 164, 169);
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SOIE', margin, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('Official Intimate & Performance Wear Fit Consultation', margin, 58);

  doc.setFontSize(9.5);
  doc.text(submission.timestampIST, pageWidth - margin, 38, { align: 'right' });
  doc.text(`Ref: ${submission.id}`, pageWidth - margin, 56, { align: 'right' });

  y = 112;

  // Client Information Block
  doc.setFillColor(246, 242, 240);
  doc.roundedRect(margin, y, contentWidth, 68, 6, 6, 'F');

  doc.setTextColor(103, 103, 101);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('CLIENT DETAILS', margin + 14, y + 20);

  doc.setTextColor(47, 47, 46);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(`Name: ${submission.client.fullName}`, margin + 14, y + 38);
  doc.text(`Contact: ${submission.client.contactNumber}`, margin + 14, y + 54);
  doc.text(`Email: ${submission.client.email}`, margin + contentWidth / 2, y + 38);
  doc.text(
    `Categories: ${submission.selectedProducts.join(' · ')}`,
    margin + contentWidth / 2,
    y + 54
  );

  y += 88;

  // Recommended SOIE Sizes Summary
  doc.setTextColor(47, 47, 46);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Your Fit Size Recommendations', margin, y);
  y += 16;

  const recEntries: { product: string; size: string }[] = [];
  if (submission.bra) recEntries.push({ product: 'Bra', size: submission.bra.recommendedSize });
  if (submission.panty) recEntries.push({ product: 'Panty', size: submission.panty.recommendedSize });
  if (submission.shapewear)
    recEntries.push({ product: 'Shapewear', size: submission.shapewear.recommendedSize });
  if (submission.swimwear)
    recEntries.push({ product: 'Swimwear', size: submission.swimwear.recommendedSize });
  if (submission.activewear)
    recEntries.push({ product: 'Activewear', size: submission.activewear.recommendedSize });
  if (submission.cycling)
    recEntries.push({ product: 'Cycling', size: submission.cycling.recommendedSize });

  const colsPerRow = Math.min(3, Math.max(1, recEntries.length));
  const boxGap = 12;
  const boxWidth = (contentWidth - boxGap * (colsPerRow - 1)) / colsPerRow;

  for (let i = 0; i < recEntries.length; i += 3) {
    const rowSlice = recEntries.slice(i, i + 3);
    rowSlice.forEach((entry, idx) => {
      const bx = margin + idx * (boxWidth + boxGap);
      doc.setFillColor(103, 103, 101);
      doc.roundedRect(bx, y, boxWidth, 56, 6, 6, 'F');

      doc.setTextColor(239, 164, 169);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(entry.product.toUpperCase(), bx + boxWidth / 2, y + 19, { align: 'center' });

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(17);
      doc.text(entry.size || '—', bx + boxWidth / 2, y + 42, { align: 'center' });
    });
    y += 68;
  }

  y += 10;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 44;
    }
  };

  const renderDetailSection = (title: string, rows: [string, string][]) => {
    const rowHeight = 18;
    const totalHeight = 36 + rows.length * rowHeight + 10;
    ensureSpace(totalHeight);

    doc.setFillColor(103, 103, 101);
    doc.roundedRect(margin, y, contentWidth, 26, 4, 4, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(title, margin + 12, y + 17);
    y += 34;

    rows.forEach(([label, value], i) => {
      if (i % 2 === 0) {
        doc.setFillColor(250, 248, 247);
        doc.rect(margin, y - 12, contentWidth, rowHeight, 'F');
      }
      doc.setTextColor(103, 103, 101);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(label, margin + 10, y);

      doc.setTextColor(47, 47, 46);
      doc.setFont('helvetica', 'normal');
      const wrapped = doc.splitTextToSize(value || '—', contentWidth - 175);
      doc.text(wrapped[0] || '—', margin + 165, y);
      y += rowHeight;
    });

    y += 14;
  };

  if (submission.bra) {
    renderDetailSection('Section 1 · Bra Fit Consultation & Sizing', [
      ['Current Bra Size', submission.bra.currentSize],
      ['Brands Used', submission.bra.brandsUsed],
      ['Style Number', submission.bra.styleNumber || 'Not specified'],
      ['Bra Type', submission.bra.braTypes.join(', ')],
      ['Padding', submission.bra.padding],
      ['Wire', submission.bra.wire],
      ['Preference', submission.bra.preference || 'None'],
      ['Underbust (cm)', `${submission.bra.underbustRange} cm`],
      ['Overbust (cm)', `${submission.bra.overbustRange} cm`],
      ['Recommended SOIE Size', submission.bra.recommendedSize],
    ]);
  }

  if (submission.panty) {
    renderDetailSection('Section 2 · Panty Fit Consultation & Sizing', [
      ['Current Panty Size', submission.panty.currentSize],
      ['Brands Used', submission.panty.brandsUsed],
      ['Style Number', submission.panty.styleNumber || 'Not specified'],
      ['Panty Type', submission.panty.pantyTypes.join(', ')],
      ['Rise', submission.panty.rises.join(', ')],
      ['Preference', submission.panty.preference || 'None'],
      ['To Fit Hip (cm)', `${submission.panty.hipRange} cm`],
      ['Recommended SOIE Size', submission.panty.recommendedSize],
    ]);
  }

  if (submission.shapewear) {
    renderDetailSection('Section 3 · Shapewear Fit Consultation & Sizing', [
      ['Current Shapewear Size', submission.shapewear.currentSize],
      ['Brands Used', submission.shapewear.brandsUsed],
      ['Style Number', submission.shapewear.styleNumber || 'Not specified'],
      ['Type', submission.shapewear.shapewearTypes.join(', ')],
      ['Preference', submission.shapewear.preference || 'None'],
      ['To Fit Hip (cm)', `${submission.shapewear.hipRange} cm`],
      ['Recommended SOIE Size', submission.shapewear.recommendedSize],
    ]);
  }

  if (submission.swimwear) {
    renderDetailSection('Section 4 · Swimwear Fit Consultation & Sizing', [
      ['Current Swimwear Size', submission.swimwear.currentSize],
      ['Brands Used', submission.swimwear.brandsUsed],
      ['Style Number', submission.swimwear.styleNumber || 'Not specified'],
      ['Swimwear Type', submission.swimwear.swimwearTypes.join(', ')],
      ['Preference', submission.swimwear.preference || 'None'],
      ['Hip / Body Measure', `${submission.swimwear.measurementRange} cm`],
      ['Recommended SOIE Size', submission.swimwear.recommendedSize],
    ]);
  }

  if (submission.activewear) {
    renderDetailSection('Section 5 · Activewear Fit Consultation & Sizing', [
      ['Current Activewear Size', submission.activewear.currentSize],
      ['Brands Used', submission.activewear.brandsUsed],
      ['Style Number', submission.activewear.styleNumber || 'Not specified'],
      ['Activewear Type', submission.activewear.activewearTypes.join(', ')],
      ['Preference', submission.activewear.preference || 'None'],
      ['Hip / Body Measure', `${submission.activewear.measurementRange} cm`],
      ['Recommended SOIE Size', submission.activewear.recommendedSize],
    ]);
  }

  if (submission.cycling) {
    renderDetailSection('Section 6 · Cycling Fit Consultation & Sizing', [
      ['Current Cycling Size', submission.cycling.currentSize],
      ['Brands Used', submission.cycling.brandsUsed],
      ['Style Number', submission.cycling.styleNumber || 'Not specified'],
      ['Cycling Apparel Type', submission.cycling.cyclingTypes.join(', ')],
      ['Preference', submission.cycling.preference || 'None'],
      [
        'Waist & Fit Hip',
        `${submission.cycling.waistCm ? `Waist: ${submission.cycling.waistCm} cm | ` : ''}Fit Hip: ${submission.cycling.measurementRange} cm`,
      ],
      ['Recommended SOIE Size', submission.cycling.recommendedSize],
    ]);
  }

  ensureSpace(50);
  doc.setTextColor(103, 103, 101);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(
    `Sample Fitting Session Interest: ${
      submission.sampleInterests.length > 0
        ? submission.sampleInterests.join(', ')
        : 'None selected'
    }`,
    margin,
    y + 6
  );

  // Footer
  doc.setDrawColor(229, 146, 152);
  doc.line(margin, pageHeight - 40, pageWidth - margin, pageHeight - 40);
  doc.setTextColor(103, 103, 101);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `SOIE · Official Fit & Size Consultation · © ${new Date().getFullYear()} SOIE`,
    pageWidth / 2,
    pageHeight - 24,
    { align: 'center' }
  );

  const safeName =
    submission.client.fullName
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'Client';
  const filename = `SOIE-Fit-Consultation-${safeName}.pdf`;
  const dataUri = doc.output('datauristring');
  const base64 = dataUri.split(',')[1] || '';

  return { doc, filename, base64 };
}

export function downloadConsultationPdf(submission: ConsultationSubmission): void {
  const { doc, filename } = buildConsultationPdf(submission);
  doc.save(filename);
}
