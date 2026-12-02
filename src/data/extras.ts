import type { LanguageCode } from '../types/quiz.ts';

export interface DailyQuestionSeed {
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  category: string;
}

const CORE_DAILY: DailyQuestionSeed[] = [
  { promptEn: 'What made you smile today, even for just five seconds?', promptFr: 'Qu’est-ce qui t’a fait sourire aujourd’hui, même cinq secondes ?', promptDarija: 'Chno li dahkek l-youm wakha ghir 5 tawani?', category: 'gratitude' },
  { promptEn: 'If we could teleport for a 1-hour coffee break right now, where would we sit?', promptFr: 'Si on pouvait se téléporter pour une pause café d’une heure là maintenant, on irait où ?', promptDarija: 'Ila qdarna nmchiw l chi qahwa sa3a daba, fin bghiti nglso?', category: 'daydream' },
  { promptEn: 'What is one small thing your partner did recently that you deeply appreciated?', promptFr: 'Quelle petite chose faite récemment par ton partenaire as-tu vraiment appréciée ?', promptDarija: 'Chno wahd l-haja sghira darha charik dyalk had l-ayyam w farrahatek?', category: 'appreciation' },
  { promptEn: 'What song matches your mood today, and why?', promptFr: 'Quelle chanson correspond à ton humeur du jour, et pourquoi ?', promptDarija: 'Achmn oghniya kat3abbar 3la mizajek l-youm?', category: 'vibe' },
  { promptEn: 'What is one tiny win you are proud of from this week?', promptFr: 'Quelle petite victoire de cette semaine te rend fier(e) ?', promptDarija: 'Chno wahd n-najah s-sghir li fakhor bih had simana?', category: 'growth' },
  { promptEn: 'What are you looking forward to most when we see each other next?', promptFr: 'Qu’attends-tu avec le plus d’impatience pour nos prochaines retrouvailles ?', promptDarija: 'F ach katfakkar ktar l l-marra j-jaya li ghadi ntlaqaw?', category: 'romance' },
  { promptEn: 'Describe today in three honest words.', promptFr: 'Décris ta journée d’aujourd’hui en trois mots sincères.', promptDarija: 'Wssaf nhar l-youm f 3 dyal kalimat.', category: 'checkin' },
  { promptEn: 'If you could send a warm care package to your partner right now, what 3 items are inside?', promptFr: 'Si tu pouvais envoyer un colis douceur à ton partenaire là maintenant, tu y mettrais quoi ?', promptDarija: 'Ila qdarti tsifet sandouq d l-hob l charik dyalk daba, chno tdir fih?', category: 'affection' },
  { promptEn: 'What food are you secretly craving this evening?', promptFr: 'De quel plat as-tu secrètement envie ce soir ?', promptDarija: 'Chno ch-chahiya dyalk l-youm f l-3cha?', category: 'playful' },
  { promptEn: 'What is one thing on your mind today that I can help make lighter?', promptFr: 'Quelle chose occupe ton esprit aujourd’hui que je pourrais t’aider à alléger ?', promptDarija: 'Chno li chaghal balek l-youm li nqdar nkhaffo 3lik?', category: 'support' },
];

const DAILY_THEMES: Array<{ cat: string; enTopic: string; frTopic: string; daTopic: string }> = [
  { cat: 'gratitude', enTopic: 'quiet blessing in your day', frTopic: 'douce bénédiction de ta journée', daTopic: 'ni3ma sghira f nharek' },
  { cat: 'childhood', enTopic: 'nostalgic childhood treat or game', frTopic: 'souvenir ou jeu d’enfance', daTopic: 'lo3ba wla halwa mn s-soghr' },
  { cat: 'future', enTopic: 'future Sunday ritual for us', frTopic: 'futur rituel du dimanche à deux', daTopic: '3ada zwina d nhar l-had f l-mostaqbal' },
  { cat: 'communication', enTopic: 'kind compliment you want to keep', frTopic: 'gentil compliment à garder', daTopic: 'kalma zwina li tmanniti tsm3ha' },
  { cat: 'morocco', enTopic: 'Moroccan dish, café or view we should share', frTopic: 'plat ou lieu marocain à partager', daTopic: 'akla wla blasa maghribiya ncharkoha' },
  { cat: 'growth', enTopic: 'new habit or skill you want to grow', frTopic: 'habitude ou talent à cultiver', daTopic: '3ada jdida wla mahara t3allamha' },
  { cat: 'humor', enTopic: 'harmless funny thought from this week', frTopic: 'pensée drôle de la semaine', daTopic: 'fikra modhika dazet f balek had simana' },
  { cat: 'emotional', enTopic: 'calming anchor when life gets noisy', frTopic: 'refuge apaisant quand tout va vite', daTopic: 'haja katheddik mli kaykoun daght' },
  { cat: 'dreams', enTopic: 'dream weekend itinerary for two', frTopic: 'escapade idéale de week-end', daTopic: 'weekend zwin bjouj bina' },
  { cat: 'appreciation', enTopic: 'habit of your partner you quietly admire', frTopic: 'belle qualité de ton partenaire', daTopic: 'sifa zwina f charik dyalk kat3ajbek' },
  { cat: 'creativity', enTopic: 'photo, scent or color matching today', frTopic: 'couleur ou parfum qui résume aujourd’hui', daTopic: 'lawn wla riha kat3abbar 3la l-youm' },
  { cat: 'romance', enTopic: 'little gesture that spells love for you', frTopic: 'petit geste qui dit je t’aime', daTopic: 'haraka sghira kat3ni l-hob 3andek' },
];

const DAILY_FRAMES: Array<[string, string, string]> = [
  ['Reflection: Share one {en} that crossed your mind today.', 'Réflexion : partage une {fr} qui t’a traversé l’esprit.', 'Ta2ammol: charek {da} li daret f balek l-youm.'],
  ['Tonight’s check-in: Name your favorite {en} right now.', 'Check-in du soir : cite ta {fr} préférée en ce moment.', 'Check-in: chno ahsen {da} 3andek had sa3a?'],
  ['Curiosity card: Describe a {en} in two honest sentences.', 'Carte curiosité : décris une {fr} en deux phrases.', 'Karta d s-so2al: wssaf {da} f jouj jomal.'],
  ['Mini prompt: If we added one {en} to next month, what would it be?', 'Mini question : quelle {fr} voudrais-tu ajouter au mois prochain ?', 'So2al khfif: chno {da} li bghiti t3icho chhar j-jay?'],
  ['Heart note: How does one {en} change the rhythm of your week?', 'Note du cœur : comment une {fr} change-t-elle ta semaine ?', 'Kalma mn l-qalb: kifach {da} katbaddal jawwek?'],
  ['Two-minute journal: Capture one {en} before today ends.', 'Journal express : garde trace d’une {fr} avant ce soir.', 'Modakkira sri3a: hki 3la {da} qbel ma yssali nhar.'],
];

const GENERATED_DAILY: DailyQuestionSeed[] = [];
for (let i = 0; i < 360; i++) {
  const theme = DAILY_THEMES[i % DAILY_THEMES.length];
  const frame = DAILY_FRAMES[Math.floor(i / DAILY_THEMES.length) % DAILY_FRAMES.length];
  const dayNum = i + 11;
  GENERATED_DAILY.push({
    promptEn: `[Day ${dayNum}] ${frame[0].replace('{en}', theme.enTopic)}`,
    promptFr: `[Jour ${dayNum}] ${frame[1].replace('{fr}', theme.frTopic)}`,
    promptDarija: `[Nhar ${dayNum}] ${frame[2].replace('{da}', theme.daTopic)}`,
    category: theme.cat,
  });
}

export const DAILY_QUESTIONS_POOL: DailyQuestionSeed[] = [...CORE_DAILY, ...GENERATED_DAILY];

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

const CORE_CHALLENGES: SurpriseChallengeSeed[] = [
  { challengeKey: 'three_appreciations', titleEn: 'Three Quiet Appreciations', titleFr: 'Trois belles gratitudes', titleDarija: '3 hajat kanchakrek 3lihom', promptEn: 'Write three specific things you genuinely appreciate about your partner this week.', promptFr: 'Écris trois choses précises que tu apprécies vraiment chez ton partenaire cette semaine.', promptDarija: 'Kteb 3 hajat mohaddada katqaddarha f charik dyalk had simana.', category: 'gratitude' },
  { challengeKey: 'five_words', titleEn: 'Describe Them in 5 Words', titleFr: 'Décris-le/la en 5 mots', titleDarija: 'Wssfo f 5 d l-kalimat', promptEn: 'Capture the essence of your partner using exactly five thoughtful words.', promptFr: 'Résume toute la beauté de ton partenaire en exactement cinq mots choisis.', promptDarija: 'Wssaf charik dyalk f 5 d l-kalimat zwinin b d-dat.', category: 'poetry' },
  { challengeKey: 'favorite_memory', titleEn: 'Our Golden Memory', titleFr: 'Notre souvenir en or', titleDarija: 'Ahsen dikra dyalna', promptEn: 'Share your favorite memory together so far and why it still lives rent-free in your heart.', promptFr: 'Partage votre plus beau souvenir ensemble et pourquoi il reste gravé dans ton cœur.', promptDarija: 'Charek ahsen dikra m3a ba3diyatna w 3lach baqa f qalbek.', category: 'memory' },
  { challengeKey: 'song_dedication', titleEn: 'A Song That Feels Like You', titleFr: 'Une chanson qui te ressemble', titleDarija: 'Oghniya katfakarni fik', promptEn: 'Choose a song that reminds you of your partner and tell them which lyric or vibe does it.', promptFr: 'Choisis une chanson qui te rappelle ton partenaire et explique pourquoi.', promptDarija: 'Khtar oghniya katfakrak f charik dyalk w gol 3lach.', category: 'music' },
  { challengeKey: 'surprise_date_plan', titleEn: 'Secret Date Architect', titleFr: 'Architecte d’une surprise', titleDarija: 'Khattat l chi kharja mofaja2a', promptEn: 'Plan a thoughtful upcoming surprise activity (big or cozy) for your partner.', promptFr: 'Imagine une prochaine surprise attentionnée (grande ou toute simple) pour ton partenaire.', promptDarija: 'Fakkar f chi nachat wla kharja mofaja2a zwina l charik dyalk.', category: 'romance' },
];

const CHALLENGE_ACTIONS: Array<[string, string, string, string]> = [
  ['voice', 'Send a 20s encouraging voice note', 'Envoie une note vocale encourageante de 20s', 'Sifet vocal d 20s fih klam d t-tachji3'],
  ['widget', 'Draw a mini doodle on their Live Widget', 'Dessine un petit mot sur son Widget Live', 'Rsam rasma zwina f Live Widget dyal l-akhor'],
  ['romance', 'Write an Open-When note for a busy morning', 'Écris une lettre « Ouvre quand… » pour un matin chargé', 'Kteb briya dyal "Halha mli..." l s-sbah'],
  ['memory', 'Share one funny childhood photograph or story', 'Partage un souvenir drôle de ton enfance', 'Hki chi qissa modhika mn s-soghrek'],
  ['morocco', 'Suggest an under-50 MAD cozy Moroccan café or tea walk', 'Propose une sortie thé marocaine à petit budget', 'Qtareh chi kharja d atay b qal mn 50 dh'],
  ['game', 'Challenge your partner to Chess, Connect Four, or 36 Questions', 'Lance une partie d’Échecs, Puissance 4 ou 36 Questions', 'L3ab m3a charik dyalk ch-chatranj wla Puissance 4'],
  ['gratitude', 'Add two new notes into the shared Appreciation Jar', 'Dépose deux petits mots dans le Bocal de Gratitude', 'Zid jouj wraq f Boita d l-Imtinan'],
  ['health', 'Share a 25-minute silent study or focus session together', 'Faites une session focus calme de 25 min ensemble', 'Diro jalsa d tarkiz had2a d 25 dqiqa'],
  ['food', 'Bookmark one homemade recipe to cook on your next weekend', 'Enregistre une recette maison à cuisiner ensemble', 'Khazen wassfa bach ttiyboha bjouj'],
  ['future', 'Log one new dream in your Shared Bucket List or Vision Board', 'Ajoute un rêve à votre Bucket List commune', 'Zid holm jdid f Bucket List dyalkom'],
];

const GENERATED_CHALLENGES: SurpriseChallengeSeed[] = Array.from({ length: 365 }, (_, i) => {
  const [cat, en, fr, da] = CHALLENGE_ACTIONS[i % CHALLENGE_ACTIONS.length];
  const day = i + 1;
  return {
    challengeKey: `mission_day_${day}`,
    titleEn: `Mission #${day}: ${en.slice(0, 34)}`,
    titleFr: `Mission #${day} : ${fr.slice(0, 34)}`,
    titleDarija: `Tahaddi #${day}: ${da.slice(0, 34)}`,
    promptEn: `${en} (Daily Challenge #${day} — optional, zero pressure, pure warmth).`,
    promptFr: `${fr} (Défi #${day} — optionnel et sans pression).`,
    promptDarija: `${da} (Tahaddi #${day} — bla daght, ghir l-farah).`,
    category: cat,
  };
});

export const SURPRISE_CHALLENGES_SEED: SurpriseChallengeSeed[] = [...CORE_CHALLENGES, ...GENERATED_CHALLENGES];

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
  { key: 'mind_readers', titleEn: 'Mind Readers', titleFr: 'Télépathes', titleDarija: 'Qaryin l-afkar', descriptionEn: 'Achieve 60%+ prediction accuracy in Chapter 2 or Chapter 12.', descriptionFr: 'Atteindre 60%+ de prédictions justes au Chapitre 2 ou 12.', descriptionDarija: 'Tzido 60% f t-tawaqo3at s-sahiha f l-fassl 2 wla 12.', iconName: 'Brain' },
  { key: 'comedy_duo', titleEn: 'Comedy Duo', titleFr: 'Duo Comique', titleDarija: 'Fariq d da7k', descriptionEn: 'Both partners complete Chapter 7 (Funny) & Chapter 18 (Relationship Court).', descriptionFr: 'Compléter ensemble les Chapitres 7 (Humour) et 18 (Tribunal).', descriptionDarija: 'Kmalto bjouj l-fassl 7 w l-fassl 18 d l-mahkama.', iconName: 'Laugh' },
  { key: 'dream_team', titleEn: 'Dream Team', titleFr: 'Équipe de Rêve', titleDarija: 'Fariq l-ahlam', descriptionEn: 'Complete 5 chapters together and score 70%+ similarity on a chapter.', descriptionFr: 'Compléter 5 chapitres ensemble et atteindre 70%+ de complicité.', descriptionDarija: 'Kmalto 5 fosol w fto 70% f t-tachaboh.', iconName: 'Sparkles' },
  { key: 'memory_masters', titleEn: 'Memory Masters', titleFr: 'Gardiens des Souvenirs', titleDarija: 'Hafidin d-dikrayat', descriptionEn: 'Add at least 3 shared memories to your Memory Wall.', descriptionFr: 'Ajouter au moins 3 souvenirs sur votre Mur des Souvenirs.', descriptionDarija: 'Zidto 3 d dikrayat f Memory Wall.', iconName: 'Camera' },
  { key: 'future_architects', titleEn: 'Future Architects', titleFr: 'Architectes du Futur', titleDarija: 'Bonat l-mostaqbal', descriptionEn: 'Complete Chapter 8 (Our Future) & Chapter 19 (Our Dream Life) and add 3 bucket list goals.', descriptionFr: 'Compléter les Chapitres 8 et 19 et ajouter 3 rêves à votre Bucket List.', descriptionDarija: 'Kmalto l-fassl 8 w 19 w zidto 3 ahdaf f Bucket List.', iconName: 'Compass' },
  { key: 'the_final_adventure', titleEn: 'Milestone 20 Explorers', titleFr: 'Explorateurs Étape 20', titleDarija: 'Abtal 20 Fassl', descriptionEn: 'Complete 20 chapters together on your way toward all 50 chapters.', descriptionFr: 'Compléter 20 chapitres ensemble sur la route des 50 chapitres.', descriptionDarija: 'Kmalto 20 fassl bjouj f r-rihla dyal 50 fassl.', iconName: 'Trophy' },
  { key: 'grand_universe_50', titleEn: 'Grand Finale Champions (50/50)', titleFr: 'Champions Univers Infini (50/50)', titleDarija: 'Abtal 50 Fassl', descriptionEn: 'Complete all 50 chapters together and unlock the complete Grand Relationship Report.', descriptionFr: 'Terminer les 50 chapitres ensemble et débloquer le Rapport Final complet.', descriptionDarija: 'Kmalto 50 fassl kamlin w ftahto t-taqrir n-niha2i l-kamil.', iconName: 'Crown' },
  { key: 'certified_overthinkers', titleEn: 'Certified Overthinkers', titleFr: 'Penseurs Certifiés', titleDarija: 'Mofakkirin b ch-chahada', descriptionEn: 'Complete Chapter 1 and Chapter 9 with thoughtful reflections.', descriptionFr: 'Compléter les Chapitres 1 et 9 avec réflexion.', descriptionDarija: 'Kmalto l-fassl 1 w l-fassl 9.', iconName: 'Lightbulb' },
  { key: 'best_friends_and_lovers', titleEn: 'Best Friends and Lovers', titleFr: 'Meilleurs Amis & Amoureux', titleDarija: 'Ahsen shab w hbab', descriptionEn: 'Send a Secret Letter, answer a Daily Question together, and complete a Surprise Challenge.', descriptionFr: 'Envoyer une Lettre Secrète, répondre à une Question du Jour et relever un Défi.', descriptionDarija: 'Sifto briya sirriya, jawbo 3la so2al l-youm w diro tahaddi.', iconName: 'Heart' },
];

export interface DateIdea {
  id: string;
  vibe: 'romantic' | 'affordable' | 'creative' | 'funny' | 'moroccan' | 'long_distance' | 'relaxing';
  setting: 'indoor' | 'outdoor' | 'at_home' | 'long_distance';
  title: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  estimatedCost: Record<LanguageCode, string>;
  duration: string;
}

const CORE_DATE_IDEAS: DateIdea[] = [
  {
    id: 'sunset_tea_picnic',
    vibe: 'romantic',
    setting: 'outdoor',
    title: { en: 'Golden Hour Mint Tea & Pastries Picnic', fr: 'Pique-nique thé à la menthe au coucher du soleil', ar: 'نزهة شاي بالنعناع وحلويات عند الغروب', darija: 'Piknik d atay w halwa f l-maghrib' },
    description: { en: 'Pack a thermos of hot mint tea, fresh pastries, a soft blanket, and a card game. Watch the sky turn lavender without touching your phones for 90 minutes.', fr: 'Emportez un thermos de thé chaud, des pâtisseries, un plaid doux et un jeu de cartes. Regardez le ciel devenir lavande sans téléphones pendant 90 min.', ar: 'أحضروا ترمس شاي ساخن بالنعناع، حلويات طازجة، بطانية مريحة، واستمتعوا بالغروب 90 دقيقة بلا هواتف.', darija: 'Hazzo thermos d atay skhon, chwiya d l-halwa, manta w carta. Tfarjo f chams katghrob bla tilifonat 90 dqiqa.' },
    estimatedCost: { en: 'Under 80 MAD / $8', fr: 'Moins de 8 €', ar: 'أقل من 80 درهم', darija: 'Qal mn 80 dh' },
    duration: '2h',
  },
  {
    id: 'blindfold_tasting',
    vibe: 'funny',
    setting: 'at_home',
    title: { en: 'Blindfolded Gourmet Snack Challenge', fr: 'Dégustation à l’aveugle hilarante', ar: 'تحدي التذوق معصوبي الأعين', darija: 'Mosabaqat d-dawq b l-3aynin mghammadin' },
    description: { en: 'Each person secretly buys 5 weird and delicious snacks/fruits under $5. Blindfold your partner and score their guesses!', fr: 'Chacun achète secrètement 5 snacks ou fruits surprenants. Bandez les yeux de l’autre et notez ses pronostics !', ar: 'يشتري كل شخص 5 وجبات خفيفة أو فواكه لذيذة سرا، ثم نغمض الأعين ونقيم التخمينات!', darija: 'Kol wahed ychri 5 hajat sghar b s-ser, nghamdo l-3aynin w nchofo chkon li y3raf l-madaq!' },
    estimatedCost: { en: 'Under 100 MAD / $10', fr: 'Moins de 10 €', ar: 'أقل من 100 درهم', darija: 'Qal mn 100 dh' },
    duration: '1.5h',
  },
  {
    id: 'two_person_bookclub',
    vibe: 'affordable',
    setting: 'indoor',
    title: { en: 'Bookstore Swap & Cozy Café Read', fr: 'Échange en librairie et lecture au café', ar: 'تبادل الكتب وقراءة دافئة في مقهى', darija: 'Ikhtiyar ktab l ba3diyatna w qahwa' },
    description: { en: 'Browse a bookstore for 20 minutes and pick a book (or postcard + magazine) for each other based on their current mood, then read side by side at a quiet café.', fr: 'Choisissez chacun un livre ou une carte postale pour l’autre en 20 min selon son humeur, puis installez-vous dans un café calme.', ar: 'اختاروا كتابا أو بطاقة لبعضكما خلال 20 دقيقة حسب المزاج، واقرأوا جنبا إلى جنب في مقهى هادئ.', darija: 'Khtaro ktab wla majalla l ba3diyatkom f 20 dqiqa w glso taqraw f qahwa had2a.' },
    estimatedCost: { en: 'Under 150 MAD / $15', fr: 'Moins de 15 €', ar: 'أقل من 150 درهم', darija: 'Qal mn 150 dh' },
    duration: '2.5h',
  },
  {
    id: 'portrait_paint_night',
    vibe: 'creative',
    setting: 'at_home',
    title: { en: 'Secret Canvas Portrait Reveal', fr: 'Soirée peinture : portrait secret', ar: 'أمسية رسم البورتريه السري', darija: 'Sahra d r-rasm: rsam charik dyalk!' },
    description: { en: 'Grab two small canvases and acrylic paints. Sit across from each other and paint each other’s portrait—no peeking until a dramatic 3-2-1 reveal!', fr: 'Prenez deux petites toiles et peignez le portrait l’un de l’autre sans tricher jusqu’au grand dévoilement final !', ar: 'أحضروا لوحتين صغيرتين وارسموا بعضكما دون النظر حتى لحظة الكشف النهائية 3-2-1!', darija: 'Khodo jouj lawhat w rrsmo ba3diyatkom bla ma tchoufo hta tssaliw w tdiro 3-2-1!' },
    estimatedCost: { en: 'Under 150 MAD / $15', fr: 'Moins de 15 €', ar: 'أقل من 150 درهم', darija: 'Qal mn 150 dh' },
    duration: '2h',
  },
  {
    id: 'mystery_chef_cookoff',
    vibe: 'moroccan',
    setting: 'at_home',
    title: { en: 'Mediterranean & Moroccan Fusion Cook-Off', fr: 'Atelier cuisine fusion à deux', ar: 'تحدي الطبخ الإبداعي معا', darija: 'Tahaddi t-tyab f l-kozina' },
    description: { en: 'Pick a region neither of you has cooked from yet, prepare an authentic homemade dish and dessert, turn on music, and plate it together.', fr: 'Trouvez une recette authentique + dessert, mettez votre playlist et cuisinez tout de zéro.', ar: 'اختاروا وصفة أصيلة وحلوى، وشغّلوا الموسيقى واطبخوها معا.', darija: 'Jarrbo chi akla jdida mn l-awel m3a mousiqa zwina.' },
    estimatedCost: { en: 'Under 180 MAD / $18', fr: 'Moins de 18 €', ar: 'أقل من 180 درهم', darija: 'Qal mn 180 dh' },
    duration: '2.5h',
  },
  {
    id: 'candlelit_letter_night',
    vibe: 'romantic',
    setting: 'at_home',
    title: { en: 'Lanterns, Vinyl Vibes & Future Letters', fr: 'Soirée bougies, musique douce et lettres futures', ar: 'سهرة الشموع والموسيقى الهادئة ورسائل المستقبل', darija: 'Lila d ch-chma3 w briyat l-mostaqbal' },
    description: { en: 'Dim the lights, light two scented candles, make warm herbal tea or hot chocolate, and write Secret Letters inside this app set to unlock on your next anniversary.', fr: 'Tamisez la lumière, allumez deux bougies et écrivez-vous des Lettres Secrètes ici à ouvrir pour votre prochain anniversaire.', ar: 'خفّضوا الإضاءة، أشعلوا شمعتين، واكتبوا رسائل سرية هنا تفتح في ذكراكم القادمة.', darija: 'Ch3lo ch-chma3, diro atay wla chocolat skhon, w ktbo briyat sirriya hna t-hal f l-3id j-jay.' },
    estimatedCost: { en: 'Free at home', fr: 'Gratuit à la maison', ar: 'مجانا في البيت', darija: 'Fabor f dar' },
    duration: '1.5h',
  },
  {
    id: 'tourist_in_own_city',
    vibe: 'affordable',
    setting: 'outdoor',
    title: { en: 'Be Tourists in Your Own City', fr: 'Touristes dans notre propre ville', ar: 'كونوا سياحا في مدينتكم', darija: 'Kono siyah f mdintkom' },
    description: { en: 'Dress nicely, grab a camera, visit a historic garden or museum you always walk past, and end with street snacks you haven’t had since childhood.', fr: 'Visitez un jardin ou monument devant lequel vous passez toujours sans entrer, puis terminez avec une gourmandise d’enfance.', ar: 'زوروا حديقة أو معلمة تمرون بها دائما دون دخولها، واختموا بوجبة خفيفة من أيام الطفولة.', darija: 'Zoro chi jarda wla blasa qdima dima katdouzo hdaha bla ma dakhlo, w aklo chi haja d s-soghr.' },
    estimatedCost: { en: 'Under 100 MAD / $10', fr: 'Moins de 10 €', ar: 'أقل من 100 درهم', darija: 'Qal mn 100 dh' },
    duration: '3h',
  },
  {
    id: 'powerpoint_comedy_night',
    vibe: 'funny',
    setting: 'long_distance',
    title: { en: '5-Minute Ridiculous Presentation Night', fr: 'Soirée présentations absurdes de 5 minutes', ar: 'أمسية العروض المضحكة لمدة 5 دقائق', darija: 'Sahrat l-3oroud l-modhika' },
    description: { en: 'Each partner makes a funny 5-slide presentation on a silly topic (e.g., “Why I deserve the blanket” or “Ranking our inside jokes”) and presents it on video call.', fr: 'Chacun prépare 5 slides hilarantes sur un sujet absurde (« Pourquoi je mérite la couette ») et présente en appel vidéo.', ar: 'يجهز كل شريك 5 شرائح مضحكة حول موضوع طريف وتُقدّم عبر مكالمة فيديو!', darija: 'Kol wahed ywajjad 5 slides modhika w ntafrjo fiha f appel vidéo!' },
    estimatedCost: { en: 'Free!', fr: 'Gratuit !', ar: 'مجاني!', darija: 'Fabor!' },
    duration: '1.5h',
  },
];

const DATE_MODES: Array<{
  vibe: DateIdea['vibe'];
  setting: DateIdea['setting'];
  costEn: string;
  costFr: string;
  costAr: string;
  costDa: string;
  duration: string;
  themes: Array<[string, string, string, string]>;
}> = [
  {
    vibe: 'moroccan',
    setting: 'outdoor',
    costEn: '40–120 MAD',
    costFr: '4–12 €',
    costAr: '40-120 درهم',
    costDa: '40-120 dh',
    duration: '2h',
    themes: [
      ['Msemen & Amlou Morning Walk', 'Matinée Msemen & Amlou', 'نزهة صباحية بالمسمن والأملو', 'Kharja d s-sbah b msemen w amlou'],
      ['Kasbah Alleyway Photo Hunt', 'Chasse photo dans la Kasbah', 'جولة تصوير في أزقة القصبة', 'Tssawar f drouba d l-qassba'],
      ['Rabat Oudayas Mint Tea Balcony', 'Thé aux Oudayas de Rabat', 'شاي بالنعناع في الأوداية', 'Atay f l-Oudayas'],
      ['Corniche Twilight Fruit Juice Stroll', 'Jus frais au coucher sur la Corniche', 'عصير طازج ومشي على الكورنيش', '3assir w mchi f l-Corniche'],
      ['Spice Market Scent Guessing Game', 'Jeu des senteurs au souk des épices', 'تحدي تخمين التوابل في السوق', 'L-3attar w tahaddi r-riha'],
      ['Artisan Pottery & Zellij Workshop', 'Atelier poterie et zellige à deux', 'ورشة الخزف والزليج المغربي', 'Warchat l-fokhar w z-zellij'],
      ['Chefchaouen-Inspired Indigo Cafe Date', 'Café bleu style Chefchaouen', 'جلسة مقهى مستوحاة من شفشاون', 'Qahwa zarqa bhal Chaouen'],
      ['Harira & Chebakia Rainy Evening', 'Soirée Harira & Chebakia sous la pluie', 'أمسية حريرة وشباكية دافئة', 'Lila d l-harira f l-bard'],
      ['Ocean Cliff Sunset + Pastilla Tasting', 'Coucher de soleil face à l’océan', 'غروب الشمس وتذوق البسطيلة', 'Chams f l-bhar w bastila'],
      ['Andalusian Garden Bench Letters', 'Lettres sur un banc du jardin andalou', 'كتابة رسائل في الحديقة الأندلسية', 'Briyat f l-jarda l-andalousiya'],
    ],
  },
  {
    vibe: 'long_distance',
    setting: 'long_distance',
    costEn: 'Free',
    costFr: 'Gratuit',
    costAr: 'مجاني',
    costDa: 'Fabor',
    duration: '1h',
    themes: [
      ['3-2-1 Tea Pour & Video Call Toast', 'Thé synchronisé en appel vidéo', 'تحضير الشاي ومكالمة فيديو متزامنة', 'Atay f nafs l-waqt f appel'],
      ['Virtual GeoGuessr Tour of Future Trips', 'Tour du monde virtuel GeoGuessr', 'جولة افتراضية لرحلاتنا القادمة', 'Safar iftiradi f kharita'],
      ['Simultaneous Audio Book Walk', 'Balade simultanée avec même livre audio', 'مشي متزامن مع نفس القصة الصوتية', 'Mchi bjouj b nafs l-podcast'],
      ['Screen-Share Dream Apartment Sketch', 'Dessiner notre futur salon en partage d’écran', 'تخطيط بيت المستقبل على الشاشة', 'Rasmo dar l-ahlam f chacha'],
      ['Live Recipe Cook-Along Across Miles', 'Cuisiner la même recette à distance', 'طبخ نفس الوصفة عن بعد معا', 'Ntiybo nafs l-akla 3an bo3d'],
      ['Playlist Swap & Lyric Breakdown Call', 'Échange de playlists & paroles préférées', 'تبادل قوائم الأغاني والذكريات', 'Tbadal l-aghani w l-ma3ani'],
      ['Museum Virtual Gallery Tour Date', 'Visite virtuelle d’un grand musée', 'جولة افتراضية في متحف عالمي', 'Ziyarat mat-haf 3abr l-internet'],
      ['Cooperative Escape Room Puzzle Night', 'Soirée Escape Room coopérative ici', 'أمسية الهروب التعاوني هنا', 'L3bat Escape Room bjouj'],
      ['Dual Sunset Moon Watch Call', 'Observer le crépuscule ensemble par fenêtre', 'مراقبة السماء والهلال في مكالمة', 'Tfarjo f l-qamar f nafs l-lahda'],
      ['Parallel Diary Read-Aloud Date', 'Lire nos journaux parallèles à voix haute', 'قراءة يومياتنا المتوازية سويا', 'Qra2at l-modakkirat bjouj'],
    ],
  },
  {
    vibe: 'romantic',
    setting: 'at_home',
    costEn: 'Under 70 MAD',
    costFr: 'Moins de 7 €',
    costAr: 'أقل من 70 درهم',
    costDa: 'Qal mn 70 dh',
    duration: '2h',
    themes: [
      ['Candlelight Memory Slideshow Night', 'Diaporama souvenirs à la bougie', 'عرض صور الذكريات على ضوء الشموع', 'Ch-chma3 w t-tsawar l-qdam'],
      ['Handwritten Future Capsule Box Night', 'Soirée boîte à lettres du futur', 'أمسية كبسولة رسائل المستقبل', 'Sandouq briyat l-mostaqbal'],
      ['Acoustic Slow Playlist Balcony Evening', 'Soirée acoustique sur le balcon', 'أمسية موسيقية هادئة في الشرفة', 'Sahra had2a f l-balkon'],
      ['Homemade Fondue & Fruit Skewers', 'Brochettes de fruits et chocolat chaud', 'فواكه بالشوكولاتة الدافئة', 'Fawakih b chocolat skhon'],
      ['36 Questions Closeness Card Session', 'Session des 36 questions complices', 'جلسة الـ 36 سؤالا للتقارب', 'Jalsat 36 so2al mn l-qalb'],
      ['Gratitude Jar Refill & Slow Dance', 'Remplir le bocal de gratitude & danse lente', 'تعبئة جرة الامتنان ورقصة هادئة', 'Bocal d ch-chokr w mousiqa'],
      ['Home Spa: Warm Towel & Hand Massage', 'Spa maison : détente et tisane', 'سبا منزلي هادئ مع شاي الأعشاب', 'Raha f dar m3a lwiza'],
      ['Breakfast-for-Dinner Candle Picnic', 'Dîner petit-déjeuner aux chandelles', 'عشاء فطور دافئ بالشموع', 'Ftor f l-3cha b ch-chma3'],
      ['Polaroid Scrapbook Frame Craft Night', 'Atelier cadre et album souvenirs', 'تصميم ألبوم صور يدوي معا', 'Album t-tsawar msaweb b l-yed'],
      ['Starlight Rooftop Blankets & Wishes', 'Étoiles et vœux sous une couverture', 'نجوم وأمنيات تحت البطانية', 'N-nojom w l-amani f s-stah'],
    ],
  },
  {
    vibe: 'creative',
    setting: 'indoor',
    costEn: '50–150 MAD',
    costFr: '5–15 €',
    costAr: '50-150 درهم',
    costDa: '50-150 dh',
    duration: '2.5h',
    themes: [
      ['Clay Magnet Sculpting Challenge', 'Atelier petits aimants en argile', 'صناعة مجسمات طينية لطيفة', 'Ta3jin w rasm b l-ghissoul'],
      ['Origami Bouquet Folding Contest', 'Concours de bouquet en origami', 'صناعة باقة زهور ورقية', 'Warda b l-wraq'],
      ['Watercolor Postcard Swap for Each Other', 'Aquarelle : carte postale surprise', 'رسم بطاقة بريدية بالألوان المائية', 'Rasm karta l ba3diyatna'],
      ['Board Game Café Mini Tournament', 'Mini tournoi au café jeux de société', 'بطولة ألعاب طاولة في مقهى', 'Mousabaqa f qahwa d l-al3ab'],
      ['Disposable Camera Adventure Walk', 'Balade photo façon argentique', 'جولة تصوير بكاميرا فيلم', 'Kharja d t-tsawar'],
      ['Custom Mug Painting Night', 'Peinture sur tasses en céramique', 'تلوين أكواب خاصة بكما', 'Zwaq l-kissan d qahwa'],
      ['Thrift Book Cover Guessing Game', 'Choisir des livres selon la couverture', 'لعبة تخمين الكتب من أغلفتها', 'Khtiyar l-kotob mn l-ghilaf'],
      ['Create Our Own Couple Coat of Arms', 'Créer le blason officiel I² Universe', 'تصميم شعار خاص بعالمنا', 'Chi3ar khass b I²'],
      ['Soundtrack Curating for Every Mood', 'Créer 4 playlists pour nos saisons', 'ترتيب قوائم أغاني لكل مزاج', 'Playlists l kol lahda'],
      ['Calligraphy Card Writing Session', 'Atelier calligraphie et cartes douces', 'ورشة خط عربي وبطاقات', 'L-khatt l-3arabi w l-briyat'],
    ],
  },
  {
    vibe: 'funny',
    setting: 'at_home',
    costEn: 'Under 60 MAD',
    costFr: 'Moins de 6 €',
    costAr: 'أقل من 60 درهم',
    costDa: 'Qal mn 60 dh',
    duration: '1.5h',
    themes: [
      ['Mute-Audio Film Dubbing Comedy', 'Doublage improvisé de scène muette', 'دبلجة كوميدية لمشاهد صامتة', 'Dablaja modhika l aflam'],
      ['Guess the Soda / Tea Blind Cup Test', 'Test à l’aveugle de boissons', 'تحدي تذوق المشروبات غمزاً', 'Tahaddi d l-machrobat'],
      ['Mirror Outfit Swap Styling Challenge', 'Relooking : chacun choisit la tenue de l’autre', 'كل شريك يختار ملابس الآخر', 'Kol wahed ykhtar hwayej lakhor'],
      ['Opposite-Hand Drawing Tournament', 'Dessiner uniquement de la main gauche', 'مسابقة الرسم باليد غير المعتادة', 'Rasm b l-yed l-mkhalafa'],
      ['Freeze-Dance Kitchen Cooking Marathon', 'Cuisiner sur pauses musicales surprises', 'طبخ على إيقاع التوقف المفاجئ', 'T-tyab m3a l-mousiqa'],
      ['Ridiculous Courtroom Evidence Debate', 'Audience hilarante du Tribunal I²', 'جلسة مرحة في محكمة الحب', 'Mahkama modhika'],
      ['Chopstick Marshmallow Tower Race', 'Tour de chamallows aux baguettes', 'بناء برج بالعيدان الخشبية', 'Bina2 borj b da7k'],
      ['Rate Weird Snacks Like Michelin Critics', 'Critiques gastronomiques de snacks à 5 DH', 'تقييم وجبات خفيفة كالطهاة الكبار', 'Taqyim halwa b 5 dh'],
      ['Silent Charades of Inside Jokes', 'Mimes de nos blagues secrètes', 'تمثيل النكات الخاصة بالإشارة', 'Ichara d tazlayt dyalna'],
      ['Two-Minute Fridge Chopped Challenge', 'Chef surprise avec 4 ingrédients du frigo', 'تحدي الطبخ بـ 4 مكونات عشوائية', 'Wajba b 4 hajat mn t-tallaja'],
    ],
  },
];

const SEASONING = [
  ['with Polaroids', 'avec Polaroïds', 'مع صور فورية', 'b t-tsawar'],
  ['at Sunset', 'au coucher du soleil', 'عند الغروب', 'f l-maghrib'],
  ['with Fresh Tea', 'avec un thé chaud', 'مع الشاي الطازج', 'm3a atay skhon'],
  ['Unplugged (No Phones)', 'sans téléphones', 'بلا هواتف', 'bla tilifonat'],
  ['Rainy-Day Edition', 'édition jour de pluie', 'نسخة يوم ممطر', 'dyal chta'],
  ['Weekend Morning', 'matin de week-end', 'صباح عطلة الأسبوع', 'sbah l-weekend'],
  ['Under Lantern Light', 'à la lumière douce', 'على ضوء الفوانيس', 'b do l-fanous'],
  ['with Soundtrack', 'en musique', 'مع موسيقى هادئة', 'm3a mousiqa zwina'],
  ['Quick 45-Min Break', 'pause express 45 min', 'استراحة سريعة 45 دقيقة', 'khrijat 45 dqiqa'],
  ['Celebration Edition', 'édition célébration', 'نسخة احتفالية', 'dyal l-farha'],
];

const GENERATED_DATES: DateIdea[] = [];
let ideaIdx = 1;
for (const mode of DATE_MODES) {
  for (let t = 0; t < mode.themes.length; t++) {
    for (let s = 0; s < SEASONING.length; s++) {
      const [enTitle, frTitle, arTitle, daTitle] = mode.themes[t];
      const [enS, frS, arS, daS] = SEASONING[s];
      GENERATED_DATES.push({
        id: `date_idea_${ideaIdx++}`,
        vibe: mode.vibe,
        setting: mode.setting,
        title: {
          en: `${enTitle} — ${enS}`,
          fr: `${frTitle} — ${frS}`,
          ar: `${arTitle} — ${arS}`,
          darija: `${daTitle} — ${daS}`,
        },
        description: {
          en: `Date Idea #${ideaIdx - 1}: Turn "${enTitle}" into an intentional shared moment (${enS}), then save one note or photo in your timeline.`,
          fr: `Idée #${ideaIdx - 1} : Transformez « ${frTitle} » en moment complice (${frS}), puis gardez un petit souvenir ensemble.`,
          ar: `فكرة موعد #${ideaIdx - 1}: حولوا «${arTitle}» إلى لحظة مميزة (${arS}) واحفظوا ذكرى لطيفة في ألبومكم.`,
          darija: `Fikra #${ideaIdx - 1}: Dirou "${daTitle}" (${daS}) w khabbio chi tswira wla kalma zwina f Memory Wall.`,
        },
        estimatedCost: { en: mode.costEn, fr: mode.costFr, ar: mode.costAr, darija: mode.costDa },
        duration: mode.duration,
      });
    }
  }
}

export const DATE_IDEAS_POOL: DateIdea[] = [...CORE_DATE_IDEAS, ...GENERATED_DATES];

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
      ar: [
        'إيمان لا تزال تفكر. الأشياء الجميلة تأخذ وقتها.',
        'أنهيت أولا يا إدريس! الآن دور إيمان.',
        'إجاباتك محفوظة بأمان حتى تنتهي إيمان.',
        'إدريس جاهز للكشف! ننتظر إيمان.',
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
      ar: [
        'إدريس لا يزال يفكر. الأشياء الجميلة تأخذ وقتها.',
        'أنهيت أولا يا إيمان! حان دور إدريس.',
        'إجاباتك محفوظة بأمان حتى ينتهي إدريس.',
        'إيمان جاهزة! لنرَ إن كان إدريس يفكر مثلك.',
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
      ar: [
        'أنهت إيمان! دورك يا إدريس.',
        'إيمان تنتظر إجاباتك لفتح النتائج معا!',
        'إيمان حفظت اختياراتها بالفعل، حان وقتك يا إدريس!',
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
      ar: [
        'أنهى إدريس! دورك يا إيمان.',
        'إدريس ينتظرك لفتح النتائج معا!',
        'إدريس حفظ اختياراته بالفعل، أرينا جانبك يا إيمان!',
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
      ar: [
        'اتفقتم على كل شيء تقريبا!',
        'قلب واحد وتفكير متناغم!',
        'يبدو أنكما تقرآن أفكار بعضكما!',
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
      ar: [
        'إجابات مختلفة، لكن نفس الفريق دائما.',
        'يبدو أن هناك نقاشا لطيفا الليلة!',
        'الاختلافات تجعل قصتكما أجمل.',
        'مفاجأة: لم يتوقع أحد هذه النتيجة!',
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
      ar: 'مبارك! فتحتم فصلا جديدا من قصتكما.',
      darija: 'Mabrouk! Ftahto fassl jdid mn qissatkom!',
    },
  },
};

export function pickContextualMessage(list: string[], seedNumber: number): string {
  return list[Math.abs(seedNumber) % list.length];
}
