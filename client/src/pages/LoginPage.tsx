import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

function redirectPathForRole(role: UserRole) {
  if (role === 'ADMIN') return '/portal/admin';
  if (role === 'RESPONDER') return '/portal/responder';
  return '/portal/student';
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return <Navigate to={redirectPathForRole(user.role)} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      navigate(redirectPathForRole(loggedIn.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-night-950 text-coral-500">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Portal Sign In</h1>
            <p className="text-xs text-slate-500">
              Student history, Responder dispatch desk &amp; Admin setup
            </p>
          </div>
        </div>

      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
        Need emergency help right now?{' '}
        <Link to="/safelink/emergency/select-problem" className="font-bold underline text-coral-700">
          Open SafeLink SOS without signing in →
        </Link>
      </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-slate-800">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@campus.edu.test"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-night-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-slate-800">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-night-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
              role="alert"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-night-950 px-4 py-3 text-sm font-bold text-white hover:bg-night-800 disabled:opacity-60 transition"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          Don&apos;t have a student portal account?{' '}
          <Link to="/register" className="font-bold text-night-950 underline">
            Create Student Account
          </Link>
        </p>

        {/* Development Seed Reference (uses real server-side password check) */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] text-slate-600">
          <div className="font-bold text-slate-800">
            Development Seed Accounts (Demo Only — Verified by Server)
          </div>
          <ul className="mt-1.5 space-y-1 font-mono">
            <li>Student: student.h1@campus.edu.test</li>
            <li>Guard (Responder): guard.rakesh@campus.edu.test</li>
            <li>Admin: admin.safelink@campus.edu.test</li>
          </ul>
          <p className="mt-1.5 text-slate-500">
            Passwords are configured in <code>.env</code> / <code>server/prisma/seed.ts</code> (see README).
          </p>
        </div>
      </div>
    </div>
  );
}
