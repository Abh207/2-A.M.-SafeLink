import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SafeLinkProvider } from './context/SafeLinkContext';
import { TouchShell } from './components/TouchShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomeDashboard } from './pages/HomeDashboard';
import { SafeLinkPage } from './pages/SafeLinkPage';
import { SafeLinkAuthPage } from './pages/safelink/SafeLinkAuthPage';
import { DemoCampusModulePage } from './pages/DemoCampusModulePage';
import { EmergencySelectProblemPage } from './pages/safelink/EmergencySelectProblemPage';
import { EmergencyChooseActionPage } from './pages/safelink/EmergencyChooseActionPage';
import { EmergencyFirstAidPage } from './pages/safelink/EmergencyFirstAidPage';
import { EmergencyDetailsPage } from './pages/safelink/EmergencyDetailsPage';
import { IncidentsSubpage } from './pages/safelink/IncidentsSubpage';
import { FirstAidSubpage } from './pages/safelink/FirstAidSubpage';
import { LocationSubpage } from './pages/safelink/LocationSubpage';
import { ContactsSubpage } from './pages/safelink/ContactsSubpage';
import { OfflineCallSubpage } from './pages/safelink/OfflineCallSubpage';
import { ResponderSubpage } from './pages/safelink/ResponderSubpage';
import { AnnouncementsSubpage } from './pages/safelink/AnnouncementsSubpage';
import { ProfileSubpage } from './pages/safelink/ProfileSubpage';
import { AdminSubpage } from './pages/safelink/AdminSubpage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StudentPortalPage } from './pages/StudentPortalPage';
import { ResponderPortalPage } from './pages/ResponderPortalPage';
import { AdminPortalPage } from './pages/AdminPortalPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Dedicated 2 A.M. SafeLink Mobile Hub & Multi-Step Emergency Flow (Zero Login Required) */}
      <Route path="/safelink" element={<SafeLinkPage />} />
      <Route path="/safelink/auth" element={<SafeLinkAuthPage />} />
      <Route path="/safelink/emergency/select-problem" element={<EmergencySelectProblemPage />} />
      <Route path="/safelink/emergency/choose-action" element={<EmergencyChooseActionPage />} />
      <Route path="/safelink/emergency/first-aid" element={<EmergencyFirstAidPage />} />
      <Route path="/safelink/emergency/details" element={<EmergencyDetailsPage />} />
      <Route path="/emergency" element={<Navigate to="/safelink/emergency/select-problem" replace />} />

      {/* 9 Active SafeLink Module Sub-Pages (No QR / No Settings Tile) */}
      <Route path="/safelink/incidents" element={<IncidentsSubpage />} />
      <Route path="/safelink/announcements" element={<AnnouncementsSubpage />} />
      <Route path="/safelink/responder" element={<ResponderSubpage />} />
      <Route path="/safelink/contacts" element={<ContactsSubpage />} />
      <Route path="/safelink/first-aid" element={<FirstAidSubpage />} />
      <Route path="/safelink/location" element={<LocationSubpage />} />
      <Route path="/safelink/map" element={<LocationSubpage />} />
      <Route path="/safelink/profile" element={<ProfileSubpage />} />
      <Route path="/safelink/admin" element={<AdminSubpage />} />
      <Route path="/safelink/offline-call" element={<OfflineCallSubpage />} />

      {/* LPU Touch Main Dashboard & Campus Demo Pages */}
      <Route
        path="/"
        element={
          <TouchShell title="Dashboard">
            <HomeDashboard />
          </TouchShell>
        }
      />
      <Route
        path="/campus/:slug"
        element={
          <TouchShell title="Campus Demo">
            <DemoCampusModulePage />
          </TouchShell>
        }
      />
      <Route
        path="/incidents"
        element={<Navigate to="/safelink/incidents" replace />}
      />
      <Route
        path="/login"
        element={
          <TouchShell title="Sign In">
            <LoginPage />
          </TouchShell>
        }
      />
      <Route
        path="/register"
        element={
          <TouchShell title="Sign Up">
            <RegisterPage />
          </TouchShell>
        }
      />
      <Route
        path="/portal/student"
        element={
          <TouchShell title="My Profile" wide>
            <ProtectedRoute allowedRoles={['STUDENT', 'RESPONDER', 'ADMIN']}>
              <StudentPortalPage />
            </ProtectedRoute>
          </TouchShell>
        }
      />
      <Route
        path="/portal/responder"
        element={
          <TouchShell title="Responder Desk" wide>
            <ProtectedRoute allowedRoles={['RESPONDER', 'ADMIN']}>
              <ResponderPortalPage />
            </ProtectedRoute>
          </TouchShell>
        }
      />
      <Route
        path="/portal/admin"
        element={
          <TouchShell title="Admin Setup" wide>
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminPortalPage />
            </ProtectedRoute>
          </TouchShell>
        }
      />
      <Route
        path="*"
        element={
          <TouchShell title="SafeLink">
            <div className="px-4 py-16 text-center">
              <h2 className="text-xl font-bold text-[#262626]">Page Not Found</h2>
              <p className="mt-2 text-xs text-[#666666]">
                If you need late-night hostel assistance, open 2 A.M. SafeLink directly.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link
                  to="/safelink"
                  className="rounded-xl bg-[#E53935] px-4 py-2.5 text-xs font-bold text-white"
                >
                  Open 2 A.M. SafeLink
                </Link>
                <Link
                  to="/"
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#262626]"
                >
                  Dashboard
                </Link>
              </div>
            </div>
          </TouchShell>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SafeLinkProvider>
          <AppRoutes />
        </SafeLinkProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
