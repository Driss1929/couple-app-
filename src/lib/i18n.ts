import type { LanguageCode } from '../types/quiz.ts';

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ar';
}

export function pickText(
  lang: LanguageCode,
  en: string,
  fr: string,
  darija: string,
  ar?: string
): string {
  if (lang === 'fr') return fr || en;
  if (lang === 'darija') return darija || en;
  if (lang === 'ar') return ar || darija || en;
  return en;
}

export function formatTimeInZone(dateInput: Date | string, timeZone: string, lang: LanguageCode): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const locale = lang === 'fr' ? 'fr-MA' : lang === 'ar' ? 'ar-MA' : 'en-GB';
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

export function formatDualCalendarDate(dateInput: Date | string, lang: LanguageCode): {
  gregorian: string;
  hijri: string;
} {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const locale = lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-MA' : 'en-GB';
  const gregorian = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);

  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat(
      lang === 'ar' ? 'ar-SA-u-ca-islamic-umalqura' : 'en-US-u-ca-islamic-umalqura',
      { day: 'numeric', month: 'long', year: 'numeric' }
    ).format(date);
  } catch {
    hijri = '';
  }
  return { gregorian, hijri };
}

export function formatCurrencyAmount(amount: number, currency: 'MAD' | 'EUR' | 'USD'): string {
  if (currency === 'MAD') return `${amount.toFixed(0)} MAD`;
  if (currency === 'EUR') return `${amount.toFixed(2)} €`;
  return `$${amount.toFixed(2)}`;
}

export const UI_COPY: Record<
  LanguageCode,
  {
    brand: string;
    slogan: string;
    navHome: string;
    navChat: string;
    navPlay: string;
    navLife: string;
    navPlanner: string;
    navProfile: string;
    navJourney: string;
    navDaily: string;
    navMemories: string;
    navBucket: string;
    signInTitle: string;
    signInSubtitle: string;
    usernameLabel: string;
    passwordLabel: string;
    signInButton: string;
    signingIn: string;
    privateNotice: string;
    welcomeBack: string;
    journeyProgress: string;
    chaptersCompleted: string;
    hiddenChaptersNote: string;
    openChapter: string;
    viewReport: string;
    waitingLabel: string;
    continueQuiz: string;
    finalReportTitle: string;
    finalReportLocked: string;
    finalReportReady: string;
    skipQuestion: string;
    saveAnswer: string;
    previous: string;
    next: string;
    finishChapter: string;
    waitingHeading: string;
    waitingDesc: string;
    backToJourney: string;
    similarityScore: string;
    matchingAnswers: string;
    differentAnswers: string;
    predictionAccuracy: string;
    openEndedTitle: string;
    conversationTopics: string;
    dailyQuestionTitle: string;
    secretLettersTitle: string;
    challengesTitle: string;
    memoryWallTitle: string;
    bucketListTitle: string;
    dateGeneratorTitle: string;
    achievementsTitle: string;
    statsTitle: string;
    settingsTitle: string;
    signOut: string;
  }
> = {
  en: {
    brand: 'I² Universe',
    slogan: 'Two personalities. One story. Infinite discoveries.',
    navHome: 'Home',
    navChat: 'Chat',
    navPlay: 'Play',
    navLife: 'Our Life',
    navPlanner: 'Planner',
    navProfile: 'Profile',
    navJourney: 'Journey',
    navDaily: 'Daily & Letters',
    navMemories: 'Memories',
    navBucket: 'Dates & Goals',
    signInTitle: 'Our Private Story',
    signInSubtitle: 'A quiet digital world created exclusively for Idriss and Imane.',
    usernameLabel: 'Username',
    passwordLabel: 'Password',
    signInButton: 'Enter Our Space',
    signingIn: 'Unlocking...',
    privateNotice: 'Private access only · Unrevealed answers stay sealed until both finish',
    welcomeBack: 'Welcome back',
    journeyProgress: 'Story Progress',
    chaptersCompleted: 'chapters unlocked & completed',
    hiddenChaptersNote: 'more surprise chapters stay hidden until you unlock them together',
    openChapter: 'Start Chapter',
    viewReport: 'View Comparison',
    waitingLabel: 'Waiting for Partner',
    continueQuiz: 'Continue Chapter',
    finalReportTitle: 'Grand Relationship Report',
    finalReportLocked: 'Complete all 50 chapters together to unlock your final compatibility & discovery dossier.',
    finalReportReady: 'Open Grand Report',
    skipQuestion: 'Skip question',
    saveAnswer: 'Save & Continue',
    previous: 'Previous',
    next: 'Next',
    finishChapter: 'Finish Chapter',
    waitingHeading: 'Sealed & Waiting',
    waitingDesc: 'Your answers are safely tucked away. Once your partner finishes too, the full comparison and the next chapter will unlock together.',
    backToJourney: 'Back to Journey',
    similarityScore: 'Similarity Score',
    matchingAnswers: 'Matching Answers',
    differentAnswers: 'Different Angles',
    predictionAccuracy: 'Prediction Accuracy',
    openEndedTitle: 'Heart-to-Heart Reflections',
    conversationTopics: 'Conversation Starters for Tonight',
    dailyQuestionTitle: 'Daily Couple Question',
    secretLettersTitle: 'Secret Letters',
    challengesTitle: 'Surprise Challenges',
    memoryWallTitle: 'Memory Wall',
    bucketListTitle: 'Couple Bucket List',
    dateGeneratorTitle: 'Date Idea Generator',
    achievementsTitle: 'Couple Achievements',
    statsTitle: 'Our Journey in Numbers',
    settingsTitle: 'Profile, Privacy & Settings',
    signOut: 'Sign Out',
  },
  fr: {
    brand: 'I² Universe',
    slogan: 'Deux personnalités. Une histoire. Des découvertes infinies.',
    navHome: 'Accueil',
    navChat: 'Messages',
    navPlay: 'Jouer',
    navLife: 'Notre Vie',
    navPlanner: 'Agenda',
    navProfile: 'Profil',
    navJourney: 'Aventure',
    navDaily: 'Jour & Lettres',
    navMemories: 'Souvenirs',
    navBucket: 'Rêves & Dates',
    signInTitle: 'Notre Jardin Secret',
    signInSubtitle: 'Un univers privé créé exclusivement pour Idriss et Imane.',
    usernameLabel: 'Identifiant',
    passwordLabel: 'Mot de passe',
    signInButton: 'Entrer dans notre espace',
    signingIn: 'Ouverture...',
    privateNotice: 'Accès privé · Les réponses restent secrètes tant que les deux n’ont pas fini',
    welcomeBack: 'Bon retour',
    journeyProgress: 'Avancement de l’histoire',
    chaptersCompleted: 'chapitres complétés ensemble',
    hiddenChaptersNote: 'autres chapitres surprises restent cachés jusqu’à votre avancée',
    openChapter: 'Commencer',
    viewReport: 'Voir le bilan',
    waitingLabel: 'En attente de l’autre',
    continueQuiz: 'Continuer',
    finalReportTitle: 'Grand Bilan du Couple',
    finalReportLocked: 'Complétez les 50 chapitres ensemble pour débloquer votre grand rapport final.',
    finalReportReady: 'Ouvrir le Grand Bilan',
    skipQuestion: 'Passer la question',
    saveAnswer: 'Enregistrer & Suivant',
    previous: 'Précédent',
    next: 'Suivant',
    finishChapter: 'Terminer le chapitre',
    waitingHeading: 'Scellé avec tendresse',
    waitingDesc: 'Tes réponses sont bien gardées au chaud. Dès que ton partenaire termine aussi, les résultats et le chapitre suivant s’ouvriront.',
    backToJourney: 'Retour à l’aventure',
    similarityScore: 'Taux de complicité',
    matchingAnswers: 'Réponses communes',
    differentAnswers: 'Regards différents',
    predictionAccuracy: 'Précision des prédictions',
    openEndedTitle: 'Confidences à cœur ouvert',
    conversationTopics: 'Sujets pour ce soir',
    dailyQuestionTitle: 'Question du Jour',
    secretLettersTitle: 'Lettres Secrètes',
    challengesTitle: 'Défis Surprises',
    memoryWallTitle: 'Mur des Souvenirs',
    bucketListTitle: 'Bucket List à Deux',
    dateGeneratorTitle: 'Générateur de Rendez-vous',
    achievementsTitle: 'Succès du Couple',
    statsTitle: 'Notre histoire en chiffres',
    settingsTitle: 'Profil, Confidentialité & Réglages',
    signOut: 'Déconnexion',
  },
  ar: {
    brand: 'I² Universe',
    slogan: 'شخصيتان. قصة واحدة. اكتشافات لا تنتهي.',
    navHome: 'الرئيسية',
    navChat: 'المحادثة',
    navPlay: 'العب',
    navLife: 'حياتنا',
    navPlanner: 'المخطط',
    navProfile: 'الملف',
    navJourney: 'الرحلة',
    navDaily: 'سؤال اليوم',
    navMemories: 'الذكريات',
    navBucket: 'المواعيد والأهداف',
    signInTitle: 'عالمنا الخاص',
    signInSubtitle: 'مساحة خاصة صممت حصريا لإدريس وإيمان.',
    usernameLabel: 'اسم المستخدم',
    passwordLabel: 'كلمة المرور',
    signInButton: 'دخول',
    signingIn: 'جاري الفتح...',
    privateNotice: 'دخول خاص فقط · تبقى الإجابات مخفية حتى يكمل الشريكان',
    welcomeBack: 'مرحبا بعودتك',
    journeyProgress: 'تقدم القصة',
    chaptersCompleted: 'فصول مكتملة معا',
    hiddenChaptersNote: 'فصول مفاجئة أخرى تبقى مخفية حتى تكملوها معا',
    openChapter: 'ابدأ الفصل',
    viewReport: 'عرض المقارنة',
    waitingLabel: 'في انتظار الشريك',
    continueQuiz: 'تابع الفصل',
    finalReportTitle: 'التقرير الكبير للعلاقة',
    finalReportLocked: 'أكملا جميع الفصول الخمسين معا لفتح التقرير الشامل.',
    finalReportReady: 'افتح التقرير الشامل',
    skipQuestion: 'تخطي السؤال',
    saveAnswer: 'حفظ ومتابعة',
    previous: 'السابق',
    next: 'التالي',
    finishChapter: 'إنهاء الفصل',
    waitingHeading: 'محفوظ وفي الانتظار',
    waitingDesc: 'إجاباتك محفوظة بأمان. بمجرد أن ينتهي شريكك، ستظهر المقارنة والفصل التالي معا.',
    backToJourney: 'العودة للرحلة',
    similarityScore: 'نسبة التشابه',
    matchingAnswers: 'إجابات متطابقة',
    differentAnswers: 'وجهات نظر مختلفة',
    predictionAccuracy: 'دقة التوقعات',
    openEndedTitle: 'تأملات من القلب',
    conversationTopics: 'مواضيع للنقاش الليلة',
    dailyQuestionTitle: 'سؤال اليوم للزوجين',
    secretLettersTitle: 'رسائل سرية',
    challengesTitle: 'تحديات مفاجئة',
    memoryWallTitle: 'حائط الذكريات',
    bucketListTitle: 'قائمة أحلامنا',
    dateGeneratorTitle: 'أفكار للمواعيد',
    achievementsTitle: 'الإنجازات المشتركة',
    statsTitle: 'رحلتنا بالأرقام',
    settingsTitle: 'الملف والخصوصية والإعدادات',
    signOut: 'تسجيل الخروج',
  },
  darija: {
    brand: 'I² Universe',
    slogan: 'Jouj chakhssiyat. Qissa wahda. Iktichafat bla hdoud.',
    navHome: 'Dar',
    navChat: 'Chatt',
    navPlay: 'L3ab',
    navLife: 'Hayatna',
    navPlanner: 'Blanat',
    navProfile: 'Profil',
    navJourney: 'L-Qissa',
    navDaily: 'L-Youm & Briyat',
    navMemories: 'Dikrayat',
    navBucket: 'Ahdaf & Khrijat',
    signInTitle: '3alamna L-Khass',
    signInSubtitle: 'Tabaqa sirriya w romansiya msayba khissisan l Idriss w Imane.',
    usernameLabel: 'Smiyat l-hisab',
    passwordLabel: 'Kalmat s-ser',
    signInButton: 'Dkhol l 3alamna',
    signingIn: 'Kandkhlo...',
    privateNotice: 'Khass bina bjouj · L-ajwiba katbqa mkhabyin hta tkamlo bjouj',
    welcomeBack: 'Marhba bik',
    journeyProgress: 'Taqaddom l-Qissa',
    chaptersCompleted: 'fosol kmaltohom bjouj',
    hiddenChaptersNote: 'fosol okhrin d l-mofaja2a baqin mkhabbyin hta twaslo lihom',
    openChapter: 'Bda l-Fassl',
    viewReport: 'Chouf N-Nata2ij',
    waitingLabel: 'Kantsennaw l-Akhor',
    continueQuiz: 'Kammel l-Fassl',
    finalReportTitle: 'T-Taqrir L-Kabir Dyalna',
    finalReportLocked: 'Kammalo 50 fassl kamlin bjouj bach tfta7o t-taqrir n-niha2i.',
    finalReportReady: 'Ftah T-Taqrir L-Kabir',
    skipQuestion: 'Fawt had s-so2al',
    saveAnswer: 'Hfed w Zid',
    previous: 'L-Li Qbel',
    next: 'L-Jay',
    finishChapter: 'Khattam l-Fassl',
    waitingHeading: 'Mkhazzi b Aman',
    waitingDesc: 'Ajwibtek mkhabyin b aman. Awel ma yssali charik dyalk hta howa, ghanfta7o n-nata2ij w l-fassl j-jay.',
    backToJourney: 'Rja3 l l-Qissa',
    similarityScore: 'Nissbat T-Tachaboh',
    matchingAnswers: 'Ajwiba Mtafqin',
    differentAnswers: 'Ajwiba Mkhtalfa',
    predictionAccuracy: 'Diqqat T-Tawaqo3at',
    openEndedTitle: 'Klam mn l-Qalb',
    conversationTopics: 'Mawadi3 l-hadra l-lila',
    dailyQuestionTitle: 'So2al L-Youm',
    secretLettersTitle: 'Briyat Sirriya',
    challengesTitle: 'Tahaddiyat Mofaja2a',
    memoryWallTitle: 'Hayt D-Dikrayat',
    bucketListTitle: 'Ahlamna L-Mochtaraka',
    dateGeneratorTitle: 'Iqtirah Kharja',
    achievementsTitle: 'Injazatna',
    statsTitle: 'Qissatna b l-Arqam',
    settingsTitle: 'L-Profil w l-Khososiya',
    signOut: 'Khroj',
  },
};
