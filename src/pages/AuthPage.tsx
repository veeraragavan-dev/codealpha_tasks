import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_BANNER_IMAGE } from '../data/seed';

interface AuthPageProps {
  initialMode: 'login' | 'register' | 'forgot';
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode }) => {
  const { login, register, navigate } = useStore();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setResetSent(false);
  }, [initialMode]);

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'forgot') {
      if (!validateEmail(email)) {
        setError('Please enter a valid email address.');
        return;
      }
      setResetSent(true);
      return;
    }

    if (mode === 'login') {
      if (!validateEmail(email)) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      const res = login(email, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      if (email.trim().toLowerCase() === 'admin@shopease.com') {
        navigate({ name: 'admin', tab: 'overview' });
      } else {
        navigate({ name: 'home' });
      }
      return;
    }

    // Register mode
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const res = register({ full_name: fullName, email, phone, password });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate({ name: 'home' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Visual Side */}
        <div className="hidden lg:flex lg:col-span-5 relative bg-slate-900 text-white p-10 flex-col justify-between overflow-hidden">
          <img
            src={HERO_BANNER_IMAGE}
            alt="ShopEase curated store collection"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/70 to-indigo-950/60"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <span
              className="text-xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Shop<span className="text-blue-400">Ease</span>
            </span>
          </div>

          <div className="relative z-10 space-y-3">
            <h2 className="text-2xl font-bold leading-snug">
              Faster checkout, live order tracking, and member-only savings.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Manage your deliveries, write verified product reviews, and keep every purchase in
              one organized order history.
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12">
          <div className="max-w-md mx-auto space-y-6">
            {mode !== 'forgot' ? (
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create Account
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setResetSent(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            )}

            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {mode === 'login'
                  ? 'Welcome back'
                  : mode === 'register'
                  ? 'Create your account'
                  : 'Reset your password'}
              </h1>
              <p className="text-sm text-slate-600">
                {mode === 'login'
                  ? 'Sign in with your ShopEase email and password.'
                  : mode === 'register'
                  ? 'Join ShopEase for fast checkout and full order history.'
                  : 'Enter your email address and we will send reset instructions.'}
              </p>
            </div>

            {resetSent ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  Reset link sent
                </div>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  If an account exists for <span className="font-medium">{email}</span>, a password
                  reset link has been queued. Check your inbox.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-name" className="text-xs font-semibold text-slate-700">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>

                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-phone" className="text-xs font-semibold text-slate-700">
                      Phone Number (optional)
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (415) 555-0199"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                )}

                {mode !== 'forgot' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="auth-password" className="text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot');
                            setError('');
                          }}
                          className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative flex items-center">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-confirm" className="text-xs font-semibold text-slate-700">
                      Confirm Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="auth-confirm"
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {error && (
                  <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {mode === 'login'
                    ? 'Sign In'
                    : mode === 'register'
                    ? 'Create Account'
                    : 'Send Reset Link'}
                </button>
              </form>
            )}

            {mode === 'login' && (
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <p className="text-xs text-slate-500">Quick fill demo account:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('priya.menon@example.com');
                      setPassword('ShopEase@2026');
                      setError('');
                    }}
                    className="h-8 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                  >
                    Customer Account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('admin@shopease.com');
                      setPassword('Admin@123');
                      setError('');
                    }}
                    className="h-8 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-xs font-medium text-indigo-700 transition-colors cursor-pointer"
                  >
                    Admin Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
