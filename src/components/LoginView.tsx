import { useState, type FormEvent } from 'react';
import { Lock, Moon, Sun } from 'lucide-react';
import { apiFetch, ApiError } from '../lib/api.ts';
import { UI_COPY } from '../lib/i18n.ts';
import type { LanguageCode } from '../types/quiz.ts';
import type { AuthUser } from '../middleware/auth.ts';

interface LoginViewProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLoginSuccess: (user: AuthUser) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_couple_sanctuary_1796246863063.jpg';
const AVATAR_IDRISS = '/src/assets/images/avatar_idriss_1796246863588.jpg';
const AVATAR_IMANE = '/src/assets/images/avatar_imane_1796246863063.jpg';

export function LoginView({
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  onLoginSuccess,
}: LoginViewProps) {
  const copy = UI_COPY[lang];
  const [username, setUsername] = useState('idriss');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim().toLowerCase(), password }),
      });
      onLoginSuccess(res.user);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-dvh flex items-center justify-center p-4 sm:p-8 lg:p-12 bg-[#FCF8F7] dark:bg-[#120D14]">
      <div className="relative z-10 w-full max-w-5xl rounded-3xl overflow-hidden border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] shadow-xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Editorial Romantic Photography Panel */}
        <div className="relative lg:col-span-6 min-h-[240px] sm:min-h-[300px] lg:min-h-[580px] bg-[#3E1326] overflow-hidden">
          <img
            src={HERO_IMAGE}
            alt="Candlelit twilight terrace overlooking Moroccan arches"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A0812]/90 via-[#1A0812]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
            <p className="text-xs font-medium tracking-wide text-[#F3D3DF] mb-2">
              Idriss &amp; Imane · 50 Chapters · 1,540 Moments
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-white">
              {copy.signInTitle}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-white/85 max-w-md leading-relaxed">
              {copy.signInSubtitle}
            </p>
          </div>
        </div>

        {/* Private Sign-in Form */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-8">
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F5EFF3] dark:bg-[#261C2B] border border-[#EAE0E5] dark:border-[#38293E]"
              >
                {(['en', 'fr', 'darija'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      lang === code
                        ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                        : 'text-[#6E5D68] dark:text-[#B9A9B8] hover:text-[#231820] dark:hover:text-white'
                    }`}
                  >
                    {code === 'en' ? 'English' : code === 'fr' ? 'Français' : 'Darija'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-[#6E5D68] dark:text-[#B9A9B8] hover:bg-[#F5EFF3] dark:hover:bg-[#261C2B] transition-colors"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>

            <div className="mb-6">
              <p className="text-xs font-medium text-[#7A1C3D] dark:text-[#E67A9E] mb-1">
                {copy.privateNotice}
              </p>
              <h2 className="text-2xl font-semibold text-[#231820] dark:text-[#FAF5F7]">
                {copy.welcomeBack}
              </h2>
            </div>

            {/* Quick Account Switcher Buttons (strictly Idriss or Imane) */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => {
                  setUsername('idriss');
                  setError(null);
                }}
                className={`min-h-[56px] flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                  username.toLowerCase() === 'idriss'
                    ? 'border-[#7A1C3D] bg-[#FBF2F5] dark:border-[#E06C93] dark:bg-[#2C1B28]'
                    : 'border-[#EAE0E5] dark:border-[#38293E] hover:bg-[#F9F4F6] dark:hover:bg-[#261C2B]'
                }`}
              >
                <img
                  src={AVATAR_IDRISS}
                  alt="Idriss"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#EAE0E5] dark:border-[#38293E]"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#231820] dark:text-[#FAF5F7]">
                    Idriss
                  </div>
                  <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] truncate">
                    @idriss
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setUsername('imane');
                  setError(null);
                }}
                className={`min-h-[56px] flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                  username.toLowerCase() === 'imane'
                    ? 'border-[#6D4C9E] bg-[#F6F2FC] dark:border-[#B59CE6] dark:bg-[#261E34]'
                    : 'border-[#EAE0E5] dark:border-[#38293E] hover:bg-[#F9F4F6] dark:hover:bg-[#261C2B]'
                }`}
              >
                <img
                  src={AVATAR_IMANE}
                  alt="Imane"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#EAE0E5] dark:border-[#38293E]"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#231820] dark:text-[#FAF5F7]">
                    Imane
                  </div>
                  <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] truncate">
                    @imane
                  </div>
                </div>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-sm font-medium text-[#231820] dark:text-[#FAF5F7] mb-1.5"
                >
                  {copy.usernameLabel}
                </label>
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD3D9] dark:border-[#42324A] bg-white dark:bg-[#140E18] text-[#231820] dark:text-[#FAF5F7] text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D] dark:focus:ring-[#E06C93]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-[#231820] dark:text-[#FAF5F7] mb-1.5"
                >
                  {copy.passwordLabel}
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD3D9] dark:border-[#42324A] bg-white dark:bg-[#140E18] text-[#231820] dark:text-[#FAF5F7] text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D] dark:focus:ring-[#E06C93]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl px-4 py-3 text-sm bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] px-6 py-3 rounded-xl font-semibold text-sm bg-[#7A1C3D] hover:bg-[#631430] text-white dark:bg-[#E06C93] dark:hover:bg-[#EC84A7] dark:text-[#1A0D13] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Lock size={16} />
                <span>{loading ? copy.signingIn : copy.signInButton}</span>
              </button>
            </form>
          </div>

          <p className="mt-8 pt-4 border-t border-[#EAE0E5] dark:border-[#38293E] text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
            Private sanctuary · Accounts limited strictly to Idriss &amp; Imane · Password changeable inside Profile
          </p>
        </div>
      </div>
    </div>
  );
}
