import React, { useState } from 'react';
import API from '../api';
import { toast } from 'react-hot-toast';

export default function Register({ onRegister, onNavigate }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/register', { name, email, password });
      onRegister(res.data.token, res.data.user);
      toast.success('Account created successfully');
      onNavigate('events');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto bg-white p-6 rounded shadow">
      <h3 className="text-lg font-semibold mb-4">Register</h3>
      <form onSubmit={submit} className="space-y-3">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full border px-3 py-2 rounded"
        />
        <button
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2 rounded"
        >
          {loading ? 'Registering…' : 'Register'}
        </button>
      </form>
      <div className="mt-3 text-sm text-center">
        Already have an account?{' '}
        <button
          onClick={() => onNavigate('login')}
          className="text-indigo-600 underline"
        >
          Login
        </button>
      </div>
    </div>
  );
}
