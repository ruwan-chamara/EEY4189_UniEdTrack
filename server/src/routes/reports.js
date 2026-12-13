import { Router } from 'express';
import PDFDocument from 'pdfkit';
import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { Assessment } from '../models/Assessment.js';
import { Mark } from '../models/Mark.js';
import { auth } from '../middleware/auth.js';
import { ah, httpError } from '../utils/ah.js';
import { studentResults, standing, toGrade, round2 } from '../utils/gpa.js';

const r = Router();
r.use(auth);

const REQUIRED = 'This field is required. Please enter the correct value.';
const NO_DATA = 'No data exists for the selected criteria. Please change your filters.';

// Converts an array of row objects into CSV text
const csv = (rows) => {
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [
    keys.map(esc).join(','),
    ...rows.map((x) => keys.map((k) => esc(x[k])).join(',')),
  ].join('\n');
};

// Sends report output as CSV, PDF via PDFKit, or JSON
function send(res, format, report) {
  const name = report.title.replace(/\W+/g, '_').toLowerCase();
  if (format === 'csv') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${name}.csv`);
    return res.send(csv(report.rows));
  }
  if (format === 'pdf') {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${name}.pdf`);
    const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
    doc.pipe(res);
    doc
      .fontSize(16)
      .text(report.title)
      .fontSize(9)
      .fillColor('#555')
      .text(`Generated ${new Date().toLocaleString()}`);
    if (report.summary) {
      doc
        .moveDown(0.5)
        .fillColor('#000')
        .fontSize(10)
        .text(
          Object.entries(report.summary)
            .map(([k, v]) => `${k}: ${v}`)
            .join('   ')
        );
    }
    doc.moveDown().fillColor('#000');
    const keys = Object.keys(report.rows[0] || {});
    const w = (doc.page.width - 80) / Math.max(keys.length, 1);
    const line = (cells, bold) => {
      const y = doc.y;
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(8);
      cells.forEach((c, i) =>
        doc.text(String(c ?? ''), 40 + i * w, y, {
          width: w - 4,
          height: 12,
          ellipsis: true,
        })
      );
      doc.y = y + 14;
      if (doc.y > doc.page.height - 60) doc.addPage();
    };
    line(keys, true);
    report.rows.forEach((row) => line(keys.map((k) => row[k]), false));
    return doc.end();
  }
  res.json(report);
}