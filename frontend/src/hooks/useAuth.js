import { useState, useEffect } from 'react';

export function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ems_user'));
    } catch (e) { return null; }
  });

  useEffect(() => {
    if (user) localStorage.setItem('ems_user', JSON.stringify(user));
    else localStorage.removeItem('ems_user');
  }, [user]);

  const login = (token, user) => {
    localStorage.setItem('ems_token', token);
    setUser(user);
  };
  const logout = () => {
    localStorage.removeItem('ems_token');
    localStorage.removeItem('ems_user');
    setUser(null);
  };

  return { user, login, logout };
}
