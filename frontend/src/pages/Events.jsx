import React, { useEffect, useState } from 'react';
import API from '../api';
import EventCard from '../components/EventCard';
import { toast } from 'react-hot-toast';

export default function Events({ onNavigate, user, onRegistered }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState({}); 

  const load = async () => {
    setLoading(true);
    try {
      const res = await API.get('/events');
      setEvents(res.data || []);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setLoadingFor = (id, val) =>
    setActionLoading((prev) => ({ ...prev, [id]: !!val }));

  const register = async (id) => {
    if (!user) {
      toast('Please login to register', { icon: '🔒' });
      return onNavigate('login');
    }

    setLoadingFor(id, true);
    try {
      await API.post(`/events/${id}/register`);
      toast.success('Registered successfully');
      await load();
      if (onRegistered) onRegistered();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to register';
      toast.error(msg);
      await load(); 
    } finally {
      setLoadingFor(id, false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white">
      {/* Hero section */}
      <section className="text-center py-16 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-b-3xl shadow">
        <h2 className="text-4xl font-bold mb-4">
          Discover & Join Exciting Events with{' '}
          <span className="text-yellow-300">Evento</span>
        </h2>
        <p className="max-w-2xl mx-auto text-lg text-indigo-100">
          Explore, create, and manage events seamlessly. Your one-stop
          destination for unforgettable experiences.
        </p>
      </section>

      {/* Toolbar */}
      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold text-slate-800">
            Upcoming Events
          </h3>
          <p className="text-sm text-slate-500">
            Browse and register for events that interest you
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or location"
            className="border rounded-lg px-4 py-2 w-72 focus:ring-2 focus:ring-indigo-400 outline-none"
            aria-label="Search events"
          />
          <button
            onClick={() => onNavigate('event.create')}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white shadow hover:bg-indigo-700 transition"
          >
            + Create Event
          </button>
        </div>
      </div>

      {/* Event list */}
      <div className="max-w-7xl mx-auto px-6 pb-12">
        {loading ? (
          <div className="text-center py-16 text-slate-500">
            Loading events…
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm">
            <div className="mb-3 text-xl font-medium">No upcoming events</div>
            <div className="text-slate-500">
              Be the first to create an event and get people together.
            </div>
            <div className="mt-6">
              <button
                onClick={() => onNavigate('event.create')}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition"
              >
                Create an Event
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {events
              .filter((ev) => {
                if (!search) return true;
                const q = search.toLowerCase();
                return (
                  ev.title.toLowerCase().includes(q) ||
                  (ev.location || '').toLowerCase().includes(q)
                );
              })
              .map((ev) => (
                <EventCard
                  key={ev.id}
                  e={ev}
                  onView={() => onNavigate('details', { id: ev.id })}
                  onRegister={register}
                  actionLoading={!!actionLoading[ev.id]}
                  isCreator={user?.id === ev.created_by}
                />
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
