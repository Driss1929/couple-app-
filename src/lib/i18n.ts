import type { LanguageCode } from '../types/quiz.ts';

export function pickText(
  lang: LanguageCode,
  en: string,
  fr: string,
  darija: string
): string {
  if (lang === 'fr') return fr || en;
  if (lang === 'darija') return darija || en;
  return en;
}

export const UI_COPY: Record<
  LanguageCode,
  {
    brand: string;
    navJourney: string;
    navDaily: string;
    navMemories: string;
    navBucket: string;
    navProfile: string;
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
    brand: 'Idriss & Imane',
    navJourney: 'Journey',
    navDaily: 'Daily & Letters',
    navMemories: 'Memories',
    navBucket: 'Dates & Goals',
    navProfile: 'Profile',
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
    finalReportLocked: 'Complete all 20 chapters together to unlock your final compatibility & discovery dossier.',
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
    settingsTitle: 'Profile & Preferences',
    signOut: 'Sign Out',
  },
  fr: {
    brand: 'Idriss & Imane',
    navJourney: 'Aventure',
    navDaily: 'Jour & Lettres',
    navMemories: 'Souvenirs',
    navBucket: 'Rêves & Dates',
    navProfile: 'Profil',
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
    finalReportLocked: 'Complétez les 20 chapitres ensemble pour débloquer votre grand rapport final.',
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
    settingsTitle: 'Profil & Préférences',
    signOut: 'Déconnexion',
  },
  darija: {
    brand: 'Idriss & Imane',
    navJourney: 'L-Qissa',
    navDaily: 'L-Youm & Briyat',
    navMemories: 'Dikrayat',
    navBucket: 'Ahdaf & Khrijat',
    navProfile: 'Profil',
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
    finalReportLocked: 'Kammalo 20 fassl kamlin bjouj bach tfta7o t-taqrir n-niha2i.',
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
    settingsTitle: 'L-Profil w l-Ikhtiyarat',
    signOut: 'Khroj',
  },
};
