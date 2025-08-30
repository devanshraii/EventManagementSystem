import React from 'react';

export default function Nav({ user, onNavigate, onLogout }) {
  return (
    <nav className="bg-white shadow">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('events')} className="text-lg font-semibold">Evento</button>
          <button className="text-sm text-slate-500" onClick={() => onNavigate('events')}>Explore</button>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={() => onNavigate('event.create')}>Create</button>
              <button className="px-3 py-2 rounded border" onClick={() => onNavigate('myregs')}>My Registrations</button>

              <div className="flex items-center gap-2 ml-2">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-medium">
                  {user.name?.slice(0,1).toUpperCase() || 'U'}
                </div>
                <div className="text-sm text-slate-600 mr-2">{user.name}</div>
                <button className="px-3 py-2 rounded bg-slate-100" onClick={() => { onLogout(); onNavigate('events'); }}>Logout</button>
              </div>
            </>
          ) : (
            <>
              <button className="px-3 py-2 rounded border" onClick={() => onNavigate('login')}>Login</button>
              <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={() => onNavigate('register')}>Sign up</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
