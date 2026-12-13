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

const builders = {
  async student(req) {
    const code =
      req.user.role === 'student' ? req.user.studentId : req.query.studentId;
    if (!code) throw httpError(400, REQUIRED);
    const s = await User.findOne({ studentId: code, role: 'student' });
    if (!s) throw httpError(404, NO_DATA);
    if (req.user.role === 'coordinator') {
      const shared = await Course.exists({
        coordinator: req.user._id,
        students: s._id,
      });
      if (!shared) {
        throw httpError(403, 'You can only report on students in your courses.');
      }
    }
    const res = await studentResults(s._id);
    const rows = res.courses.filter(
      (c) => !req.query.semester || c.semester === req.query.semester
    );
    if (!rows.length) throw httpError(404, NO_DATA);
    return {
      title: `Student report ${s.studentId}`,
      summary: {
        Student: s.name,
        'Cumulative GPA': res.gpa ?? 'N/A',
        Credits: res.credits,
      },
      rows: rows.map((c) => ({
        Course: c.code,
        Name: c.name,
        Semester: c.semester,
        Credits: c.credits,
        'Final mark': c.complete ? c.final : 'Pending',
        Grade: c.letter ?? '-',
        Points: c.points ?? '-',
      })),
    };
  },

  async course(req) {
    if (!req.query.courseId) throw httpError(400, REQUIRED);
    const c = await Course.findOne({ code: req.query.courseId.toUpperCase() });
    if (!c) throw httpError(404, NO_DATA);
    if (
      req.user.role === 'coordinator' &&
      String(c.coordinator) !== String(req.user._id)
    ) {
      throw httpError(403, 'You are not assigned to this course.');
    }
    const [asm, students, marks] = await Promise.all([
      Assessment.find({ course: c._id }).sort({ date: 1 }),
      User.find({ _id: { $in: c.students } }),
      Mark.find({ course: c._id, published: true }),
    ]);
    if (!students.length) throw httpError(404, NO_DATA);
    const rows = students
      .map((s) => {
        const row = { 'Student ID': s.studentId, Name: s.name };
        let final = 0;
        asm.forEach((a) => {
          const m = marks.find(
            (x) =>
              String(x.student) === String(s._id) &&
              String(x.assessment) === String(a._id)
          );
          row[a.title] = m?.score ?? '-';
          final += ((m?.score ?? 0) * a.weight) / 100;
        });
        row['Final mark'] = round2(final);
        row.Grade = toGrade(round2(final))?.letter ?? '-';
        return row;
      })
      .sort((a, b) => b['Final mark'] - a['Final mark'])
      .map((row, i) => ({ Rank: i + 1, ...row }));
    return {
      title: `Course report ${c.code}`,
      summary: {
        Course: c.name,
        Students: rows.length,
        Average: round2(
          rows.reduce((s, x) => s + x['Final mark'], 0) / rows.length
        ),
      },
      rows,
    };
  }
};