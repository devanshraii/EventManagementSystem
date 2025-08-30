import React, { useState } from 'react';
import API from '../api';
import { toast } from 'react-hot-toast';

export default function EventForm({ onDone, user, onCreated }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    date_time: '',
    location: '',
    max_capacity: 10
  });
  const [loading, setLoading] = useState(false);

  if (!user) return <div className="p-6 text-slate-600">Please login to create events.</div>;

  const validate = () => {
    if (form.title.trim().length < 3) return 'Title must be at least 3 characters';
    if (!form.date_time) return 'Please choose date and time';
    if (new Date(form.date_time) < new Date()) return 'Event date must be in the future';
    if (!Number.isInteger(Number(form.max_capacity)) || Number(form.max_capacity) < 1) return 'Capacity must be a positive integer';
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return toast.error(err);

    setLoading(true);
    try {
      await API.post('/events', form);
      toast.success('Event created');
      if (onCreated) onCreated();
      onDone();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded shadow">
      <h3 className="text-lg font-semibold mb-4">Create event</h3>
      <form onSubmit={submit} className="space-y-3">
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="w-full border px-3 py-2 rounded" />
        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="w-full border px-3 py-2 rounded" />
        <input required type="datetime-local" value={form.date_time} onChange={(e) => setForm({ ...form, date_time: e.target.value })} className="w-full border px-3 py-2 rounded" />
        <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" className="w-full border px-3 py-2 rounded" />
        <input required type="number" min="1" value={form.max_capacity} onChange={(e) => setForm({ ...form, max_capacity: Number(e.target.value) })} className="w-full border px-3 py-2 rounded" />
        <div className="flex gap-2">
          <button disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded">
            {loading ? 'Creating…' : 'Create'}
          </button>
          <button type="button" onClick={() => onDone()} className="px-4 py-2 border rounded">Cancel</button>
        </div>
      </form>
    </div>
  );
}
