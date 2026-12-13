import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-slate-600">
        Verifying session…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <Lock className="mx-auto h-10 w-10 text-coral-600" aria-hidden="true" />
          <h1 className="mt-3 text-lg font-bold text-slate-900">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account role (<strong>{user.role}</strong>) does not have permission to open this portal.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/"
              className="rounded-xl bg-night-900 px-4 py-2 text-sm font-semibold text-white hover:bg-night-800"
            >
              Return to Dashboard
            </Link>
            <Link
              to="/e/SL-BH6-B-214"
              className="rounded-xl bg-coral-600 px-4 py-2 text-sm font-semibold text-white hover:bg-coral-700"
            >
              Emergency Flow
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
