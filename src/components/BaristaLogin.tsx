import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowLeftIcon, EyeIcon, EyeOffIcon, UserIcon } from './Icons';

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string;
          theme: 'dark' | 'light';
        callback: (token: string) => void;
        'expired-callback': () => void;
        'error-callback': () => void;
      }) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface BaristaLoginProps {
  isConfigured: boolean;
  onBackToKiosk: () => void;
  audience?: 'barista' | 'admin';
  onAudienceChange: (audience: 'barista' | 'admin') => void;
}

export const BaristaLogin: React.FC<BaristaLoginProps> = ({
  isConfigured,
  onBackToKiosk,
  audience = 'barista',
  onAudienceChange,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaReady, setCaptchaReady] = useState(false);
  const captchaRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string>();
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

  useEffect(() => {
    if (!turnstileSiteKey || !captchaRef.current) return;
    let active = true;
    const mount = () => {
      if (!active || !captchaRef.current || !window.turnstile || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(captchaRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'dark',
        callback: (token) => { if (active) { setCaptchaToken(token); setError(''); } },
        'expired-callback': () => { if (active) setCaptchaToken(''); },
        'error-callback': () => { if (active) { setCaptchaToken(''); setError('Bot check failed to load. Refresh the page and try again.'); } },
      });
      setCaptchaReady(true);
    };

    if (window.turnstile) {
      mount();
    } else {
      let script = document.querySelector<HTMLScriptElement>('script[data-turnstile-script]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.turnstileScript = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', mount);
      script.addEventListener('error', () => { if (active) setError('Bot check could not load. Check your connection and refresh.'); }, { once: true });
      if (window.turnstile) mount();
    }
    return () => {
      active = false;
      if (widgetIdRef.current) window.turnstile?.remove(widgetIdRef.current);
      widgetIdRef.current = undefined;
    };
  }, [turnstileSiteKey]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !isConfigured || isSubmitting) return;
    if (!turnstileSiteKey || !captchaToken) {
      setError(!turnstileSiteKey
        ? 'Bot protection is not configured. Add the Turnstile site key and enable CAPTCHA in Supabase.'
        : 'Complete the bot check before signing in.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
        options: { captchaToken },
      });
      if (signInError) {
        const rateLimited = signInError.status === 429 || /rate limit|too many requests/i.test(signInError.message);
        setError(rateLimited
          ? 'Too many sign-in attempts. Wait a few minutes, then try again.'
          : 'That email and password did not match. Check them and try again.');
      }
    } catch {
      setError('Could not reach the sign-in service. Check your connection and try again.');
    } finally {
      setCaptchaToken('');
      if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
      setIsSubmitting(false);
    }
  };

  return (
    <main className="staff-login-shell flex h-full min-h-0 w-full overflow-hidden bg-[#14100D] text-[#F7F1E7]">
      <section className="staff-login-art relative flex min-h-[112px] max-h-[190px] flex-col justify-between overflow-hidden px-5 py-4 md:h-full md:max-h-none md:min-h-0 md:w-[41%] md:px-9 md:py-8 lg:px-14 lg:py-12" aria-label="AYSKEOPI Cold Bar">
        <img src="/hero-bg.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,16,13,0.48),rgba(20,16,13,0.18)_38%,rgba(20,16,13,0.88))]" />
        <div className="relative z-10">
          <div className="inline-flex rounded-xl border border-[#E2C185]/40 bg-[#17120E]/70 p-2 backdrop-blur-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E2C185] text-[#17120E]">
              <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
                <path d="M9.5 12h17l-1.9 14.8a2.4 2.4 0 0 1-2.4 2.1h-8.4a2.4 2.4 0 0 1-2.4-2.1L9.5 12Z" fill="currentColor" />
                <path d="M8 9.7h20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <ellipse cx="18" cy="20" rx="3" ry="4" fill="#17120E" />
              </svg>
            </span>
          </div>
        </div>
        <div className="relative z-10 max-w-md text-[#FFF8ED]">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8C88E] md:text-xs">AYSKEOPI · Cold Brew Kiosk</p>
          <h2 className="mt-2 font-serifDisplay text-2xl leading-tight sm:text-3xl md:mt-4 md:text-5xl lg:text-[3.5rem]">The cold bar<br className="hidden md:block" /> starts here.</h2>
          <p className="mt-2 hidden max-w-[34ch] text-sm leading-6 text-[#F0E6D8]/85 md:block">Fresh orders, thoughtfully made. Sign in to step behind the bar.</p>
        </div>
      </section>

      <section className="flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-y-auto border-t border-[#33291F] bg-[#14100D] px-5 py-4 sm:px-10 md:border-l md:border-t-0 md:px-8 lg:px-14" aria-label="Staff sign in">
        <div className="my-auto w-full max-w-[430px] py-2 sm:py-5">
          <header className="mb-4 text-center sm:mb-6">
            <span className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-[#6B5739] bg-[#241C14] text-[#E7CFA0] sm:mb-3 sm:h-12 sm:w-12"><UserIcon className="h-5 w-5" /></span>
            <h1 className="font-display text-xl font-extrabold tracking-[-0.025em] text-[#F7F1E7] sm:text-2xl">Staff sign in</h1>
            <p className="mt-1 text-sm text-[#C8BCAE]">Choose a dashboard, then enter your account.</p>
          </header>

          <fieldset className="mb-4 sm:mb-5">
            <legend className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#E7CFA0]">Open dashboard</legend>
            <div className="relative grid grid-cols-2 rounded-xl border border-[#42362B] bg-[#211A14] p-1" aria-label="Choose dashboard">
              <span aria-hidden="true" className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg border border-[#6B5739] bg-[#30251B] shadow-[0_4px_12px_-8px_rgba(0,0,0,0.7)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${audience === 'admin' ? 'translate-x-full' : 'translate-x-0'}`} />
              <button type="button" aria-pressed={audience === 'barista'} onClick={() => onAudienceChange('barista')} className={`relative z-10 min-h-10 rounded-lg px-3 text-sm font-bold transition-colors duration-200 motion-reduce:transition-none ${audience === 'barista' ? 'text-[#F0D9AA]' : 'text-[#C8BCAE] hover:text-[#F7F1E7]'}`}>Barista</button>
              <button type="button" aria-pressed={audience === 'admin'} onClick={() => onAudienceChange('admin')} className={`relative z-10 min-h-10 rounded-lg px-3 text-sm font-bold transition-colors duration-200 motion-reduce:transition-none ${audience === 'admin' ? 'text-[#F0D9AA]' : 'text-[#C8BCAE] hover:text-[#F7F1E7]'}`}>Administrator</button>
            </div>
            <p className="mt-1 min-h-4 text-xs leading-5 text-[#C8BCAE]" aria-live="polite">
              {audience === 'admin' ? 'Manage coffee, sales, cash, and history.' : 'View new kiosk orders and update their status.'}
            </p>
          </fieldset>

          {!isConfigured && <div role="alert" className="mb-3 rounded-lg border border-[#6A3930] bg-[#281714] px-3 py-2 text-sm leading-5 text-[#F0B4A5]">Supabase is not connected. Add your project URL and public key to `.env`, then restart the server.</div>}

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <label htmlFor="barista-email" className="mb-1.5 block text-xs font-bold text-[#E6D8C6]">Email address</label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#C8BCAE]" />
                <input id="barista-email" type="email" name="email" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" disabled={!isConfigured || isSubmitting} className="min-h-11 w-full rounded-lg border border-[#42362B] bg-[#17120E] pl-11 pr-4 text-base text-[#F7F1E7] placeholder:text-[#928577] outline-none transition-colors focus:border-[#D4B475] focus:ring-2 focus:ring-[#D4B475]/20 disabled:cursor-not-allowed disabled:opacity-55" />
              </div>
            </div>

            <div>
              <label htmlFor="barista-password" className="mb-1.5 block text-xs font-bold text-[#E6D8C6]">Password</label>
              <div className="relative">
                <input id="barista-password" type={showPassword ? 'text' : 'password'} name="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" disabled={!isConfigured || isSubmitting} aria-invalid={Boolean(error)} aria-describedby={error ? 'barista-login-error' : undefined} className="min-h-11 w-full rounded-lg border border-[#42362B] bg-[#17120E] pl-4 pr-12 text-base text-[#F7F1E7] placeholder:text-[#928577] outline-none transition-colors focus:border-[#D4B475] focus:ring-2 focus:ring-[#D4B475]/20 disabled:cursor-not-allowed disabled:opacity-55" />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-1 inline-flex w-10 items-center justify-center rounded-lg text-[#C8BCAE] transition-colors hover:text-[#E7CFA0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4B475]">{showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}</button>
              </div>
            </div>

            <div className="staff-captcha min-h-[62px]">
              <div ref={captchaRef} className="min-h-[62px]" />
              {!turnstileSiteKey && <p className="text-xs leading-4 text-[#C8BCAE]">Bot protection must be configured before staff sign-in is available.</p>}
              {turnstileSiteKey && !captchaReady && !error && <p className="text-xs text-[#C8BCAE]">Loading bot check…</p>}
            </div>

            {error && <p id="barista-login-error" role="alert" className="rounded-lg border border-[#6A3930] bg-[#281714] px-3 py-2 text-sm leading-5 text-[#F0B4A5]">{error}</p>}

            <button type="submit" disabled={!isConfigured || !turnstileSiteKey || !captchaToken || isSubmitting} className="staff-login-submit inline-flex min-h-11 w-full items-center justify-center rounded-lg px-5 text-sm font-extrabold transition disabled:cursor-not-allowed disabled:opacity-55">{isSubmitting ? 'Signing in…' : `Sign in to ${audience === 'admin' ? 'admin' : 'barista'} dashboard`}</button>
          </form>

          <button type="button" onClick={onBackToKiosk} className="mx-auto mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-[#C8BCAE] transition-colors hover:text-[#F7F1E7] focus-visible:text-[#F7F1E7] sm:mt-4"><ArrowLeftIcon className="h-4 w-4" />Back to kiosk</button>
        </div>
      </section>
    </main>
  );
};
