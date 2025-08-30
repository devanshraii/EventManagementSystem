import React, { useEffect, useState } from 'react';
import API from '../api';
import EventCard from '../components/EventCard';
import { toast } from 'react-hot-toast';

export default function MyRegistrations({ user, onNavigate, reload, onRegistered }) {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/users/${user.id}/registrations`);
      setRegs(res.data || []);
    } catch (e) {
      toast.error('Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (user) load(); }, [user, reload]);

  const setLoadingFor = (id, val) => setActionLoading(prev => ({ ...prev, [id]: !!val }));

  const cancel = async (id) => {
    setLoadingFor(id, true);
    try {
      await API.delete(`/events/${id}/register`);
      toast.success('Cancelled registration');
      await load();
      if (onRegistered) onRegistered();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to cancel');
    } finally {
      setLoadingFor(id, false);
    }
  };

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">My Registrations</h3>

      {loading ? (
        <div className="p-6">Loading your registrations…</div>
      ) : regs.length === 0 ? (
        <div className="text-center p-8 text-slate-500">
          You have no registrations yet.
          <div className="mt-4">
            <button onClick={() => onNavigate('events')} className="px-4 py-2 bg-indigo-600 text-white rounded">Browse events</button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {regs.map(r => (
            <EventCard
              key={r.reg_id}
              e={r}
              onView={() => onNavigate('details', { id: r.id })}
              onCancel={cancel}
              actionLoading={!!actionLoading[r.id]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
