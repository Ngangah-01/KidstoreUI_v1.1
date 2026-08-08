import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowLeft, Loader2, ShieldCheck, Truck, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function BagIcon({ className = 'size-5' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
    </svg>
  );
}

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { level: 1, label: 'Weak', color: '#f43f5e' };
  if (score === 2) return { level: 2, label: 'Fair', color: '#f59e0b' };
  if (score === 3) return { level: 3, label: 'Good', color: '#6366f1' };
  return { level: 4, label: 'Strong', color: '#10b981' };
}

function TextField({ id, label, type = 'text', icon: Icon, value, onChange, placeholder, error, autoComplete, inputRef, style }) {
  return (
    <div className="auth-field flex flex-col gap-1.5" style={style}>
      <label className="text-[11px] font-semibold tracking-wide uppercase text-gray-500" htmlFor={id}>
        {label}
      </label>
      <div
        className={`auth-input flex items-center gap-2.5 px-3.5 py-2.5 border rounded-2xl bg-[#fafafc] transition-[border-color,box-shadow,background] duration-200 ${
          error
            ? 'border-rose-400 bg-rose-50/40'
            : 'border-gray-200/90 focus-within:border-indigo-400 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(97,95,255,0.12)]'
        }`}
      >
        {Icon && <Icon className="size-4 text-indigo-400/80 shrink-0" strokeWidth={2} />}
        <input
          ref={inputRef}
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full min-w-0 outline-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400"
        />
      </div>
      {error && <p className="text-[11px] text-rose-500 pl-0.5">{error}</p>}
    </div>
  );
}

function PasswordField({ id, label, value, onChange, placeholder, error, autoComplete, showStrength, style }) {
  const [visible, setVisible] = useState(false);
  const strength = getPasswordStrength(value);

  return (
    <div className="auth-field flex flex-col gap-1.5" style={style}>
      <label className="text-[11px] font-semibold tracking-wide uppercase text-gray-500" htmlFor={id}>
        {label}
      </label>
      <div
        className={`auth-input flex items-center gap-2.5 px-3.5 py-2.5 border rounded-2xl bg-[#fafafc] transition-[border-color,box-shadow,background] duration-200 ${
          error
            ? 'border-rose-400 bg-rose-50/40'
            : 'border-gray-200/90 focus-within:border-indigo-400 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(97,95,255,0.12)]'
        }`}
      >
        <Lock className="size-4 text-indigo-400/80 shrink-0" strokeWidth={2} />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full min-w-0 outline-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="text-gray-400 shrink-0 hover:text-indigo-500 transition-colors p-0.5"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {showStrength && value.length > 0 && (
        <div className="flex items-center gap-2 pt-0.5">
          <div className="flex-1 flex gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="h-1 flex-1 rounded-full transition-colors duration-300"
                style={{ background: i < strength.level ? strength.color : '#e5e7eb' }}
              />
            ))}
          </div>
          <span className="text-[10px] font-semibold" style={{ color: strength.color }}>
            {strength.label}
          </span>
        </div>
      )}
      {error && <p className="text-[11px] text-rose-500 pl-0.5">{error}</p>}
    </div>
  );
}

function FormAlert({ message }) {
  if (!message) return null;
  return (
    <div className="auth-alert rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-600 leading-relaxed">
      {message}
    </div>
  );
}

function LoginForm({ active, returnTo = '/' }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const emailRef = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!active) return undefined;
    const t = setTimeout(() => emailRef.current?.focus(), 480);
    return () => clearTimeout(t);
  }, [active]);

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email.';
    if (!password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const signedInUser = await login(email.trim(), password);
      void remember;
      navigate(signedInUser.role === 'admin' ? '/admin' : returnTo, { replace: true });
    } catch (err) {
      setFormError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="auth-form-inner flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <FormAlert message={formError} />

      <TextField
        id="loginEmail"
        label="Email"
        type="email"
        icon={Mail}
        value={email}
        onChange={setEmail}
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email}
        inputRef={emailRef}
        style={{ '--i': 0 }}
      />
      <PasswordField
        id="loginPassword"
        label="Password"
        value={password}
        onChange={setPassword}
        placeholder="••••••••"
        autoComplete="current-password"
        error={errors.password}
        style={{ '--i': 1 }}
      />

      <div className="auth-field flex items-center justify-between" style={{ '--i': 2 }}>
        <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={remember}
            onChange={() => setRemember((r) => !r)}
            className="accent-indigo-500 size-3.5"
          />
          Keep me signed in
        </label>
        <span className="text-xs font-semibold text-indigo-400/80 cursor-default" title="Coming soon">
          Forgot password?
        </span>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="auth-field auth-submit w-full flex items-center justify-center gap-2 text-sm font-bold text-white rounded-2xl py-3.5 mt-1 disabled:opacity-60 disabled:cursor-not-allowed"
        style={{ '--i': 3 }}
      >
        {submitting && <Loader2 className="size-4 animate-spin" />}
        {submitting ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  );
}

function SignupForm({ active, returnTo = '/' }) {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const firstNameRef = useRef(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!active) return undefined;
    const t = setTimeout(() => firstNameRef.current?.focus(), 480);
    return () => clearTimeout(t);
  }, [active]);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const mismatch = form.confirm.length > 0 && form.password !== form.confirm;

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = 'First name is required.';
    if (!form.lastName.trim()) next.lastName = 'Last name is required.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email.';
    if (!form.phone.trim()) next.phone = 'Phone number is required.';
    else {
      const digits = form.phone.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) next.phone = 'Enter a valid phone number.';
    }
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (!form.confirm) next.confirm = 'Confirm your password.';
    else if (form.password !== form.confirm) next.confirm = "Passwords don't match.";
    if (!agreed) next.agreed = 'Please accept the terms to continue.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await signup({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      navigate(returnTo, { replace: true });
    } catch (err) {
      setFormError(err.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="auth-form-inner flex flex-col gap-2.5" onSubmit={handleSubmit} noValidate>
      <FormAlert message={formError} />

      <div className="grid grid-cols-2 gap-3">
        <TextField
          id="signupFirstName"
          label="First name"
          icon={User}
          value={form.firstName}
          onChange={set('firstName')}
          placeholder="Jane"
          autoComplete="given-name"
          error={errors.firstName}
          inputRef={firstNameRef}
          style={{ '--i': 0 }}
        />
        <TextField
          id="signupLastName"
          label="Last name"
          value={form.lastName}
          onChange={set('lastName')}
          placeholder="Doe"
          autoComplete="family-name"
          error={errors.lastName}
          style={{ '--i': 1 }}
        />
      </div>

      <TextField
        id="signupEmail"
        label="Email"
        type="email"
        icon={Mail}
        value={form.email}
        onChange={set('email')}
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email}
        style={{ '--i': 2 }}
      />
      <TextField
        id="signupPhone"
        label="Phone"
        icon={Phone}
        value={form.phone}
        onChange={set('phone')}
        placeholder="+254 7__ ___ ___"
        autoComplete="tel"
        error={errors.phone}
        style={{ '--i': 3 }}
      />
      <PasswordField
        id="signupPassword"
        label="Password"
        value={form.password}
        onChange={set('password')}
        placeholder="At least 8 characters"
        autoComplete="new-password"
        error={errors.password}
        showStrength
        style={{ '--i': 4 }}
      />
      <PasswordField
        id="signupConfirm"
        label="Confirm password"
        value={form.confirm}
        onChange={set('confirm')}
        placeholder="Re-enter password"
        autoComplete="new-password"
        error={errors.confirm || (mismatch ? "Passwords don't match." : '')}
        style={{ '--i': 5 }}
      />

      <label className="auth-field flex items-start gap-2.5 text-xs text-gray-500 cursor-pointer select-none" style={{ '--i': 6 }}>
        <input
          type="checkbox"
          checked={agreed}
          onChange={() => setAgreed((a) => !a)}
          className="accent-indigo-500 size-3.5 mt-0.5"
        />
        <span>
          I agree to the Terms of Service and Privacy Policy
          {errors.agreed && <span className="block text-rose-500 mt-1">{errors.agreed}</span>}
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting || mismatch}
        className="auth-field auth-submit w-full flex items-center justify-center gap-2 text-sm font-bold text-white rounded-2xl py-3.5 mt-0.5 disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ '--i': 7 }}
      >
        {submitting && <Loader2 className="size-4 animate-spin" />}
        {submitting ? 'Creating account…' : 'Create Account'}
      </button>
    </form>
  );
}

function OverlayPanel({ side, title, body, buttonLabel, onSwitch }) {
  return (
    <div className={`auth-overlay-panel auth-overlay-${side}`}>
      <div className="auth-overlay-content">
        <div className="flex items-center gap-2 mb-5 text-white/90">
          <BagIcon className="size-5" />
          <span className="font-bold text-lg tracking-tight">DropShop</span>
        </div>
        <h2 className="auth-display text-3xl xl:text-[2.15rem] font-semibold text-white leading-[1.15] mb-3">
          {title}
        </h2>
        <p className="text-white/75 text-sm leading-relaxed max-w-[280px] mb-6">{body}</p>
        <button type="button" onClick={onSwitch} className="auth-ghost-btn">
          {buttonLabel}
        </button>
        <div className="mt-7 flex flex-col gap-2.5 text-white/65 text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-3.5 shrink-0" />
            <span>Secure checkout & encrypted sessions</span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="size-3.5 shrink-0" />
            <span>Fast delivery on everyday essentials</span>
          </div>
          <div className="flex items-center gap-2">
            <Heart className="size-3.5 shrink-0" />
            <span>Wishlist & order tracking built in</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModePill({ mode, onSwitch }) {
  return (
    <div className="auth-pill relative flex p-1 rounded-full bg-gray-100/90" role="tablist" aria-label="Account mode">
      <span
        className="auth-pill-thumb absolute top-1 bottom-1 rounded-full bg-white shadow-sm"
        style={{
          left: mode === 'login' ? '4px' : 'calc(50%)',
          width: 'calc(50% - 4px)',
        }}
        aria-hidden
      />
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'login'}
        onClick={() => onSwitch('login')}
        className={`relative z-10 flex-1 text-sm font-semibold py-2.5 rounded-full transition-colors duration-300 ${
          mode === 'login' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        Sign In
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'signup'}
        onClick={() => onSwitch('signup')}
        className={`relative z-10 flex-1 text-sm font-semibold py-2.5 rounded-full transition-colors duration-300 ${
          mode === 'signup' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        Sign Up
      </button>
    </div>
  );
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const requestedReturn = searchParams.get('returnTo');
  const returnTo =
    requestedReturn?.startsWith('/') && !requestedReturn.startsWith('//') ? requestedReturn : '/';
  const [mode, setMode] = useState(initialMode);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const isSignup = mode === 'signup';

  useEffect(() => {
    if (!loading && user) {
      navigate(user.role === 'admin' ? '/admin' : returnTo, { replace: true });
    }
  }, [loading, user, navigate, returnTo]);

  const switchMode = (next) => {
    if (next === mode) return;
    setMode(next);
    const nextParams = {};
    if (next === 'signup') nextParams.mode = 'signup';
    if (requestedReturn) nextParams.returnTo = requestedReturn;
    setSearchParams(nextParams, { replace: true });
  };

  if (loading) {
    return (
      <div className="auth-page fixed inset-0 z-50 flex items-center justify-center">
        <Loader2 className="size-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div data-auth-page className="auth-page fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="auth-ambient" aria-hidden />

      <div className="relative w-full max-w-[980px] my-auto">
        <Link to="/" className="auth-back inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-indigo-500 mb-4 sm:mb-5 transition-colors">
          <ArrowLeft className="size-3.5" />
          Back to shop
        </Link>

        {!isDesktop ? (
          <div className="auth-mobile-card rounded-[28px] bg-white/90 backdrop-blur-md shadow-[0_20px_60px_-24px_rgba(97,95,255,0.35)] border border-white/70 p-5 sm:p-7">
            <div className="flex items-center gap-2 mb-6 text-indigo-500">
              <BagIcon className="size-5" />
              <span className="font-bold text-xl text-gray-900 tracking-tight">DropShop</span>
            </div>

            <ModePill mode={mode} onSwitch={switchMode} />

            <div className="auth-mobile-stage relative mt-7 overflow-hidden">
              <div
                key={mode}
                className={`auth-mobile-pane ${isSignup ? 'auth-enter-from-right' : 'auth-enter-from-left'}`}
              >
                <h1 className="auth-display text-2xl font-semibold text-gray-900 mb-1.5">
                  {isSignup ? 'Create your account' : 'Welcome back'}
                </h1>
                <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                  {isSignup
                    ? 'Takes less than a minute to get started.'
                    : 'Sign in to continue to your cart and orders.'}
                </p>

                {isSignup ? <SignupForm active returnTo={returnTo} /> : <LoginForm active returnTo={returnTo} />}

                <p className="text-center text-sm text-gray-500 mt-6">
                  {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode(isSignup ? 'login' : 'signup')}
                    className="font-semibold text-indigo-500 hover:text-indigo-600"
                  >
                    {isSignup ? 'Sign In' : 'Sign Up'}
                  </button>
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className={`auth-desktop ${isSignup ? 'is-signup' : 'is-login'}`}>
            <div className="auth-desktop-shell relative rounded-[32px] overflow-hidden bg-white shadow-[0_30px_80px_-28px_rgba(97,95,255,0.4)] border border-white/80 min-h-[600px]">
              <div className="auth-forms-layer absolute inset-0">
                <div className="auth-form-side auth-form-login" {...(isSignup ? { inert: true } : {})}>
                  <div className="auth-form-wrap">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-400 mb-3">
                      Sign in
                    </p>
                    <h1 className="auth-display text-[2rem] font-semibold text-gray-900 leading-tight mb-2">
                      Welcome back
                    </h1>
                    <p className="text-sm text-gray-400 mb-7 leading-relaxed">
                      Sign in to pick up your wishlist, orders, and faster checkout.
                    </p>
                    <LoginForm active={!isSignup} returnTo={returnTo} />
                  </div>
                </div>

                <div className="auth-form-side auth-form-signup" {...(!isSignup ? { inert: true } : {})}>
                  <div className="auth-form-wrap auth-form-wrap-signup">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-400 mb-2">
                      Sign up
                    </p>
                    <h1 className="auth-display text-[1.75rem] font-semibold text-gray-900 leading-tight mb-1">
                      Create your account
                    </h1>
                    <p className="text-sm text-gray-400 mb-4 leading-relaxed">
                      Join DropShop — essentials for little ones, all in one place.
                    </p>
                    <SignupForm active={isSignup} returnTo={returnTo} />
                  </div>
                </div>
              </div>

              <div className="auth-overlay-layer">
                <div className="auth-overlay-slider">
                  <OverlayPanel
                    side="left"
                    title="Glad you're here"
                    body="Sign in to track deliveries, reopen saved items, and check out without starting over."
                    buttonLabel="Sign In"
                    onSwitch={() => switchMode('login')}
                  />
                  <OverlayPanel
                    side="right"
                    title="Start your DropShop"
                    body="Create an account to save favorites, follow orders, and shop with confidence."
                    buttonLabel="Create Account"
                    onSwitch={() => switchMode('signup')}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AuthPage;
