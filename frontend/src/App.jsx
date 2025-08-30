import React, { useState } from 'react';
import Events from './pages/Events';
import EventForm from './pages/EventForm';
import MyRegistrations from './pages/MyRegistrations';
import Login from './pages/Login';
import Register from './pages/Register';
import Nav from './components/Nav';
import EventDetails from './pages/EventDetails';
import { useAuth } from './hooks/useAuth';
import { Toaster } from 'react-hot-toast';

export default function App() {
  const { user, login, logout } = useAuth();
  const [route, setRoute] = useState({ name: 'events', params: {} });
  const [reloadRegistrations, setReloadRegistrations] = useState(false);

  const navigate = (name, params = {}) => setRoute({ name, params });
  const triggerReload = () => setReloadRegistrations(prev => !prev);

  return (
    <div className="min-h-screen bg-slate-50">
      <Toaster position="top-right" />
      <Nav user={user} onNavigate={navigate} onLogout={logout} />
      <main className="container mx-auto p-4">
        {route.name === 'events' && (
          <Events onNavigate={navigate} user={user} onRegistered={triggerReload} />
        )}

        {route.name === 'event.create' && (
          <EventForm onDone={() => navigate('events')} user={user} onCreated={triggerReload} />
        )}

        {route.name === 'details' && (
          <EventDetails
            id={route.params.id}
            onNavigate={navigate}
            user={user}
            onRegistered={triggerReload}
          />
        )}

        {route.name === 'myregs' && (
          <MyRegistrations
            user={user}
            onNavigate={navigate}
            reload={reloadRegistrations}
            onRegistered={triggerReload}
          />
        )}

        {route.name === 'login' && <Login onLogin={login} onNavigate={navigate} />}
        {route.name === 'register' && <Register onRegister={login} onNavigate={navigate} />}
      </main>
    </div>
  );
}
