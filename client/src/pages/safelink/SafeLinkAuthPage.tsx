import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  MapPin,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { CAMPUS_AREAS, useSafeLink } from '../../context/SafeLinkContext';

export function SafeLinkAuthPage() {
  const navigate = useNavigate();
  const {
    settings,
    toggleLowGlareDark,
    registerSafeLinkAccount,
    authenticateSafeLinkAccount,
  } = useSafeLink();

  const dark = settings.lowGlareDark;

  const [tab, setTab] = useState<'signup' | 'signin'>('signup');
  const [hostelSectionOpen, setHostelSectionOpen] = useState(true);

  // Sign Up state (zero pre-filled dummy values)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showSignUpPwd, setShowSignUpPwd] = useState(false);

  const [campusArea, setCampusArea] = useState('');
  const [blockCode, setBlockCode] = useState('');
  const [blockName, setBlockName] = useState('');
  const [wing, setWing] = useState('');
  const [floor, setFloor] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [nightGate, setNightGate] = useState('');
  const [staircase, setStaircase] = useState('');
  const [entranceSide, setEntranceSide] = useState('');
  const [roommateName, setRoommateName] = useState('');
  const [roommatePhone, setRoommatePhone] = useState('');
  const [signUpError, setSignUpError] = useState<string | null>(null);

  // Sign In state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [signInError, setSignInError] = useState<string | null>(null);

  const pwdStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const strengthLabel =
    pwdStrength <= 1 ? 'Weak' : pwdStrength === 2 ? 'Fair' : pwdStrength === 3 ? 'Good' : 'Strong';

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError(null);

    if (fullName.trim().length < 2) {
      setSignUpError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSignUpError('Please enter a valid university email address.');
      return;
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setSignUpError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 6) {
      setSignUpError('Password must be at least 6 characters.');
      return;
    }
    if (!blockCode.trim() || !roomNumber.trim()) {
      setHostelSectionOpen(true);
      setSignUpError('Please enter your Hostel Block and Room Number.');
      return;
    }

    const res = registerSafeLinkAccount({
      name: fullName,
      email,
      phone,
      password,
      campusArea: campusArea || 'Boys Hostel',
      blockCode,
      blockName: blockName || blockCode,
      wing: wing || 'A',
      floor: Number(floor) || 1,
      roomNumber,
      nightGate: nightGate || 'Gate 2',
      staircase: staircase || 'Staircase A',
      entranceSide: entranceSide || 'Main Entrance',
      roommateName,
      roommatePhone,
    });

    if (!res.ok) {
      setSignUpError(res.error);
      return;
    }

    navigate('/safelink', { replace: true });
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
      setSignInError('Please enter a valid email address.');
      return;
    }
    if (!loginPassword) {
      setSignInError('Please enter your password.');
      return;
    }

    const res = authenticateSafeLinkAccount(loginEmail, loginPassword);
    if (!res.ok) {
      setSignInError(res.error);
      return;
    }

    navigate('/safelink', { replace: true });
  };

  const inputCls = `mt-1 w-full rounded-xl border px-3 py-2 text-xs ${
    dark
      ? 'border-[#2C3238] bg-[#14171A] text-white placeholder:text-slate-500'
      : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] placeholder:text-[#525860]'
  }`;

  return (
    <div
      className={`min-h-screen w-full transition-colors ${
        dark ? 'bg-[#0A0C0E] text-white' : 'bg-[#E8ECEA] text-[#111315]'
      }`}
    >
      <div
        className={`mx-auto flex min-h-screen w-full max-w-[430px] flex-col transition-colors sm:border-x sm:shadow-sm ${
          dark
            ? 'border-[#2C3238] bg-[#111315] text-white'
            : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
        }`}
      >
        {/* Top Bar */}
        <header
          className={`sticky top-0 z-40 border-b ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23] text-white'
              : 'border-[#E2E8E5] bg-white text-[#111315]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 px-3.5 py-3">
            <Link
              to="/safelink"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                dark
                  ? 'border-[#2C3238] bg-[#14171A] text-white hover:border-slate-500'
                  : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to SafeLink
            </Link>

            <button
              type="button"
              onClick={toggleLowGlareDark}
              aria-label={dark ? 'Switch to light mode' : 'Enable 2 A.M. Low-Glare Dark Mode'}
              className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                dark
                  ? 'border-[#4ADE80]/40 bg-[#14171A] text-[#4ADE80]'
                  : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
              }`}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 px-3.5 py-4 pb-10 space-y-4">
          {/* Branded Header Card */}
          <section
            className={`rounded-2xl border p-4 ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23]'
                : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
            }`}
          >
            <div className="flex flex-col items-center text-center gap-2">
              <div
                className={`inline-flex items-center justify-center rounded-2xl border p-1.5 ${
                  dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-white'
                }`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}safelink-logo.png`}
                  alt="2 A.M. SafeLink Logo"
                  data-testid="auth-brand-logo"
                  className="h-14 w-14 object-contain"
                />
              </div>
              <div>
                <div
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
                  }`}
                >
                  2 A.M. SafeLink
                </div>
                <h1 className="text-base font-extrabold leading-tight">
                  Welcome to 2 A.M. SafeLink
                </h1>
              </div>
            </div>
            <p
              className={`mt-2 text-center text-xs leading-relaxed ${
                dark ? 'text-slate-300' : 'text-[#525860]'
              }`}
            >
              Create your campus safety profile once to sync your hostel &amp; emergency details everywhere.
            </p>
          </section>

          {/* Segmented Tab Switcher */}
          <div
            role="tablist"
            aria-label="Authentication Mode"
            className={`grid grid-cols-2 gap-1.5 rounded-2xl border p-1.5 text-xs font-bold ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23]'
                : 'border-[#E2E8E5] bg-white'
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'signup'}
              onClick={() => {
                setTab('signup');
                setSignInError(null);
              }}
              className={`rounded-xl py-2 transition ${
                tab === 'signup'
                  ? 'bg-[#111315] text-white shadow-sm'
                  : dark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-[#525860] hover:text-[#111315]'
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'signin'}
              onClick={() => {
                setTab('signin');
                setSignUpError(null);
              }}
              className={`rounded-xl py-2 transition ${
                tab === 'signin'
                  ? 'bg-[#111315] text-white shadow-sm'
                  : dark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-[#525860] hover:text-[#111315]'
              }`}
            >
              Sign In
            </button>
          </div>

          {/* SIGN UP FORM */}
          {tab === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-3.5 text-xs" noValidate>
              {/* Personal Details */}
              <div
                className={`rounded-2xl border p-4 space-y-3 ${
                  dark
                    ? 'border-[#2C3238] bg-[#1B1F23]'
                    : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold text-sm">
                  <User
                    className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
                    aria-hidden="true"
                  />
                  Personal Details
                </div>

                <div>
                  <label htmlFor="su-name" className="block font-semibold">
                    Full Name
                  </label>
                  <input
                    id="su-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="su-email" className="block font-semibold">
                    University Email Address
                  </label>
                  <input
                    id="su-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="su-phone" className="block font-semibold">
                    Mobile Number (10 digits)
                  </label>
                  <input
                    id="su-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter 10-digit mobile number"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="su-password" className="block font-semibold">
                    Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="su-password"
                      type={showSignUpPwd ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password (min 6 chars)"
                      className={`w-full rounded-xl border px-3 py-2 pr-9 text-xs ${
                        dark
                          ? 'border-[#2C3238] bg-[#14171A] text-white placeholder:text-slate-500'
                          : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] placeholder:text-[#525860]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignUpPwd((p) => !p)}
                      aria-label={showSignUpPwd ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400"
                    >
                      {showSignUpPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  {password.length > 0 && (
                    <div className="mt-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`h-1.5 flex-1 rounded-full ${
                              pwdStrength >= step
                                ? pwdStrength >= 3
                                  ? 'bg-emerald-500'
                                  : 'bg-amber-400'
                                : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="mt-1 text-[10px] font-semibold text-slate-500">
                        Password strength: {strengthLabel}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Campus Hostel & Location Details (Collapsible) */}
              <div
                className={`rounded-2xl border ${
                  dark
                    ? 'border-[#2C3238] bg-[#1B1F23]'
                    : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setHostelSectionOpen((p) => !p)}
                  className="flex w-full items-center justify-between p-4 text-left"
                >
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <MapPin
                      className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
                      aria-hidden="true"
                    />
                    Campus Hostel &amp; Location Details
                  </div>
                  {hostelSectionOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {hostelSectionOpen && (
                  <div className="border-t border-slate-200/40 px-4 pb-4 pt-3 space-y-3">
                    <div>
                      <label htmlFor="su-area" className="block font-semibold">
                        Campus Area
                      </label>
                      <select
                        id="su-area"
                        value={campusArea}
                        onChange={(e) => setCampusArea(e.target.value)}
                        className={inputCls}
                      >
                        <option value="">Select campus area</option>
                        {CAMPUS_AREAS.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="su-block" className="block font-semibold">
                          Hostel Block
                        </label>
                        <input
                          id="su-block"
                          value={blockCode}
                          onChange={(e) => setBlockCode(e.target.value)}
                          placeholder="e.g. BH-6"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="su-bname" className="block font-semibold">
                          Hostel Name
                        </label>
                        <input
                          id="su-bname"
                          value={blockName}
                          onChange={(e) => setBlockName(e.target.value)}
                          placeholder="e.g. Boys Hostel 6"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="su-wing" className="block font-semibold">
                          Wing
                        </label>
                        <input
                          id="su-wing"
                          value={wing}
                          onChange={(e) => setWing(e.target.value)}
                          placeholder="e.g. B"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="su-floor" className="block font-semibold">
                          Floor
                        </label>
                        <input
                          id="su-floor"
                          type="number"
                          value={floor}
                          onChange={(e) => setFloor(e.target.value)}
                          placeholder="e.g. 2"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="su-room" className="block font-semibold">
                          Room Number
                        </label>
                        <input
                          id="su-room"
                          value={roomNumber}
                          onChange={(e) => setRoomNumber(e.target.value)}
                          placeholder="e.g. 214"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="su-gate" className="block font-semibold">
                          Nearest Open Night Gate
                        </label>
                        <input
                          id="su-gate"
                          value={nightGate}
                          onChange={(e) => setNightGate(e.target.value)}
                          placeholder="e.g. Gate 2"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="su-stair" className="block font-semibold">
                          Staircase
                        </label>
                        <input
                          id="su-stair"
                          value={staircase}
                          onChange={(e) => setStaircase(e.target.value)}
                          placeholder="e.g. Staircase B"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="su-side" className="block font-semibold">
                          Staircase Side
                        </label>
                        <input
                          id="su-side"
                          value={entranceSide}
                          onChange={(e) => setEntranceSide(e.target.value)}
                          placeholder="e.g. East Entrance"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="pt-1 border-t border-slate-200/40 space-y-2">
                      <div className="font-semibold text-[11px] text-slate-500">
                        Optional: Trusted Roommate / Floor Peer
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          aria-label="Trusted Roommate Name"
                          value={roommateName}
                          onChange={(e) => setRoommateName(e.target.value)}
                          placeholder="Peer name (optional)"
                          className={inputCls}
                        />
                        <input
                          aria-label="Trusted Roommate Phone"
                          value={roommatePhone}
                          onChange={(e) => setRoommatePhone(e.target.value)}
                          placeholder="Peer phone (optional)"
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {signUpError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900"
                >
                  {signUpError}
                </div>
              )}

              <button
                type="submit"
                data-testid="signup-submit-btn"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#111315] px-4 py-3.5 text-xs font-extrabold text-white shadow-sm hover:bg-black transition"
              >
                Create Account &amp; Sync Everywhere
                <ArrowRight className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
              </button>
            </form>
          )}

          {/* SIGN IN FORM */}
          {tab === 'signin' && (
            <form
              onSubmit={handleSignIn}
              className={`rounded-2xl border p-4 space-y-3.5 text-xs ${
                dark
                  ? 'border-[#2C3238] bg-[#1B1F23]'
                  : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
              }`}
              noValidate
            >
              <div>
                <label htmlFor="si-email" className="block font-semibold">
                  Email Address
                </label>
                <input
                  id="si-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Enter your email"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="si-password" className="block font-semibold">
                  Password
                </label>
                <div className="relative mt-1">
                  <input
                    id="si-password"
                    type={showLoginPwd ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`w-full rounded-xl border px-3 py-2 pr-9 text-xs ${
                      dark
                        ? 'border-[#2C3238] bg-[#14171A] text-white placeholder:text-slate-500'
                        : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] placeholder:text-[#525860]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPwd((p) => !p)}
                    aria-label={showLoginPwd ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400"
                  >
                    {showLoginPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span>Remember me on this device</span>
              </label>

              {signInError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900"
                >
                  {signInError}
                </div>
              )}

              <button
                type="submit"
                data-testid="signin-submit-btn"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#111315] px-4 py-3 text-xs font-extrabold text-white hover:bg-black transition"
              >
                Sign In
                <ArrowRight className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
              </button>

              <p className="text-center text-[11px] text-[#525860]">
                New to SafeLink?{' '}
                <button
                  type="button"
                  onClick={() => setTab('signup')}
                  className={`font-bold underline ${dark ? 'text-[#4ADE80]' : 'text-[#15803D]'}`}
                >
                  Switch to Sign Up
                </button>
              </p>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
