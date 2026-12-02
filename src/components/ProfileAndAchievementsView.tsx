import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Award,
  Brain,
  Camera,
  Compass,
  Heart,
  Image as ImageIcon,
  KeyRound,
  Laugh,
  Lightbulb,
  Lock,
  LogOut,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Trophy,
} from 'lucide-react';
import { apiFetch, ApiError } from '../lib/api.ts';
import { pickText, UI_COPY } from '../lib/i18n.ts';
import { resizeImageToDataUrl } from '../lib/imageUpload.ts';
import type { LanguageCode } from '../types/quiz.ts';
import type { AuthUser } from '../middleware/auth.ts';

export interface AchievementRow {
  id: number;
  key: string;
  titleEn: string;
  titleFr: string;
  titleDarija: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionDarija: string;
  iconName: string;
  isUnlocked: boolean;
  unlockedAt: string | null;
}

export interface CoupleStats {
  totalQuestionsAnswered: number;
  totalQuestionsAvailable: number;
  myAnswersCount: number;
  memoriesCount: number;
  completedChallengesCount: number;
  bucketListTotal: number;
  bucketListCompleted: number;
}

interface ProfileAndAchievementsViewProps {
  user: AuthUser;
  partner: {
    username: string;
    displayName: string;
    avatarUrl: string;
    bio: string;
  } | null;
  couplePhotoUrl: string;
  lang: LanguageCode;
  theme: 'light' | 'dark';
  completedChaptersCount: number;
  achievements: AchievementRow[];
  stats: CoupleStats;
  onUserUpdated: (user: AuthUser) => void;
  onCouplePhotoUpdated: () => void;
  onChangeLang: (lang: LanguageCode) => void;
  onToggleTheme: () => void;
  onSignOut: () => void;
}

const AVATAR_PRESETS = [
  { label: 'Idriss & Imane', url: '/src/assets/images/idriss_imane_couple.jpg' },
  { label: 'Idriss Portrait', url: '/src/assets/images/avatar_idriss_1796246863588.jpg' },
  { label: 'Imane Portrait', url: '/src/assets/images/avatar_imane_1796246863063.jpg' },
  { label: 'Couple Terrace', url: '/src/assets/images/chapter_cover_journey_1796246865212.jpg' },
];

function AchievementIcon({ name }: { name: string }) {
  switch (name) {
    case 'Brain':
      return <Brain size={20} />;
    case 'Laugh':
      return <Laugh size={20} />;
    case 'Sparkles':
      return <Sparkles size={20} />;
    case 'Camera':
      return <Camera size={20} />;
    case 'Compass':
      return <Compass size={20} />;
    case 'Trophy':
      return <Trophy size={20} />;
    case 'Lightbulb':
      return <Lightbulb size={20} />;
    case 'Heart':
      return <Heart size={20} />;
    default:
      return <Award size={20} />;
  }
}

export function ProfileAndAchievementsView({
  user,
  partner,
  couplePhotoUrl,
  lang,
  theme,
  completedChaptersCount,
  achievements,
  stats,
  onUserUpdated,
  onCouplePhotoUpdated,
  onChangeLang,
  onToggleTheme,
  onSignOut,
}: ProfileAndAchievementsViewProps) {
  const copy = UI_COPY[lang];
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [profileSaving, setProfileSaving] = useState(false);
  const [couplePhotoSaving, setCouplePhotoSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const resized = await resizeImageToDataUrl(file, 640, 0.86);
      setAvatarUrl(resized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process avatar image.');
    }
  };

  const handleCouplePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCouplePhotoSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const resized = await resizeImageToDataUrl(file, 1280, 0.86);
      await apiFetch<{ couplePhotoUrl: string }>('/api/couple-photo', {
        method: 'PUT',
        body: JSON.stringify({ imageUrl: resized }),
      });
      onCouplePhotoUpdated();
      setFeedback(
        pickText(
          lang,
          'Our Couple Photo has been updated!',
          'Notre photo de couple a été mise à jour !',
          'Tswirtkom bjouj t-haddatat!'
        )
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Could not save couple photo.'
      );
    } finally {
      setCouplePhotoSaving(false);
    }
  };

  const handleResetCouplePhoto = async () => {
    setCouplePhotoSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch<{ couplePhotoUrl: string }>('/api/couple-photo', {
        method: 'PUT',
        body: JSON.stringify({ imageUrl: '' }),
      });
      onCouplePhotoUpdated();
      setFeedback(
        pickText(
          lang,
          'Couple cover restored to default illustration.',
          'Couverture réinitialisée à l’illustration par défaut.',
          'Rja3na tswira l-asliya.'
        )
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reset couple photo.');
    } finally {
      setCouplePhotoSaving(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiFetch<{ user: AuthUser }>('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName,
          bio,
          avatarUrl,
          preferredLang: lang,
          theme,
        }),
      });
      onUserUpdated(res.user);
      setFeedback(
        pickText(lang, 'Profile updated!', 'Profil mis à jour !', 'Profil t-haddath!')
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setFeedback(
        pickText(
          lang,
          'Password changed securely.',
          'Mot de passe modifié avec succès.',
          'Kalmat s-ser t-baddlat b aman.'
        )
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Password change failed.');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {copy.settingsTitle}
          </h1>
          <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
            {pickText(
              lang,
              `Private space of ${user.displayName} · Connected with ${partner?.displayName ?? 'Partner'}`,
              `Espace privé de ${user.displayName} · Lié avec ${partner?.displayName ?? 'Partenaire'}`,
              `Hisab khass b ${user.displayName} · Mtabat m3a ${partner?.displayName ?? 'Charik'}`
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] text-sm font-medium text-[#9B1C26] dark:text-[#F8A8B0] hover:bg-[#FFF0F1] dark:hover:bg-[#3A161D] transition-colors self-start"
        >
          <LogOut size={16} />
          {copy.signOut}
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-[#C1121F]/30 bg-[#FFF0F1] dark:bg-[#3A161D] px-4 py-3 text-sm text-[#9B1C26] dark:text-[#F8A8B0]">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-2xl border border-[#2D6A4F]/30 bg-[#F0FAF4] dark:bg-[#142D22] px-4 py-3 text-sm text-[#1F513B] dark:text-[#A7F3D0]">
          {feedback}
        </div>
      )}

      {/* Couple Statistics */}
      <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6">
        <h2 className="text-lg font-semibold mb-4">{copy.statsTitle}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#FCF8F7] dark:bg-[#261C2B] p-4">
            <div className="text-2xl font-semibold tabular-nums text-[#7A1C3D] dark:text-[#E67A9E]">
              {completedChaptersCount}/20
            </div>
            <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              {pickText(lang, 'Chapters Finished', 'Chapitres Terminés', 'Fosol Kamlin')}
            </div>
          </div>
          <div className="rounded-2xl bg-[#FCF8F7] dark:bg-[#261C2B] p-4">
            <div className="text-2xl font-semibold tabular-nums text-[#7A1C3D] dark:text-[#E67A9E]">
              {stats.totalQuestionsAnswered}
            </div>
            <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              {pickText(lang, 'Couple Answers', 'Réponses Ensemble', 'Ajwiba Bjouj')}
            </div>
          </div>
          <div className="rounded-2xl bg-[#FCF8F7] dark:bg-[#261C2B] p-4">
            <div className="text-2xl font-semibold tabular-nums text-[#7A1C3D] dark:text-[#E67A9E]">
              {stats.memoriesCount}
            </div>
            <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              {pickText(lang, 'Shared Memories', 'Souvenirs', 'Dikrayat')}
            </div>
          </div>
          <div className="rounded-2xl bg-[#FCF8F7] dark:bg-[#261C2B] p-4">
            <div className="text-2xl font-semibold tabular-nums text-[#7A1C3D] dark:text-[#E67A9E]">
              {stats.bucketListCompleted}/{stats.bucketListTotal}
            </div>
            <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              {pickText(lang, 'Bucket Goals Done', 'Rêves Réalisés', 'Ahdaf Mhaqqaqa')}
            </div>
          </div>
        </div>
      </section>

      {/* Profile Editor & Password / Theme */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-5"
        >
          <div className="flex items-center gap-4">
            <img
              src={avatarUrl}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-[#EAE0E5] dark:border-[#38293E]"
            />
            <div>
              <h2 className="text-xl font-semibold">{user.displayName}</h2>
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">@{user.username}</p>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium">
              {pickText(lang, 'Choose Portrait or Upload Photo', 'Avatar ou Photo', 'Khtar Tswira')}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setAvatarUrl(preset.url)}
                  className={`p-1 rounded-2xl border transition-colors ${
                    avatarUrl === preset.url
                      ? 'border-[#7A1C3D] ring-2 ring-[#7A1C3D]/30'
                      : 'border-[#EAE0E5] dark:border-[#38293E]'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover"
                  />
                </button>
              ))}
              <label className="min-h-[44px] inline-flex items-center px-3.5 rounded-xl bg-[#F5EFF3] dark:bg-[#261C2B] text-xs font-medium cursor-pointer">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleAvatarUpload(e)}
                  className="sr-only"
                />
                {pickText(lang, 'Upload Photo', 'Importer Photo', 'Talla3 Tswira')}
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="profile-display-name" className="block text-xs font-medium mb-1">
              {pickText(lang, 'Display Name', 'Nom affiché', 'Smiya')}
            </label>
            <input
              id="profile-display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="profile-bio" className="block text-xs font-medium mb-1">
              {pickText(lang, 'Personal Note / Bio', 'Bio personnelle', 'Kalma 3lik')}
            </label>
            <textarea
              id="profile-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={profileSaving}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm disabled:opacity-50"
          >
            {profileSaving
              ? '...'
              : pickText(lang, 'Save Profile', 'Enregistrer le profil', 'Hfed l-Profil')}
          </button>
        </form>

        <div className="lg:col-span-5 space-y-6">
          {/* Shared Couple Cover Photo */}
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <ImageIcon size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
                {pickText(lang, 'Our Couple Photo', 'Notre Photo de Couple', 'Tswirtna Bjouj')}
              </h2>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#EAE0E5] dark:border-[#38293E] bg-[#3E1326] h-52">
              <img
                src={couplePhotoUrl || '/src/assets/images/idriss_imane_couple.jpg'}
                alt={`${user.displayName} & ${partner?.displayName ?? 'Partner'}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[50%_46%]"
              />
            </div>

            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] leading-relaxed">
              {pickText(
                lang,
                'Displayed privately on your shared Journey Hero once either of you signs in.',
                'Affichée uniquement dans votre espace privé une fois connectés.',
                'Katban ghir f safhatkom l-khassa mlli katdkhlo bjouj.'
              )}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-medium cursor-pointer hover:opacity-95 transition-opacity">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleCouplePhotoChange(e)}
                  disabled={couplePhotoSaving}
                  className="sr-only"
                />
                <Camera size={15} />
                <span>
                  {couplePhotoSaving
                    ? '...'
                    : pickText(
                        lang,
                        'Upload Our Couple Photo',
                        'Importer Notre Photo',
                        'Talla3 Tswirtna'
                      )}
                </span>
              </label>

              {couplePhotoUrl && (
                <button
                  type="button"
                  onClick={() => void handleResetCouplePhoto()}
                  disabled={couplePhotoSaving}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] text-xs font-medium disabled:opacity-50"
                >
                  <RotateCcw size={14} />
                  {pickText(lang, 'Reset Default', 'Par défaut', 'L-Asliya')}
                </button>
              )}
            </div>
          </div>

          {/* Language & Theme */}
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
            <h2 className="text-lg font-semibold">
              {pickText(lang, 'Language & Appearance', 'Langue & Apparence', 'Logha w L-Madhar')}
            </h2>

            <div>
              <span className="block text-xs font-medium mb-2">
                {pickText(lang, 'App Language', 'Langue', 'Logha')}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['en', 'fr', 'darija'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={`min-h-[44px] rounded-xl text-xs font-medium border transition-colors ${
                      lang === code
                        ? 'bg-[#7A1C3D] text-white border-[#7A1C3D] dark:bg-[#E06C93] dark:text-[#1A0D13]'
                        : 'border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B]'
                    }`}
                  >
                    {code === 'en' ? 'English' : code === 'fr' ? 'Français' : 'Darija'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm font-medium">
                {theme === 'dark'
                  ? pickText(lang, 'Dark Candlelight Theme', 'Thème Sombre', 'Madhar L-Lil')
                  : pickText(lang, 'Warm Light Theme', 'Thème Clair', 'Madhar N-Nhar')}
              </span>
              <button
                type="button"
                onClick={onToggleTheme}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] text-xs font-medium"
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </div>

          {/* Password Change */}
          <form
            onSubmit={handleChangePassword}
            className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-3"
          >
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <KeyRound size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
              {pickText(lang, 'Change Password', 'Changer le Mot de Passe', 'Baddal Kalmat S-Ser')}
            </h2>

            <div>
              <label htmlFor="pw-current" className="block text-xs font-medium mb-1">
                {pickText(lang, 'Current Password', 'Mot de passe actuel', 'L-qdima')}
              </label>
              <input
                id="pw-current"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="pw-new" className="block text-xs font-medium mb-1">
                {pickText(lang, 'New Password', 'Nouveau mot de passe', 'J-jdida')}
              </label>
              <input
                id="pw-new"
                type="password"
                required
                minLength={4}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={pwSaving || !currentPassword || newPassword.length < 4}
              className="w-full min-h-[44px] rounded-xl bg-[#231820] text-white dark:bg-[#FAF5F7] dark:text-[#120D14] text-sm font-medium disabled:opacity-50"
            >
              {pwSaving
                ? '...'
                : pickText(lang, 'Update Password', 'Mettre à jour', 'Hfed Kalmat S-Ser')}
            </button>
          </form>
        </div>
      </div>

      {/* Achievements */}
      <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
        <h2 className="text-xl font-semibold">{copy.achievementsTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.key}
              className={`rounded-2xl border p-4 transition-colors ${
                ach.isUnlocked
                  ? 'border-[#7A1C3D]/40 bg-[#FDF5F7] dark:bg-[#2B1726]'
                  : 'border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#19121D] opacity-75'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    ach.isUnlocked
                      ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                      : 'bg-[#EFE6EB] dark:bg-[#2B2030] text-[#8D7B86]'
                  }`}
                >
                  <AchievementIcon name={ach.iconName} />
                </div>
                {!ach.isUnlocked && <Lock size={14} className="text-[#8D7B86]" />}
              </div>
              <h3 className="font-semibold text-sm">
                {pickText(lang, ach.titleEn, ach.titleFr, ach.titleDarija)}
              </h3>
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1 leading-relaxed">
                {pickText(lang, ach.descriptionEn, ach.descriptionFr, ach.descriptionDarija)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
