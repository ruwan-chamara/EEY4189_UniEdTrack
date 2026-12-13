import { useState } from 'react';
import { api, download } from '../api.js';
import { Msg, Table } from '../ui.jsx';

const ALL = {
  student: 'Student report',
  course: 'Course report',
  'gpa-summary': 'GPA summary',
  'deans-list': "Dean's list",
  overall: 'Overall performance',
};

const BY_ROLE = {
  student: ['student'],
  coordinator: ['course', 'student'],
  admin: ['gpa-summary', 'deans-list', 'overall', 'course', 'student'],
};

export default function Reports({ role, courseCode }) {
  const types = BY_ROLE[role];
  const [type, setType] = useState(types[0]);
  const [f, setF] = useState({
    studentId: '',
    courseId: courseCode || '',
    semester: '',
    minGpa: '3.5',
  });
  const [report, setReport] = useState(null);
  const [err, setErr] = useState('');

  // Builds query string parameters for JSON preview or PDF/CSV export
  const qs = (fmt) =>
    new URLSearchParams({
      format: fmt,
      ...(type === 'student' && role !== 'student' ? { studentId: f.studentId } : {}),
      ...(type === 'course' ? { courseId: f.courseId || courseCode || '' } : {}),
      ...(f.semester ? { semester: f.semester } : {}),
      ...(type === 'deans-list' ? { minGpa: f.minGpa } : {}),
    }).toString();

  const preview = async () => {
    setErr('');
    setReport(null);
    try {
      setReport(await api(`/reports/${type}?${qs('json')}`));
    } catch (e) {
      setErr(e.message);
    }
  };

  const get = async (fmt) => {
    setErr('');
    try {
      await download(`/reports/${type}?${qs(fmt)}`, `${type}-report.${fmt}`);
    } catch (e) {
      setErr(e.message);
    }
  };

  const cols = report?.rows?.length
    ? Object.keys(report.rows[0]).map((k) => ({ h: k, f: (r) => r[k] }))
    : [];
}