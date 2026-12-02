import { Download, Smartphone, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import { pickText } from '../lib/i18n.ts';
import type { LanguageCode } from '../types/quiz.ts';

export function OfflineIndicator({ lang }: { lang: LanguageCode }) {
  const { isOnline } = usePWAInstall();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-xl border border-[#A67C52]/40 bg-[#FFF8F0] dark:bg-[#2B1F16] px-3.5 py-2 text-xs font-medium text-[#6E4922] dark:text-[#F6D5A7] shadow-md"
    >
      <WifiOff size={14} />
      <span>
        {pickText(
          lang,
          'Offline mode · messages queue safely until reconnected',
          'Mode hors ligne · messages enregistrés jusqu’au retour du réseau',
          'Mode hors ligne · l-klamat kaytsennaw l-internet',
          'وضع عدم الاتصال · تُحفظ الرسائل حتى عودة الإنترنت'
        )}
      </span>
    </div>
  );
}

export function PWAInstallCard({ lang }: { lang: LanguageCode }) {
  const { isInstallable, isInstalled, isIos, promptInstall } = usePWAInstall();

  if (isInstalled) {
    return (
      <div className="rounded-2xl border border-[#2D6A4F]/30 bg-[#EEF7F2] dark:bg-[#13291E] p-4 text-xs text-[#2D6A4F] dark:text-[#6EE7B7] flex items-center gap-2">
        <Smartphone size={16} />
        <span>
          {pickText(
            lang,
            'I² Universe is installed on this device.',
            'I² Universe est installée sur cet appareil.',
            'I² Universe m-installiya f had t-tilifoun.',
            'تطبيق I² Universe مثبّت على هذا الجهاز.'
          )}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-1">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Smartphone size={16} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
          {pickText(lang, 'Install as App (PWA)', 'Installer sur l’écran d’accueil', 'Dir l-App f T-Tilifoun', 'تثبيت التطبيق على الشاشة')}
        </p>
        <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
          {isIos
            ? pickText(
                lang,
                'On iPhone/iPad: tap Share → "Add to Home Screen".',
                'Sur iPhone/iPad : touchez Partager → « Sur l’écran d’accueil ».',
                'F iPhone: dir Partager → "Add to Home Screen".',
                'على آيفون: اضغط مشاركة ← إضافة إلى الشاشة الرئيسية.'
              )
            : pickText(
                lang,
                'Full-screen mode, offline outbox queue & instant launch.',
                'Mode plein écran, file hors ligne et lancement rapide.',
                'Chacha kamla w khdma bla connexion.',
                'وضع ملء الشاشة ودعم العمل دون اتصال.'
              )}
        </p>
      </div>
      {isInstallable && (
        <button
          type="button"
          onClick={() => void promptInstall()}
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-semibold"
        >
          <Download size={14} />
          {pickText(lang, 'Install App', 'Installer', 'Installer', 'تثبيت')}
        </button>
      )}
    </div>
  );
}
