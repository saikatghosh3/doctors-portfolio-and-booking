import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

function sanitize(str) {
  return String(str).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ');
}

function splitTextToLines(text, font, size, maxWidth) {
  const cleaned = sanitize(text);
  const words = cleaned.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!word) continue;
    const test = current ? current + ' ' + word : word;
    if (font.widthOfTextAtSize(test, size) > maxWidth) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generatePrescriptionPdf(data) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  let page = doc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();
  const m = 50;
  let y = height - m;
  const cl = m;
  const cr = width - m;
  const mx = width / 2;

  function drawText(t, { x = cl, size = 10, f = font, color = rgb(0.2, 0.2, 0.2), align = 'left' } = {}) {
    const tw = f.widthOfTextAtSize(t, size);
    let px = x;
    if (align === 'right') px = cr - tw;
    else if (align === 'center') px = mx - tw / 2;
    page.drawText(t, { x: px, y, size, font: f, color });
    y -= size + 4;
  }

  function drawHr(yPos) {
    page.drawLine({ start: { x: m, y: yPos }, end: { x: cr, y: yPos }, thickness: 1, color: rgb(0.7, 0.7, 0.7) });
  }

  function drawWrapped(t, { x = cl, maxW = cr - cl, size = 10, f = font, color = rgb(0.2, 0.2, 0.2) } = {}) {
    const lines = splitTextToLines(t, f, size, maxW);
    for (const line of lines) {
      page.drawText(line, { x, y, size, font: f, color });
      y -= size + 2;
    }
    y -= 4;
  }

  function drawLabelVal(label, val, xPos = cl) {
    page.drawText(label, { x: xPos, y, size: 10, font: bold, color: rgb(0.3, 0.3, 0.3) });
    const lw = bold.widthOfTextAtSize(label, 10);
    page.drawText(String(val || '—'), { x: xPos + lw + 4, y, size: 10, font, color: rgb(0.1, 0.1, 0.1) });
    y -= 16;
  }

  function checkPage(newPageNeeded = false) {
    if (y < 100) {
      page = doc.addPage([595.28, 841.89]);
      y = height - m;
      return true;
    }
    return false;
  }

  // Clinic header
  const clinicName = data.doctor_info?.clinic_name || 'PulseCardiology';
  const clinicTagline = data.doctor_info?.clinic_tagline || 'Cardiology & Heart Care Center';
  const clinicAddr = data.doctor_info?.clinic_address || '123 Medical Plaza, Suite 200, New York, NY 10001';
  const clinicPhone = data.doctor_info?.clinic_phone || '(555) 123-4567';
  const clinicEmail = data.doctor_info?.clinic_email || 'info@pulsecardiology.com';

  drawText(clinicName.toUpperCase(), { f: bold, size: 22, color: rgb(0.8, 0.1, 0.1), align: 'center' });
  drawText(clinicTagline, { size: 11, color: rgb(0.4, 0.4, 0.4), align: 'center' });
  drawText(clinicAddr, { size: 9, color: rgb(0.5, 0.5, 0.5), align: 'center' });
  drawText(`Phone: ${clinicPhone} | Email: ${clinicEmail}`, { size: 9, color: rgb(0.5, 0.5, 0.5), align: 'center' });
  y -= 4;
  drawHr(y);
  y -= 12;

  // Title
  drawText('PRESCRIPTION', { f: bold, size: 16, align: 'center', color: rgb(0.8, 0.1, 0.1) });
  y -= 4;

  // Doctor info
  const docName = data.doctor_info?.doctor_name || 'Dr. Alistair Thorne';
  const docDegree = data.doctor_info?.degree || 'MD, FACC';
  const docSpecialty = data.doctor_info?.specialty || 'Cardiology';
  const docLicense = data.doctor_info?.license || 'LIC-12345-CARDIO';

  drawText(`${docName}, ${docDegree}`, { f: bold, size: 11 });
  drawText(`${docSpecialty} | License: ${docLicense}`, { size: 9, color: rgb(0.4, 0.4, 0.4) });
  y -= 6;
  drawHr(y);
  y -= 12;

  // Patient Info
  drawText('PATIENT INFORMATION', { f: bold, size: 11, color: rgb(0.8, 0.1, 0.1) });

  const genderLabel = data.patient_gender === 'male' ? 'Male' : data.patient_gender === 'female' ? 'Female' : '—';
  drawLabelVal('Patient:', data.patient_name);
  drawLabelVal('Gender:', genderLabel);
  drawLabelVal('Age:', data.patient_age || '—');
  const dateStr = data.created_at
    ? new Date(data.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  drawLabelVal('Date:', dateStr);
  if (data.appointment_id) {
    drawLabelVal('Booking ID:', data.appointment_id);
  }
  y -= 4;
  drawHr(y);
  y -= 12;

  // Vital Signs
  drawText('VITAL SIGNS', { f: bold, size: 11, color: rgb(0.8, 0.1, 0.1) });
  const vs = data.vital_signs || {};
  drawLabelVal('BP:', vs.bp || '—');
  drawLabelVal('Pulse:', vs.pulse || '—');
  drawLabelVal('Weight:', vs.weight || '—');
  y -= 4;
  drawHr(y);
  y -= 12;

  // Chief Complaints
  drawText('CHIEF COMPLAINTS', { f: bold, size: 11, color: rgb(0.8, 0.1, 0.1) });
  checkPage();
  if (data.chief_complaints) {
    drawWrapped(data.chief_complaints);
  } else {
    drawText('None reported');
  }
  y -= 4;
  drawHr(y);
  y -= 12;

  // Diagnosis
  drawText('DIAGNOSIS', { f: bold, size: 11, color: rgb(0.8, 0.1, 0.1) });
  checkPage();
  if (data.diagnosis) {
    drawWrapped(data.diagnosis);
  } else {
    drawText('—');
  }
  y -= 4;
  drawHr(y);
  y -= 12;

  // Medicines table
  drawText('PRESCRIBED MEDICATIONS', { f: bold, size: 11, color: rgb(0.8, 0.1, 0.1) });
  const medicines = data.medicines || [];
  if (medicines.length > 0) {
    checkPage();
    const cols = [
      { x: m, label: 'Medicine' },
      { x: m + 125, label: 'Dosage' },
      { x: m + 210, label: 'Frequency' },
      { x: m + 315, label: 'Duration' },
    ];
    const rowH = 14;
    page.drawRectangle({ x: m, y: y - 4, width: cr - m, height: rowH, color: rgb(0.85, 0.9, 0.95) });
    cols.forEach(c => page.drawText(c.label, { x: c.x + 4, y, size: 9, font: bold, color: rgb(0.2, 0.2, 0.2) }));
    y -= rowH;

    for (let i = 0; i < medicines.length; i++) {
      if (y < 80) {
        page = doc.addPage([595.28, 841.89]);
        y = height - m;
      }
      const med = medicines[i];
      if (i % 2 === 0) {
        page.drawRectangle({ x: m, y: y - 2, width: cr - m, height: rowH, color: rgb(0.95, 0.95, 0.97) });
      }
      page.drawText(med.name || '—', { x: m + 4, y, size: 9, font });
      page.drawText(med.dosage || '—', { x: m + 129, y, size: 9, font });
      page.drawText(med.frequency || '—', { x: m + 214, y, size: 9, font });
      page.drawText(med.duration || '—', { x: m + 319, y, size: 9, font });
      y -= rowH;
    }
  } else {
    drawText('No medications prescribed');
  }
  y -= 8;
  drawHr(y);
  y -= 12;

  // Follow-up Advice
  drawText('FOLLOW-UP ADVICE', { f: bold, size: 11, color: rgb(0.8, 0.1, 0.1) });
  checkPage();
  if (data.follow_up_advice) {
    drawWrapped(data.follow_up_advice);
  } else {
    drawText('None');
  }
  y -= 12;
  drawHr(y);
  y -= 14;

  // Signature
  if (data.doctor_info?.signature_base64) {
    try {
      const sigBytes = Buffer.from(data.doctor_info.signature_base64, 'base64');
      const sigImage = await doc.embedPng(sigBytes).catch(() => null);
      if (sigImage) {
        const asp = sigImage.width / sigImage.height;
        const sw = 120;
        const sh = sw / asp;
        page.drawImage(sigImage, { x: m + 130, y: y - sh, width: sw, height: sh });
        y -= sh + 4;
      }
    } catch (_) {}
  }
  page.drawText('Doctor\'s Signature:', { x: m, y, size: 10, font: bold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('___________________________', { x: m + 130, y, size: 10, font });
  y -= 16;
  if (!data.doctor_info?.signature_base64) {
    page.drawText(docName, { x: m + 130, y: y - 4, size: 9, font, color: rgb(0.5, 0.5, 0.5) });
    y -= 4;
  }

  // Footer
  const footerY = 40;
  drawHr(footerY + 10);
  page.drawText('This is a computer-generated prescription. No signature required.', {
    x: m, y: footerY - 2, size: 8, font, color: rgb(0.6, 0.6, 0.6),
  });
  page.drawText(`Generated on ${new Date().toLocaleString()}`, {
    x: m, y: footerY - 14, size: 8, font, color: rgb(0.6, 0.6, 0.6),
  });

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}
