import { useState } from 'react';
import { api, useLoad } from '../api.js';
import { useAuth } from '../auth.jsx';

const LABEL = { open: 'Open', in_review: 'In review', resolved: 'Resolved' };

export default function Issues() {
  const { user } = useAuth();
  const staff = user.role !== 'student';
  const { data: issues, reload } = useLoad(() => api('/issues'), []);
  const { data: courses } = useLoad(() => (staff ? Promise.resolve([]) : api('/courses')), []);
  const [sel, setSel] = useState(null);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ course: '', title: '', description: '' });
  const [comment, setComment] = useState('');
  const cur = (issues || []).find((i) => i._id === sel);

  // Creates a new course issue for the logged-in student and selects it
  const create = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const i = await api('/issues', {
        method: 'POST',
        body: { ...form, course: form.course || courses?.[0]?._id },
      });
      setForm({ course: '', title: '', description: '' });
      await reload();
      setSel(i._id);
      setMsg('Your issue was sent to the course coordinator.');
    } catch (x) {
      setMsg(x.message);
    }
  };

  // Runs a status update or comment action and refreshes the issues list
  const act = (fn) => async () => {
    setMsg('');
    try {
      await fn();
      setComment('');
      await reload();
    } catch (x) {
      setMsg(x.message);
    }
  };
}