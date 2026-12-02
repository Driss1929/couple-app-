import type { LanguageCode } from '../types/quiz.ts';

export interface DailyQuestionSeed {
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  category: string;
}

export const DAILY_QUESTIONS_POOL: DailyQuestionSeed[] = [
  {
    promptEn: 'What made you smile today, even for just five seconds?',
    promptFr: 'Qu’est-ce qui t’a fait sourire aujourd’hui, même cinq secondes ?',
    promptDarija: 'Chno li dahkek l-youm wakha ghir 5 tawani?',
    category: 'gratitude',
  },
  {
    promptEn: 'If we could teleport for a 1-hour coffee break right now, where would we sit?',
    promptFr: 'Si on pouvait se téléporter pour une pause café d’une heure là maintenant, on irait où ?',
    promptDarija: 'Ila qdarna nmchiw l chi qahwa sa3a daba, fin bghiti nglso?',
    category: 'daydream',
  },
  {
    promptEn: 'What is one small thing your partner did recently that you deeply appreciated?',
    promptFr: 'Quelle petite chose faite récemment par ton partenaire as-tu vraiment appréciée ?',
    promptDarija: 'Chno wahd l-haja sghira darha charik dyalk had l-ayyam w farrahatek?',
    category: 'appreciation',
  },
  {
    promptEn: 'What song matches your mood today, and why?',
    promptFr: 'Quelle chanson correspond à ton humeur du jour, et pourquoi ?',
    promptDarija: 'Achmn oghniya kat3abbar 3la mizajek l-youm?',
    category: 'vibe',
  },
  {
    promptEn: 'What is one tiny win you are proud of from this week?',
    promptFr: 'Quelle petite victoire de cette semaine te rend fier(e) ?',
    promptDarija: 'Chno wahd n-najah s-sghir li fakhor bih had simana?',
    category: 'growth',
  },
  {
    promptEn: 'What are you looking forward to most when we see each other next?',
    promptFr: 'Qu’attends-tu avec le plus d’impatience pour nos prochaines retrouvailles ?',
    promptDarija: 'F ach katfakkar ktar l l-marra j-jaya li ghadi ntlaqaw?',
    category: 'romance',
  },
  {
    promptEn: 'Describe today in three honest words.',
    promptFr: 'Décris ta journée d’aujourd’hui en trois mots sincères.',
    promptDarija: 'Wssaf nhar l-youm f 3 dyal kalimat.',
    category: 'checkin',
  },
  {
    promptEn: 'If you could send a warm care package to your partner right now, what 3 items are inside?',
    promptFr: 'Si tu pouvais envoyer un colis douceur à ton partenaire là maintenant, tu y mettrais quoi ?',
    promptDarija: 'Ila qdarti tsifet sandouq d l-hob l charik dyalk daba, chno tdir fih?',
    category: 'affection',
  },
  {
    promptEn: 'What food are you secretly craving this evening?',
    promptFr: 'De quel plat as-tu secrètement envie ce soir ?',
    promptDarija: 'Chno ch-chahiya dyalk l-youm f l-3cha?',
    category: 'playful',
  },
  {
    promptEn: 'What is one thing on your mind today that I can help make lighter?',
    promptFr: 'Quelle chose occupe ton esprit aujourd’hui que je pourrais t’aider à alléger ?',
    promptDarija: 'Chno li chaghal balek l-youm li nqdar nkhaffo 3lik?',
    category: 'support',
  },
];

export interface SurpriseChallengeSeed {
  challengeKey: string;
  titleEn: string;
  titleFr: string;
  titleDarija: string;
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  category: string;
}

export const SURPRISE_CHALLENGES_SEED: SurpriseChallengeSeed[] = [
  {
    challengeKey: 'three_appreciations',
    titleEn: 'Three Quiet Appreciations',
    titleFr: 'Trois belles gratitudes',
    titleDarija: '3 hajat kanchakrek 3lihom',
    promptEn: 'Write three specific things you genuinely appreciate about your partner this week.',
    promptFr: 'Écris trois choses précises que tu apprécies vraiment chez ton partenaire cette semaine.',
    promptDarija: 'Kteb 3 hajat mohaddada katqaddarha f charik dyalk had simana.',
    category: 'gratitude',
  },
  {
    challengeKey: 'five_words',
    titleEn: 'Describe Them in 5 Words',
    titleFr: 'Décris-le/la en 5 mots',
    titleDarija: 'Wssfo f 5 d l-kalimat',
    promptEn: 'Capture the essence of your partner using exactly five thoughtful words.',
    promptFr: 'Résume toute la beauté de ton partenaire en exactement cinq mots choisis.',
    promptDarija: 'Wssaf charik dyalk f 5 d l-kalimat zwinin b d-dat.',
    category: 'poetry',
  },
  {
    challengeKey: 'favorite_memory',
    titleEn: 'Our Golden Memory',
    titleFr: 'Notre souvenir en or',
    titleDarija: 'Ahsen dikra dyalna',
    promptEn: 'Share your favorite memory together so far and why it still lives rent-free in your heart.',
    promptFr: 'Partage votre plus beau souvenir ensemble et pourquoi il reste gravé dans ton cœur.',
    promptDarija: 'Charek ahsen dikra m3a ba3diyatna w 3lach baqa f qalbek.',
    category: 'memory',
  },
  {
    challengeKey: 'song_dedication',
    titleEn: 'A Song That Feels Like You',
    titleFr: 'Une chanson qui te ressemble',
    titleDarija: 'Oghniya katfakarni fik',
    promptEn: 'Choose a song that reminds you of your partner and tell them which lyric or vibe does it.',
    promptFr: 'Choisis une chanson qui te rappelle ton partenaire et explique pourquoi.',
    promptDarija: 'Khtar oghniya katfakrak f charik dyalk w gol 3lach.',
    category: 'music',
  },
  {
    challengeKey: 'surprise_date_plan',
    titleEn: 'Secret Date Architect',
    titleFr: 'Architecte d’une surprise',
    titleDarija: 'Khattat l chi kharja mofaja2a',
    promptEn: 'Plan a thoughtful upcoming surprise activity (big or cozy) for your partner.',
    promptFr: 'Imagine une prochaine surprise attentionnée (grande ou toute simple) pour ton partenaire.',
    promptDarija: 'Fakkar f chi nachat wla kharja mofaja2a zwina l charik dyalk.',
    category: 'romance',
  },
];

export interface AchievementSeed {
  key: string;
  titleEn: string;
  titleFr: string;
  titleDarija: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionDarija: string;
  iconName: string;
}

export const ACHIEVEMENTS_SEED: AchievementSeed[] = [
  {
    key: 'mind_readers',
    titleEn: 'Mind Readers',
    titleFr: 'Télépathes',
    titleDarija: 'Qaryin l-afkar',
    descriptionEn: 'Achieve 60%+ prediction accuracy in Chapter 2 or Chapter 12.',
    descriptionFr: 'Atteindre 60%+ de prédictions justes au Chapitre 2 ou 12.',
    descriptionDarija: 'Tzido 60% f t-tawaqo3at s-sahiha f l-fassl 2 wla 12.',
    iconName: 'Brain',
  },
  {
    key: 'comedy_duo',
    titleEn: 'Comedy Duo',
    titleFr: 'Duo Comique',
    titleDarija: 'Fariq d da7k',
    descriptionEn: 'Both partners complete Chapter 7 (Funny) & Chapter 18 (Relationship Court).',
    descriptionFr: 'Compléter ensemble les Chapitres 7 (Humour) et 18 (Tribunal).',
    descriptionDarija: 'Kmalto bjouj l-fassl 7 w l-fassl 18 d l-mahkama.',
    iconName: 'Laugh',
  },
  {
    key: 'dream_team',
    titleEn: 'Dream Team',
    titleFr: 'Équipe de Rêve',
    titleDarija: 'Fariq l-ahlam',
    descriptionEn: 'Complete 5 chapters together and score 70%+ similarity on a chapter.',
    descriptionFr: 'Compléter 5 chapitres ensemble et atteindre 70%+ de complicité.',
    descriptionDarija: 'Kmalto 5 fosol w fto 70% f t-tachaboh.',
    iconName: 'Sparkles',
  },
  {
    key: 'memory_masters',
    titleEn: 'Memory Masters',
    titleFr: 'Gardiens des Souvenirs',
    titleDarija: 'Hafidin d-dikrayat',
    descriptionEn: 'Add at least 3 shared memories to your Memory Wall.',
    descriptionFr: 'Ajouter au moins 3 souvenirs sur votre Mur des Souvenirs.',
    descriptionDarija: 'Zidto 3 d dikrayat f Memory Wall.',
    iconName: 'Camera',
  },
  {
    key: 'future_architects',
    titleEn: 'Future Architects',
    titleFr: 'Architectes du Futur',
    titleDarija: 'Bonat l-mostaqbal',
    descriptionEn: 'Complete Chapter 8 (Our Future) & Chapter 19 (Our Dream Life) and add 3 bucket list goals.',
    descriptionFr: 'Compléter les Chapitres 8 et 19 et ajouter 3 rêves à votre Bucket List.',
    descriptionDarija: 'Kmalto l-fassl 8 w 19 w zidto 3 ahdaf f Bucket List.',
    iconName: 'Compass',
  },
  {
    key: 'the_final_adventure',
    titleEn: 'The Final Adventure',
    titleFr: 'L’Aventure Finale',
    titleDarija: 'L-khitam l-kabir',
    descriptionEn: 'Complete all 20 chapters together and unlock the Grand Relationship Report.',
    descriptionFr: 'Terminer les 20 chapitres ensemble et débloquer le Rapport Final.',
    descriptionDarija: 'Kmalto 20 fassl kamlin w ftahto t-taqrir n-niha2i.',
    iconName: 'Trophy',
  },
  {
    key: 'certified_overthinkers',
    titleEn: 'Certified Overthinkers',
    titleFr: 'Penseurs Certifiés',
    titleDarija: 'Mofakkirin b ch-chahada',
    descriptionEn: 'Complete Chapter 1 and Chapter 9 with thoughtful reflections.',
    descriptionFr: 'Compléter les Chapitres 1 et 9 avec réflexion.',
    descriptionDarija: 'Kmalto l-fassl 1 w l-fassl 9.',
    iconName: 'Lightbulb',
  },
  {
    key: 'best_friends_and_lovers',
    titleEn: 'Best Friends and Lovers',
    titleFr: 'Meilleurs Amis & Amoureux',
    titleDarija: 'Ahsen shab w hbab',
    descriptionEn: 'Send a Secret Letter, answer a Daily Question together, and complete a Surprise Challenge.',
    descriptionFr: 'Envoyer une Lettre Secrète, répondre à une Question du Jour et relever un Défi.',
    descriptionDarija: 'Sifto briya sirriya, jawbo 3la so2al l-youm w diro tahaddi.',
    iconName: 'Heart',
  },
];

export interface DateIdea {
  id: string;
  vibe: 'romantic' | 'affordable' | 'creative' | 'funny';
  title: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  estimatedCost: Record<LanguageCode, string>;
  duration: string;
}

export const DATE_IDEAS_POOL: DateIdea[] = [
  {
    id: 'sunset_tea_picnic',
    vibe: 'romantic',
    title: {
      en: 'Golden Hour Mint Tea & Pastries Picnic',
      fr: 'Pique-nique thé à la menthe au coucher du soleil',
      darija: 'Piknik d atay w halwa f l-maghrib',
    },
    description: {
      en: 'Pack a thermos of hot mint tea, fresh pastries, a soft blanket, and a card game. Watch the sky turn lavender without touching your phones for 90 minutes.',
      fr: 'Emportez un thermos de thé chaud, des pâtisseries, un plaid doux et un jeu de cartes. Regardez le ciel devenir lavande sans téléphones pendant 90 min.',
      darija: 'Hazzo thermos d atay skhon, chwiya d l-halwa, manta w carta. Tfarjo f chams katghrob bla tilifonat 90 dqiqa.',
    },
    estimatedCost: { en: 'Under 80 MAD / $8', fr: 'Moins de 8 €', darija: 'Qal mn 80 dh' },
    duration: '2h',
  },
  {
    id: 'blindfold_tasting',
    vibe: 'funny',
    title: {
      en: 'Blindfolded Gourmet Snack Challenge',
      fr: 'Dégustation à l’aveugle hilarante',
      darija: 'Mosabaqat d-dawq b l-3aynin mghammadin',
    },
    description: {
      en: 'Each person secretly buys 5 weird and delicious snacks/fruits under $5. Blindfold your partner and score their guesses!',
      fr: 'Chacun achète secrètement 5 snacks ou fruits surprenants. Bandez les yeux de l’autre et notez ses pronostics !',
      darija: 'Kol wahed ychri 5 hajat sghar b s-ser, nghamdo l-3aynin w nchofo chkon li y3raf l-madaq!',
    },
    estimatedCost: { en: 'Under 100 MAD / $10', fr: 'Moins de 10 €', darija: 'Qal mn 100 dh' },
    duration: '1.5h',
  },
  {
    id: 'two_person_bookclub',
    vibe: 'affordable',
    title: {
      en: 'Bookstore Swap & Cozy Café Read',
      fr: 'Échange en librairie et lecture au café',
      darija: 'Ikhtiyar ktab l ba3diyatna w qahwa',
    },
    description: {
      en: 'Browse a bookstore for 20 minutes and pick a book (or postcard + magazine) for each other based on their current mood, then read side by side at a quiet café.',
      fr: 'Choisissez chacun un livre ou une carte postale pour l’autre en 20 min selon son humeur, puis installez-vous dans un café calme.',
      darija: 'Khtaro ktab wla majalla l ba3diyatkom f 20 dqiqa w glso taqraw f qahwa had2a.',
    },
    estimatedCost: { en: 'Under 150 MAD / $15', fr: 'Moins de 15 €', darija: 'Qal mn 150 dh' },
    duration: '2.5h',
  },
  {
    id: 'portrait_paint_night',
    vibe: 'creative',
    title: {
      en: 'Secret Canvas Portrait Reveal',
      fr: 'Soirée peinture : portrait secret',
      darija: 'Sahra d r-rasm: rsam charik dyalk!',
    },
    description: {
      en: 'Grab two small canvases and acrylic paints. Sit across from each other and paint each other’s portrait—no peeking until a dramatic 3-2-1 reveal!',
      fr: 'Prenez deux petites toiles et peignez le portrait l’un de l’autre sans tricher jusqu’au grand dévoilement final !',
      darija: 'Khodo jouj lawhat w rrsmo ba3diyatkom bla ma tchoufo hta tssaliw w tdiro 3-2-1!',
    },
    estimatedCost: { en: 'Under 150 MAD / $15', fr: 'Moins de 15 €', darija: 'Qal mn 150 dh' },
    duration: '2h',
  },
  {
    id: 'mystery_chef_cookoff',
    vibe: 'creative',
    title: {
      en: 'Mediterranean & Moroccan Fusion Cook-Off',
      fr: 'Atelier cuisine fusion à deux',
      darija: 'Tahaddi t-tyab f l-kozina',
    },
    description: {
      en: 'Pick a country neither of you has visited together, look up an authentic homemade dish and dessert, turn on music, and cook it together from scratch.',
      fr: 'Choisissez un pays inconnu, trouvez une recette authentique + dessert, mettez votre playlist et cuisinez tout de zéro.',
      darija: 'Khtaro blad ma mchinach liha, jarrbo chi akla dyalhom mn l-awel m3a mousiqa zwina.',
    },
    estimatedCost: { en: 'Under 180 MAD / $18', fr: 'Moins de 18 €', darija: 'Qal mn 180 dh' },
    duration: '2.5h',
  },
  {
    id: 'candlelit_letter_night',
    vibe: 'romantic',
    title: {
      en: 'Lanterns, Vinyl Vibes & Future Letters',
      fr: 'Soirée bougies, musique douce et lettres futures',
      darija: 'Lila d ch-chma3 w briyat l-mostaqbal',
    },
    description: {
      en: 'Dim the lights, light two scented candles, make warm herbal tea or hot chocolate, and write Secret Letters inside this app set to unlock on your next anniversary.',
      fr: 'Tamisez la lumière, allumez deux bougies et écrivez-vous des Lettres Secrètes ici à ouvrir pour votre prochain anniversaire.',
      darija: 'Ch3lo ch-chma3, diro atay wla chocolat skhon, w ktbo briyat sirriya hna t-hal f l-3id j-jay.',
    },
    estimatedCost: { en: 'Free at home', fr: 'Gratuit à la maison', darija: 'Fabor f dar' },
    duration: '1.5h',
  },
  {
    id: 'tourist_in_own_city',
    vibe: 'affordable',
    title: {
      en: 'Be Tourists in Your Own City',
      fr: 'Touristes dans notre propre ville',
      darija: 'Kono siyah f mdintkom',
    },
    description: {
      en: 'Dress nicely, grab a camera, visit a historic garden or museum you always walk past, and end with street snacks you haven’t had since childhood.',
      fr: 'Visitez un jardin ou monument devant lequel vous passez toujours sans entrer, puis terminez avec une gourmandise d’enfance.',
      darija: 'Zoro chi jarda wla blasa qdima dima katdouzo hdaha bla ma dakhlo, w aklo chi haja d s-soghr.',
    },
    estimatedCost: { en: 'Under 100 MAD / $10', fr: 'Moins de 10 €', darija: 'Qal mn 100 dh' },
    duration: '3h',
  },
  {
    id: 'powerpoint_comedy_night',
    vibe: 'funny',
    title: {
      en: '5-Minute Ridiculous Presentation Night',
      fr: 'Soirée présentations absurdes de 5 minutes',
      darija: 'Sahrat l-3oroud l-modhika',
    },
    description: {
      en: 'Each partner makes a funny 5-slide presentation on a silly topic (e.g., “Why I deserve the blanket” or “Ranking our inside jokes”) and presents it dramatically with popcorn.',
      fr: 'Chacun prépare 5 slides hilarantes sur un sujet absurde (« Pourquoi je mérite la couette ») et présente avec du pop-corn.',
      darija: 'Kol wahed ywajjad 5 slides modhika (bhal "3lach ana li nstahl l-ghota") w ntafrjo b l-klia!',
    },
    estimatedCost: { en: 'Popcorn only!', fr: 'Juste du pop-corn !', darija: 'Ghir l-klia!' },
    duration: '1.5h',
  },
];

export const CONTEXTUAL_MESSAGES = {
  waitingForPartner: {
    idrissWaitingForImane: {
      en: [
        'Imane is still thinking. Good things take time.',
        'You finished first, Idriss! Imane’s answers are brewing.',
        'All locked in on your side—now let’s see what Imane has up her sleeve.',
        'Idriss is ready for the reveal! Waiting on Imane to cast her votes.',
      ],
      fr: [
        'Imane réfléchit encore. Les belles choses prennent du temps.',
        'C’est validé pour toi, Idriss ! Au tour d’Imane de jouer.',
        'Tes réponses sont bien gardées au chaud en attendant Imane.',
        'Idriss est prêt pour le verdict ! En attente d’Imane.',
      ],
      darija: [
        'Imane mazal katfakkar. L-haja z-zwina katsenna chwiya!',
        'Kammalti lwel a Idriss! Baqi ghir Imane tkammal.',
        'Ajwibtek mhafdin b aman hta tssali Imane.',
        'Idriss wajed! Kantsennaw Imane takhtam.',
      ],
    },
    imaneWaitingForIdriss: {
      en: [
        'Idriss is still thinking. Good things take time.',
        'You finished first, Imane! Idriss’s turn to catch up.',
        'Your answers are safely sealed—waiting on Idriss for the big reveal.',
        'Imane is ready! Let’s see if Idriss’s instincts match yours.',
      ],
      fr: [
        'Idriss réfléchit encore. Les belles choses prennent du temps.',
        'Tu as fini en premier, Imane ! À Idriss de relever le défi.',
        'Tes réponses sont scellées en attendant qu’Idriss termine.',
        'Imane est prête ! Voyons si Idriss pense comme toi.',
      ],
      darija: [
        'Idriss mazal kayfakkar. L-haja z-zwina katsenna chwiya!',
        'Kammalti lwel a Imane! Daba dor Idriss.',
        'Ajwibtek mkhabyin b aman hta yssali Idriss.',
        'Imane wajda! Nchoufo chno ghadi yjaweb Idriss.',
      ],
    },
  },
  partnerFinishedFirst: {
    toIdriss: {
      en: [
        'Imane has finished. Your turn, Idriss!',
        'Imane is waiting for your verdict—ready to unlock the reveal?',
        'Imane already locked in her answers. Time to show yours, Idriss!',
      ],
      fr: [
        'Imane a terminé. À ton tour, Idriss !',
        'Imane attend tes réponses pour tout dévoiler !',
        'Imane a déjà scellé ses choix. À toi de jouer, Idriss !',
      ],
      darija: [
        'Imane kammalt! Daba dorek a Idriss!',
        'Imane katsennak tkammal bach nchoufo n-nata2ij!',
        'Imane wajda! Yalla jaweb a Idriss!',
      ],
    },
    toImane: {
      en: [
        'Idriss has finished. Your turn, Imane!',
        'Idriss is waiting at the finish line—your turn to unlock the reveal!',
        'Idriss already locked in his answers. Show us your side, Imane!',
      ],
      fr: [
        'Idriss a terminé. À ton tour, Imane !',
        'Idriss t’attend pour débloquer les résultats !',
        'Idriss a déjà validé ses réponses. À toi, Imane !',
      ],
      darija: [
        'Idriss kammal! Daba dorek a Imane!',
        'Idriss katsennak tkamli bach nfta7o n-nata2ij!',
        'Idriss wajed! Yalla jawbi a Imane!',
      ],
    },
  },
  reportHighlights: {
    highMatch: {
      en: [
        'You two actually agreed on almost everything!',
        'Same heart, same wavelength—uncanny harmony!',
        'Wait, did you two peek at each other’s brains?',
      ],
      fr: [
        'Vous étiez sur la même longueur d’onde presque tout du long !',
        'Quelle harmonie — un duo parfaitement synchronisé !',
        'Vous vous êtes passé le mot ou quoi ?',
      ],
      darija: [
        'Ttafaqto 3la kolchi taqriban! Subhan Allah!',
        'Nafs l-qalb w nafs t-tafkir!',
        'Bhal ila kontou katnachcho 3la ba3diyatkom!',
      ],
    },
    playfulMismatch: {
      en: [
        'Different answers, same team.',
        'Someone has some explaining to do!',
        'Plot twist: opposites make the best stories.',
        'Plot twist: neither of you guessed that coming!',
      ],
      fr: [
        'Réponses différentes, mais toujours la même équipe.',
        'Quelqu’un va devoir s’expliquer gentiment ce soir !',
        'Rebondissement : vos différences font tout votre charme.',
        'Plot twist : personne ne s’attendait à celle-là !',
      ],
      darija: [
        'Ajwiba mkhtalfa, walakin nafs l-fariq!',
        'Chi wahed khasso ycharah hadchi l-lila!',
        'Mofaja2a: l-ikhtilaf kaykhali l-qissa zwina!',
        'Plot twist: hta wahed ma kan kaytsenna had l-jawab!',
      ],
    },
    unlockedNext: {
      en: 'Congratulations! You unlocked another chapter of your story.',
      fr: 'Félicitations ! Vous avez débloqué un nouveau chapitre de votre histoire.',
      darija: 'Mabrouk! Ftahto fassl jdid mn qissatkom!',
    },
  },
};

export function pickContextualMessage(list: string[], seedNumber: number): string {
  return list[Math.abs(seedNumber) % list.length];
}
