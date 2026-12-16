import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, Mail, User as UserIcon } from 'lucide-react';
import { CroniumLogo } from './CroniumLogo';
import { useProfileSync } from '../contexts/ProfileSyncContext';
import { errorMessage } from '../api/client';

type Mode = 'signin' | 'signup';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Sign in / create account, in the prototype's soft-violet style. */
export const AuthScreen: React.FC = () => {
  const { signIn, signUp, isSigningIn } = useProfileSync();
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignUp = mode === 'signup';

  const validate = (): string | null => {
    if (isSignUp && !name.trim()) return 'Enter your name.';
    if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address.';
    if (isSignUp && password.length < 8) return 'Use at least 8 characters for your password.';
    if (!password) return 'Enter your password.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSigningIn) return;
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    try {
      if (isSignUp) await signUp(name.trim(), email.trim(), password);
      else await signIn(email.trim(), password);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const switchMode = () => {
    setMode(isSignUp ? 'signin' : 'signup');
    setError(null);
  };

  const inputClass =
    'w-full rounded-xl border border-[#EAE8F4] bg-[#F8FAFC] py-3 pl-10 pr-3 text-[14px] text-[#14112C] placeholder:text-[#6F6A89] outline-none transition focus:border-[#CFC6FF] focus:bg-white focus:ring-2 focus:ring-[#EEEBFE] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="flex min-h-[var(--app-height,100dvh)] w-full items-center justify-center bg-[#F5F8FF] px-4 py-10 font-sans dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <CroniumLogo size="lg" className="rounded-2xl shadow-sm" />
          <h1 className="mt-4 text-[26px] font-extrabold tracking-tight text-[#14112C] dark:text-white">
            {isSignUp ? 'Create your Cronium account' : 'Welcome back to Cronium'}
          </h1>
          <p className="mt-1 text-[13px] text-[#524E6B] dark:text-slate-400">
            {isSignUp ? 'Find your communities, post, and message people you meet.' : 'Sign in to pick up where you left off.'}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-3 rounded-3xl border border-[#EAE8F4] bg-white p-6 shadow-[0_8px_30px_rgba(91,53,248,0.06)] dark:border-slate-800 dark:bg-slate-900"
        >
          {isSignUp && (
            <label className="relative block">
              <span className="sr-only">Name</span>
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F6A89]" />
              <input
                className={inputClass}
                type="text"
                autoComplete="name"
                placeholder="Your name"
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}
          <label className="relative block">
            <span className="sr-only">Email</span>
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F6A89]" />
            <input
              className={inputClass}
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="relative block">
            <span className="sr-only">Password</span>
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F6A89]" />
            <input
              className={`${inputClass} pr-10`}
              type={showPassword ? 'text' : 'password'}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              placeholder={isSignUp ? 'At least 8 characters' : 'Password'}
              maxLength={200}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#6F6A89] hover:bg-[#F4F3FB]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-medium text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSigningIn}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5B35F8] py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-[#4F46E5] disabled:opacity-70"
          >
            {isSigningIn && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-center text-[13px] text-[#524E6B] dark:text-slate-400">
          {isSignUp ? 'Already have an account?' : 'New to Cronium?'}{' '}
          <button type="button" onClick={switchMode} className="font-bold text-[#5B35F8] hover:underline">
            {isSignUp ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </div>
    </div>
  );
};

/** Shows a short loader while the session is checked, then sign-in or the app. */
export const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authReady, authUser } = useProfileSync();
  if (!authReady) {
    return (
      <div className="flex min-h-[var(--app-height,100dvh)] items-center justify-center bg-[#F5F8FF] dark:bg-slate-950" aria-busy="true">
        <Loader2 className="h-6 w-6 animate-spin text-[#5B35F8]" aria-label="Loading" />
      </div>
    );
  }
  return authUser ? <>{children}</> : <AuthScreen />;
};
