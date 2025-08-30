import React, { useEffect, useState } from 'react';
import API from '../api';
import dayjs from 'dayjs';
import { toast } from 'react-hot-toast';

export default function EventDetails({ id, onNavigate, user, onRegistered }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/events/${id}`);
      setEvent(res.data);
    } catch (e) {
      toast.error('Failed to load details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const register = async () => {
    if (!user) return onNavigate('login');
    try {
      await API.post(`/events/${id}/register`);
      toast.success('Registered');
      load();
      if (onRegistered) onRegistered();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const cancel = async () => {
    try {
      await API.delete(`/events/${id}/register`);
      toast.success('Cancelled');
      load();
      if (onRegistered) onRegistered();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const del = async () => {
    if (!confirm('Delete event?')) return;
    try {
      await API.delete(`/events/${id}`);
      toast.success('Deleted');
      onNavigate('events');
      if (onRegistered) onRegistered();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  if (loading || !event) return <div>Loading...</div>;

  const spots = event.max_capacity - (event.registration_count || 0);

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold">{event.title}</h2>
      <div className="text-sm text-slate-600 mt-2">{event.description}</div>
      <div className="mt-3 text-sm text-slate-500">
        <div>{dayjs(event.date_time).format('MMM D, YYYY h:mm A')}</div>
        <div>{event.location}</div>
        <div>Capacity: {event.max_capacity}</div>
        <div>Registered: {event.registration_count}</div>
        <div>Spots left: {Math.max(0, spots)}</div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={register}
          className="px-3 py-2 bg-indigo-600 text-white rounded"
        >
          Register
        </button>
        <button
          onClick={cancel}
          className="px-3 py-2 bg-red-600 text-white rounded"
        >
          Cancel registration
        </button>
        {user?.id === event.created_by && (
          <>
            <button onClick={del} className="px-3 py-2 border rounded">
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
