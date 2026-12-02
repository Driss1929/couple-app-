export interface MoroccoCitySeed {
  slug: string;
  name: string;
  emoji: string;
  region: string;
  lat: number;
  lng: number;
  highlightEn: string;
  highlightDarija: string;
}

export const MOROCCO_CITIES: MoroccoCitySeed[] = [
  { slug: 'casablanca', name: 'Casablanca', emoji: '🌊', region: 'Casablanca-Settat', lat: 33.5731, lng: -7.5898, highlightEn: 'Corniche sunset walk & Hassan II mosque breeze', highlightDarija: 'Mchi f Corniche w riht l-bhar' },
  { slug: 'marrakech', name: 'Marrakech', emoji: '🏮', region: 'Marrakech-Safi', lat: 31.6295, lng: -7.9811, highlightEn: 'Lantern rooftops, orange juice & Palmeraie dusk', highlightDarija: 'Stoha b l-fanous w l-3assir d l-limoun' },
  { slug: 'agadir', name: 'Agadir', emoji: '🏖️', region: 'Souss-Massa', lat: 30.4278, lng: -9.5981, highlightEn: 'Golden bay beach stroll & Taghazout coffee', highlightDarija: 'Chatt d Agadir w qahwa f Taghazout' },
  { slug: 'chefchaouen', name: 'Chefchaouen', emoji: '💙', region: 'Tanger-Tétouan-Al Hoceïma', lat: 35.1688, lng: -5.2636, highlightEn: 'Blue pearl staircases & Rif mountain tea', highlightDarija: 'Drouj z-zraq w atay f jbal' },
  { slug: 'taroudant', name: 'Taroudant', emoji: '🏰', region: 'Souss-Massa', lat: 30.4703, lng: -8.8769, highlightEn: 'Ochre ramparts & quiet oasis hospitality', highlightDarija: 'S-swar d Taroudant w l-wahat' },
  { slug: 'ifrane', name: 'Ifrane', emoji: '❄️', region: 'Fès-Meknès', lat: 33.5228, lng: -5.1109, highlightEn: 'Cedar forests, snow air & fireplace hot chocolate', highlightDarija: 'Ghaba d l-arz w l-bard z-zwin' },
  { slug: 'essaouira', name: 'Essaouira', emoji: '⛵', region: 'Marrakech-Safi', lat: 31.5085, lng: -9.7595, highlightEn: 'Atlantic ramparts, seagulls & grilled sea breeze', highlightDarija: 'S-sqala w r-rih d l-bhar' },
  { slug: 'merzouga', name: 'Merzouga', emoji: '🐪', region: 'Drâa-Tafilalet', lat: 31.0802, lng: -4.0134, highlightEn: 'Erg Chebbi dunes & Sahara canopy of stars', highlightDarija: 'R-rmal d Sahra w n-nojom f l-lil' },
  { slug: 'tangier', name: 'Tangier', emoji: '🌅', region: 'Tanger-Tétouan-Al Hoceïma', lat: 35.7595, lng: -5.834, highlightEn: 'Café Hafa mint tea overlooking two seas', highlightDarija: 'Qahwa Hafa qoddam l-bhar w l-mo7it' },
  { slug: 'fes', name: 'Fès', emoji: '🕌', region: 'Fès-Meknès', lat: 34.0181, lng: -5.0078, highlightEn: 'Timeless medina alleys, zellij & craftsmanship', highlightDarija: 'L-madina l-qdima w z-zellij' },
  { slug: 'rabat', name: 'Rabat', emoji: '🌿', region: 'Rabat-Salé-Kénitra', lat: 34.0209, lng: -6.8416, highlightEn: 'Kasbah Oudayas white walls & mint tea over Bouregreg', highlightDarija: 'L-Oudayas w atay 3la l-wad' },
  { slug: 'dakhla', name: 'Dakhla', emoji: '🪁', region: 'Dakhla-Oued Ed-Dahab', lat: 23.6848, lng: -15.9579, highlightEn: 'Turquoise lagoon calm & desert meets ocean', highlightDarija: 'L-laguna z-zarqa w s-sahra' },
];

export const MOROCCO_DISHES: Array<{ id: string; name: string; emoji: string; regionNote: string }> = [
  { id: 'tagine_kefta', name: 'Tagine Kefta bil Bayd', emoji: '🍲', regionNote: 'Slow tomato sauce, cumin & warm khobz' },
  { id: 'couscous_friday', name: 'Friday Seven-Veggie Couscous', emoji: '🥘', regionNote: 'Sweet caramelized onions & tfaya' },
  { id: 'pastilla_fassi', name: 'Fassi Almond Pastilla', emoji: '🥧', regionNote: 'Crispy warqa dusted with cinnamon & sugar' },
  { id: 'harira_dates', name: 'Homemade Harira, Chebakia & Dates', emoji: '🥣', regionNote: 'Ramadan twilight classic' },
  { id: 'rfissa', name: 'Warm Trid & Lentil Rfissa', emoji: '🍛', regionNote: 'Fenugreek, saffron & cozy family tables' },
  { id: 'tangia', name: 'Marrakchi Tangia', emoji: '🏺', regionNote: 'Preserved lemon, smen & slow patience' },
  { id: 'msemen_honey', name: 'Flaky Msemen with Honey & Amlou', emoji: '🥞', regionNote: 'Sunday morning perfection with mint tea' },
  { id: 'baghrir', name: 'Thousand-Hole Baghrir', emoji: '🍯', regionNote: 'Warm butter & orange-blossom honey' },
  { id: 'zaalouk', name: 'Smoky Roasted Zaalouk & Taktouka', emoji: '🍆', regionNote: 'Classic Moroccan mezze duo' },
  { id: 'atay_naanaa', name: 'Foamy Atay bil Naanaa', emoji: '🫖', regionNote: 'High-poured froth from up high' },
  { id: 'seffa', name: 'Sweet Seffa Medfouna', emoji: '🍚', regionNote: 'Steamed vermicelli, toasted almonds & cinnamon' },
  { id: 'bissara', name: 'Winter Olive-Oil Bissara', emoji: '🫒', regionNote: 'Best eaten on rainy afternoons with cumin' },
];

export const THE_36_QUESTIONS: Array<{ set: 1 | 2 | 3; number: number; en: string; fr: string; darija: string }> = [
  { set: 1, number: 1, en: 'Given the choice of anyone in the world, whom would you invite as a dinner guest?', fr: 'Si tu pouvais inviter n’importe qui à dîner, qui choisirais-tu ?', darija: 'Ila qdarti t3rad 3la ay wahd f l-3alam l l-3cha, chkon tkhtar?' },
  { set: 1, number: 2, en: 'Would you like to be famous? In what way?', fr: 'Aimerais-tu être célèbre ? De quelle manière ?', darija: 'Bghiti tkoun machhour? B achmn tariqa?' },
  { set: 1, number: 3, en: 'Before making an important call, do you ever rehearse what you will say?', fr: 'Avant un appel important, répètes-tu ce que tu vas dire ?', darija: 'Qbel chi mokalama mohima, wach katwajjad chno ghadi tgol?' },
  { set: 1, number: 4, en: 'What would constitute a "perfect" day for you?', fr: 'À quoi ressemblerait une journée « parfaite » pour toi ?', darija: 'Kifach katkhayel nhar "mithali" dyalk?' },
  { set: 1, number: 5, en: 'When did you last sing to yourself or to someone else?', fr: 'Quand as-tu chanté pour la dernière fois ?', darija: 'Imta akher marra ghanniti l rassek wla l chi wahd?' },
  { set: 1, number: 6, en: 'If you could retain either the mind or health of a 30-year-old for life, which would you pick?', fr: 'Préférerais-tu garder l’esprit ou l’énergie de tes 30 ans toute ta vie ?', darija: 'Tfeddel tbqa b 3aqlek wla b sahtek d 30 3am?' },
  { set: 1, number: 7, en: 'For what in your life do you feel most grateful right now?', fr: 'De quoi es-tu le plus reconnaissant(e) en ce moment ?', darija: '3la chno katchkor Allah ktar had l-ayyam?' },
  { set: 1, number: 8, en: 'If you could change anything about how you grew up, what would it be?', fr: 'Si tu pouvais changer un détail de ton enfance, ce serait quoi ?', darija: 'Ila qdarti tbaddal chi haja f t-tarbiya wla s-soghr, chno hia?' },
  { set: 1, number: 9, en: 'Share your life story in three minutes with kindness and honesty.', fr: 'Raconte ton histoire en trois minutes avec douceur.', darija: 'Lakhass qissat hyatek f 3 dqayeq b hodo2.' },
  { set: 1, number: 10, en: 'If you could wake up tomorrow having gained one new skill or ability, what would it be?', fr: 'Quelle nouvelle compétence aimerais-tu acquérir dès demain ?', darija: 'Achmn mahara jdida tmanniti tkoun 3andek ghedda?' },
  { set: 1, number: 11, en: 'If a wise mirror could tell you one truth about your future self, what would you ask?', fr: 'Si un miroir sage pouvait répondre à une question sur ton avenir, laquelle ?', darija: 'Chno bghiti tsawwal 3la mostaqbalek?' },
  { set: 1, number: 12, en: 'Is there something you have dreamed of doing for a long time? Why haven’t you yet?', fr: 'Y a-t-il un vieux rêve que tu n’as pas encore réalisé ?', darija: 'Wach kayna chi haja kat-hlem tdirha hadi modda?' },
  { set: 2, number: 13, en: 'What is the greatest accomplishment of your life so far?', fr: 'Quelle est ta plus grande fierté jusqu’à présent ?', darija: 'Chno akbar injaz fakhor bih l-had sa3a?' },
  { set: 2, number: 14, en: 'What do you value most in a friendship?', fr: 'Qu’est-ce qui compte le plus pour toi en amitié ?', darija: 'Chno aham haja f s-sadaqa 3andek?' },
  { set: 2, number: 15, en: 'What is your most treasured childhood or family memory?', fr: 'Quel est ton souvenir le plus précieux ?', darija: 'Chno aghla dikra 3andek mn s-soghr wla l-3a2ila?' },
  { set: 2, number: 16, en: 'What memory makes you smile even on your hardest days?', fr: 'Quel souvenir te fait sourire même les jours difficiles ?', darija: 'Achmn dikra katfarrahak wakha f nhar s3ib?' },
  { set: 2, number: 17, en: 'If you knew everything you care about was safe, what habit would you start tomorrow?', fr: 'Si tout était sécurisé, quelle habitude commencerais-tu demain ?', darija: 'Chno l-3ada li bghiti tbda ghedda?' },
  { set: 2, number: 18, en: 'What does genuine friendship mean in our relationship?', fr: 'Que signifie être meilleurs amis dans votre couple ?', darija: 'Chno ma3na nkono ahsen shab f nafs l-waqt?' },
  { set: 2, number: 19, en: 'What roles do affection, kindness, and patience play in your life?', fr: 'Quelle place occupent la tendresse et la patience dans ta vie ?', darija: 'Chno dawr l-hanan w s-sber f hyatek?' },
  { set: 2, number: 20, en: 'Take turns sharing three sincere qualities you admire in each other.', fr: 'Partagez chacun trois qualités sincères que vous admirez chez l’autre.', darija: 'Kol wahed ygol 3 sifat zwinin f l-akhor.' },
  { set: 2, number: 21, en: 'How warm and close is your family, and which tradition do you cherish?', fr: 'Quelle tradition familiale chéris-tu le plus ?', darija: 'Chno aham taqlid 3a2ili katbghih?' },
  { set: 2, number: 22, en: 'How do you feel about the way your mother or family shows care?', fr: 'Comment ta famille montre-t-elle son affection ?', darija: 'Kifach l-walida w l-3a2ila kaybayno l-hob?' },
  { set: 2, number: 23, en: 'Make three true "we" statements about what you already see in us right now.', fr: 'Formule trois phrases vraies commençant par « Nous… » sur votre duo.', darija: 'Gol 3 jomal sahiha katbda b "Hna..." 3likom bjouj.' },
  { set: 2, number: 24, en: 'Complete: "I wish I had someone with whom I could share ___"', fr: 'Complète : « J’aimerais partager avec toi ___ »', darija: 'Kammal: "Bghit ncharek m3ak ___"' },
  { set: 3, number: 25, en: 'If we stay best friends forever, what is one thing you want me always to remember about you?', fr: 'Que veux-tu que je n’oublie jamais à ton sujet ?', darija: 'Chno wahd l-haja li bghitini dima ntfakarha fik?' },
  { set: 3, number: 26, en: 'Tell your partner something you genuinely like about how they treat people.', fr: 'Dis à ton partenaire ce que tu admires dans sa façon de traiter les autres.', darija: 'Gol l charik dyalk chno katbghi f ta3amolo m3a n-nas.' },
  { set: 3, number: 27, en: 'Share an endearing embarrassing story you can laugh about now.', fr: 'Partage une anecdote drôle et un peu gênante dont tu ris aujourd’hui.', darija: 'Hki chi mawqif mohrij w modhik tsa3at bih daba.' },
  { set: 3, number: 28, en: 'When was the last time you felt deeply moved or cried happy tears?', fr: 'Quand as-tu été très ému(e) ou pleuré de joie dernièrement ?', darija: 'Imta akher marra ta2atarti bzzaf wla bkiti b l-farha?' },
  { set: 3, number: 29, en: 'Tell your partner something specific you already appreciate about their heart.', fr: 'Dis-lui quelque chose de précis que tu apprécies chez lui/elle.', darija: 'Gol lih chi haja mohaddada katqaddarha f qalbo.' },
  { set: 3, number: 30, en: 'What topic feels too precious to joke carelessly about?', fr: 'Quel sujet mérite toujours beaucoup de respect et de sérieux ?', darija: 'Achmn mawdo3 ma khassnach ndahko 3lih b s-sahal?' },
  { set: 3, number: 31, en: 'If you had to write a gratitude letter to one person tonight, what would it say?', fr: 'Si tu écrivais une lettre de gratitude ce soir, que dirait-elle ?', darija: 'Ila ktabti briyat chokr had l-lila, chno tgol fiha?' },
  { set: 3, number: 32, en: 'Your home is safe and everyone is healthy—if you could save only one keepsake box item, what is it?', fr: 'Quel objet souvenir sentimental sauverais-tu en premier ?', darija: 'Chno l-haja l-ma3nawiya li ghadi thafed 3liha l-wla?' },
  { set: 3, number: 33, en: 'Whose kindness in your life left a mark you hope to pass forward?', fr: 'La gentillesse de qui t’inspire à être meilleur(e) ?', darija: 'Tayibat chkon f hyatek li bghiti tdir bhalha?' },
  { set: 3, number: 34, en: 'Share a quiet personal worry so it becomes half as heavy.', fr: 'Partage une petite inquiétude pour la rendre deux fois plus légère.', darija: 'Charek chi qalaq sghir bach ykhfaf 3lik.' },
  { set: 3, number: 35, en: 'What small everyday moment with your partner feels like "home" to you?', fr: 'Quel petit moment quotidien avec ton partenaire te donne un sentiment de « chez-soi » ?', darija: 'Chno l-lahda sghira li kathas fiha b "d-dar" m3a charik dyalk?' },
  { set: 3, number: 36, en: 'Look ahead one year: what do you want to thank your partner for doing today?', fr: 'Dans un an, de quoi voudras-tu remercier ton partenaire aujourd’hui ?', darija: 'Ba3d 3am, 3la chno bghiti tchkor charik dyalk mn daba?' },
];

export const ESCAPE_ROOMS = [
  {
    id: 'marrakech_lantern',
    title: 'The Lantern Library of Marrakech',
    steps: [
      { prompt: 'Clue 1 (Cooperative): Count the letters in the Moroccan city famous for blue alleys ("CHEFCHAOUEN") minus the 4 seasons.', answer: '7' },
      { prompt: 'Clue 2: Moroccan mint tea needs 3 pillars: Green Tea, Sugar, and ____ (4 letters).', answer: 'mint' },
      { prompt: 'Clue 3: Combine Idriss & Imane’s initials with the square power that names our app (single word, lowercase e.g. "i2").', answer: 'i2' },
    ],
  },
  {
    id: 'sunset_train',
    title: 'The Casablanca–Tangier Night Train',
    steps: [
      { prompt: 'Clue 1: Morocco’s red-city spice lantern square is Jemaa el-____ (4 letters).', answer: 'fnaa' },
      { prompt: 'Clue 2: Number of stars on the Moroccan flag + days in a week = ?', answer: '8' },
      { prompt: 'Clue 3: Opposite of distant in one word (5 letters, lowercase):', answer: 'close' },
    ],
  },
];

export const CROSSWORD_PUZZLES = [
  {
    id: 'cw_morocco_tea',
    title: 'Atay & Evenings Mini Crossword',
    clues: [
      { key: '1A', clue: 'Traditional Moroccan mint tea word in Darija (4 letters)', answer: 'ATAY' },
      { key: '2A', clue: 'Slow-cooked Moroccan clay pot dish (6 letters)', answer: 'TAGINE' },
      { key: '3D', clue: 'Sweet greeting meaning "peace" (6 letters)', answer: 'SALAAM' },
      { key: '4D', clue: 'Our pair name square (2 chars)', answer: 'I2' },
    ],
  },
];

export const GEOGRAPHY_PROMPTS = [
  { q: 'Which Moroccan coastal town is nicknamed the "Wind City of Africa" with white-and-blue ramparts?', choices: ['Essaouira', 'Ifrane', 'Ouarzazate', 'Meknes'], answer: 'Essaouira' },
  { q: 'Which snow-dusted Middle Atlas town is famous for cedar forests and alpine roofs?', choices: ['Taroudant', 'Ifrane', 'Dakhla', 'Safi'], answer: 'Ifrane' },
  { q: 'Which historic strait city lets you sip mint tea at Café Hafa gazing across toward Spain?', choices: ['Agadir', 'Tangier', 'Errachidia', 'Tiznit'], answer: 'Tangier' },
  { q: 'Which golden Erg Chebbi gateway sits in southeastern Drâa-Tafilalet?', choices: ['Merzouga', 'Asilah', 'Larache', 'El Jadida'], answer: 'Merzouga' },
];

export const MILLIONAIRE_QUESTIONS = [
  { q: 'Which duo power gives our private sanctuary its mathematical name I²?', choices: ['Idriss + Internet', 'Idriss × Imane', 'Infinity ÷ 2', 'Island Two'], answer: 'Idriss × Imane', prize: '1,000 Coins' },
  { q: 'Which traditional Moroccan layered pastry balances savory almonds and cinnamon?', choices: ['Bissara', 'Pastilla', 'Zaalouk', 'Chebakia'], answer: 'Pastilla', prize: '5,000 Coins' },
  { q: 'What ensures private period logs & secret gifts stay strictly invisible to a partner until explicitly permitted?', choices: ['Optimistic UI', 'Consent-gated API RBAC', 'CSS hidden class', 'Local clock'], answer: 'Consent-gated API RBAC', prize: '25,000 Coins' },
];

export const FAMILY_FEUD_BOARDS = [
  {
    prompt: 'Name something Idriss or Imane never leave the house without:',
    answers: [
      { label: 'Phone / Charger', pts: 38 },
      { label: 'Keys & Wallet', pts: 27 },
      { label: 'Sunglasses', pts: 18 },
      { label: 'Lip balm / Gum / Tissue', pts: 11 },
      { label: 'Water bottle', pts: 6 },
    ],
  },
  {
    prompt: 'Name a classic comfort treat during a rainy Moroccan evening:',
    answers: [
      { label: 'Hot Mint Tea (Atay)', pts: 42 },
      { label: 'Warm Msemen & Honey', pts: 24 },
      { label: 'Harira Soup', pts: 18 },
      { label: 'Cozy Blanket + Movie', pts: 16 },
    ],
  },
];

export const MYSTERY_CASES = [
  {
    title: 'Case of the Vanishing Msemen',
    clueSummary: 'Three warm msemen sat by the teapot at 18:05. At 18:10 only honey crumbs remained. Suspicious footprints lead toward the balcony sofa where tea was still steaming.',
    question: 'Who was the calm tea accomplice?',
    choices: ['The hungry balcony snacker', 'The delivery driver outside', 'The neighbor’s cat downstairs'],
    answer: 'The hungry balcony snacker',
  },
];

export const BINGO_PROMPTS = [
  'Send a surprise voice note', 'Brew mint tea together', 'Cook a new recipe side by side',
  'Watch a sunset or share sky photo', 'Write an appreciation jar note', 'Zero-phone 60m dinner',
  'Play 3 rounds of Connect Four', 'Visit a new café or park', 'Share a childhood story',
  'Complete 1 chapter together', 'Send a doodle on partner widget', 'Log a dream in Bucket List',
  'FREE HEART SPACE ❤️', 'Plan a Moroccan road trip', 'Share a comforting song',
  'Try a new Moroccan dish', 'Leave a sticky-note widget', 'Write an Open-When letter',
  'Silent 25m co-study session', 'Exchange 3 gratitude sentences', 'Collect a Morocco city badge',
  'Take a cozy selfie memory', 'Play Two Truths & a Lie', 'Check in gently on mood',
  'Update shared calendar together',
];

export const NEVER_HAVE_I_EVER_PG = [
  'Never have I ever eaten the last pastry and pretended nobody noticed.',
  'Never have I ever smiled at my phone in public because of a text from you.',
  'Never have I ever rehearsed a story in my head before calling you.',
  'Never have I ever typed three paragraphs and erased it down to "okay 😊".',
  'Never have I ever blamed slow Wi-Fi when I simply fell asleep early.',
  'Never have I ever secretly re-read our old messages when missing you.',
  'Never have I ever argued calmly with GPS directions thinking I knew a shortcut.',
  'Never have I ever bought a snack "for both of us" and finished half on the walk home.',
];

export const SWIPE_DECKS: Record<'movies' | 'food' | 'date_ideas' | 'travel' | 'gifts', Array<{ id: string; title: string; subtitle: string; emoji: string }>> = {
  movies: [
    { id: 'mv_1', title: 'Spirited Away / Studio Ghibli Night', subtitle: 'Cozy animated wonder + warm tea', emoji: '🐉' },
    { id: 'mv_2', title: 'Grand Budapest / Wes Anderson', subtitle: 'Whimsical pastel comedy mystery', emoji: '🏨' },
    { id: 'mv_3', title: 'Casablanca Classic Black & White', subtitle: 'Timeless cinema evening', emoji: '🎞️' },
    { id: 'mv_4', title: 'Cozy Nature Documentary + Blankets', subtitle: 'Ocean & Atlas mountains calm', emoji: '🌊' },
    { id: 'mv_5', title: 'Mystery Whodunit Detective Film', subtitle: 'Pause & guess the culprit together', emoji: '🕵️' },
  ],
  food: [
    { id: 'fd_1', title: 'Homemade Msemen + Honey + Atay', subtitle: 'Warm flaky brunch at home', emoji: '🫖' },
    { id: 'fd_2', title: 'Crispy Wood-Fired Pizza Night', subtitle: 'Split half-and-half toppings', emoji: '🍕' },
    { id: 'fd_3', title: 'Seafood Grill by the Atlantic', subtitle: 'Sunset coastal dinner', emoji: '🐟' },
    { id: 'fd_4', title: 'Moroccan Pastilla & Harira Feast', subtitle: 'Traditional spice warmth', emoji: '🥧' },
    { id: 'fd_5', title: 'Gelato & Late Walk', subtitle: 'Simple sweet dessert outing', emoji: '🍨' },
  ],
  date_ideas: [
    { id: 'dt_1', title: 'Sunset Corniche Stroll & Tea Thermos', subtitle: 'Phones tucked away for 90 mins', emoji: '🌅' },
    { id: 'dt_2', title: 'Bookstore Swap + Cozy Café Corner', subtitle: 'Pick a surprise book for each other', emoji: '📚' },
    { id: 'dt_3', title: 'Canvas Portrait Painting Reveal', subtitle: 'Laugh at the 3-2-1 unveil', emoji: '🎨' },
    { id: 'dt_4', title: 'Saturday Medina Spice & Pastry Hunt', subtitle: 'Explore our own city as tourists', emoji: '🏮' },
    { id: 'dt_5', title: 'Balcony Stargazing + 36 Questions', subtitle: 'Deep conversation under night sky', emoji: '🌙' },
  ],
  travel: [
    { id: 'tr_1', title: 'Chefchaouen Blue Pearl Weekend', subtitle: 'Quiet mornings in the Rif mountains', emoji: '💙' },
    { id: 'tr_2', title: 'Essaouira Wind & Ramparts Trip', subtitle: 'Ocean breeze + argan countryside', emoji: '⛵' },
    { id: 'tr_3', title: 'Merzouga Desert Starlight Camp', subtitle: 'Camel dusk & campfire stories', emoji: '🐪' },
    { id: 'tr_4', title: 'Ifrane Winter Fireplace Cabin', subtitle: 'Snowy cedar hikes & cocoa', emoji: '❄️' },
    { id: 'tr_5', title: 'Mediterranean Coast Road Trip', subtitle: 'Playlist on, windows down', emoji: '🚗' },
  ],
  gifts: [
    { id: 'gf_1', title: 'Handwritten Open-When Envelope Box', subtitle: 'Personal letters for every season', emoji: '💌' },
    { id: 'gf_2', title: 'Signature Warm Scent / Perfume', subtitle: 'Chosen thoughtfully together', emoji: '🧴' },
    { id: 'gf_3', title: 'Framed Polaroid Memory Strip', subtitle: 'Instant keepsake for desk/room', emoji: '📸' },
    { id: 'gf_4', title: 'Artisan Ceramic Mug & Specialty Tea', subtitle: 'For cozy daily mornings', emoji: '☕' },
    { id: 'gf_5', title: 'Surprise Day Itinerary Card', subtitle: 'All logistics secretly planned', emoji: '🎟️' },
  ],
};

export const MONOPOLY_SPACES = [
  'START: First Hello ❤️', 'Casablanca Corniche', 'Atay Tax (Treat Partner)', 'Oudayas Garden',
  'Train to Rabat', 'Jemaa el-Fnaa', 'Chance Card ✨', 'Chefchaouen Blue Gate',
  'Cozy Bookstore', 'Balcony Sunset Spot', 'FREE PARKING (Hug)', 'Essaouira Sqala',
  'Ifrane Cedar Park', 'Desert Campfire', 'Our Dream Kitchen', 'Home Sanctuary 🏡',
];
