import type { DimensionKey, LocalizedOption, QuestionFormat, QuestionOptionsConfig, QuestionSeed } from '../types/quiz.ts';

export const WHOS_MORE_LIKELY_OPTIONS: LocalizedOption[] = [
  { value: 'Idriss', en: 'Idriss', fr: 'Idriss', darija: 'Idriss' },
  { value: 'Imane', en: 'Imane', fr: 'Imane', darija: 'Imane' },
  { value: 'Both', en: 'Both of us', fr: 'Nous deux', darija: 'Bjouj bina' },
  { value: 'Neither', en: 'Neither of us', fr: 'Aucun de nous', darija: 'Hta wahed' },
];

export const TRUE_FALSE_OPTIONS: LocalizedOption[] = [
  { value: 'True', en: 'True', fr: 'Vrai', darija: 'Sah' },
  { value: 'False', en: 'False', fr: 'Faux', darija: 'Ghalat' },
];

export function q(
  chapterNumber: number,
  orderIndex: number,
  format: QuestionFormat,
  dimension: DimensionKey,
  promptEn: string,
  promptFr: string,
  promptDarija: string,
  optionsJson: QuestionOptionsConfig | null = null,
  isRequired = true
): QuestionSeed {
  return {
    chapterNumber,
    orderIndex,
    format,
    dimension,
    promptEn,
    promptFr,
    promptDarija,
    optionsJson,
    isRequired,
    allowSkip: true,
  };
}

export function opt(value: string, en: string, fr: string, darija: string, emoji?: string): LocalizedOption {
  return { value, en, fr, darija, emoji };
}

export const CHAPTERS_1_TO_5: QuestionSeed[] = [
  // ==================== CHAPTER 1: WHO'S MORE LIKELY TO? (26 questions) ====================
  q(1, 1, 'whos_more_likely', 'emotional', 'Who is more jealous (even if they try to hide it)?', 'Qui est le plus jaloux (même en essayant de le cacher) ?', 'Chkon li kayghir ktar wakha kaykhbi?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 2, 'whos_more_likely', 'communication', 'Who apologizes first after a small disagreement?', 'Qui s’excuse en premier après un petit désaccord ?', 'Chkon li kaytaleb smaha lwel mn ba3d chi khilaf?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 3, 'whos_more_likely', 'humor', 'Who is more dramatic over tiny everyday inconveniences?', 'Qui est le plus dramatique pour les petits tracas ?', 'Chkon li kaykabar l-mawdo3 3la hajat bsita?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 4, 'whos_more_likely', 'personality', 'Who gets annoyed or angry faster?', 'Qui s’énerve ou se fâche le plus vite ?', 'Chkon li kayt3assab dghya?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 5, 'whos_more_likely', 'lifestyle', 'Who sleeps more hours whenever they have the chance?', 'Qui dort le plus dès que l’occasion se présente ?', 'Chkon li kayn3as ktar?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 6, 'whos_more_likely', 'personality', 'Who overthinks late at night?', 'Qui réfléchit beaucoup trop tard le soir ?', 'Chkon li kayfkkar bzzaf b lil?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 7, 'whos_more_likely', 'humor', 'Who would survive longer on a deserted island?', 'Qui survivrait le plus longtemps sur une île déserte ?', 'Chkon li ghadi y3ich ktar f jazira khawya?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 8, 'whos_more_likely', 'personality', 'Who is more stubborn once they make up their mind?', 'Qui est le plus têtu une fois sa décision prise ?', 'Chkon li raso qaseh ktar?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 9, 'whos_more_likely', 'financial', 'Who spends money faster on treats and small pleasures?', 'Qui dépense le plus vite pour des petits plaisirs ?', 'Chkon li kayssref l-flous dghya?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 10, 'whos_more_likely', 'emotional', 'Who is more naturally romantic?', 'Qui est le plus romantique naturellement ?', 'Chkon li romansi ktar b tbi3to?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 11, 'whos_more_likely', 'lifestyle', 'Who takes longer to get ready before going out?', 'Qui met le plus de temps à se préparer avant de sortir ?', 'Chkon li kayt3atal f t-twjad qbel ma tkhrjo?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 12, 'whos_more_likely', 'communication', 'Who sends the longer voice notes or text paragraphs?', 'Qui envoie les plus longs vocaux ou pavés par message ?', 'Chkon li kaysifet l-vocaux wla l-misajat twal?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 13, 'whos_more_likely', 'humor', 'Who laughs at the worst possible moment when trying to stay serious?', 'Qui rit au pire moment en essayant de rester sérieux ?', 'Chkon li kaydhak f l-waqt li khasso ykon fih jiddi?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 14, 'whos_more_likely', 'lifestyle', 'Who always forgets where they put their phone or keys?', 'Qui oublie toujours où il a posé son téléphone ou ses clés ?', 'Chkon li kaynsa fin hat tilifon wla swart?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 15, 'whos_more_likely', 'emotional', 'Who remembers tiny dates, outfits, and little details?', 'Qui retient le mieux les petites dates et les détails ?', 'Chkon li kay3qal 3la t-twarikh w t-tafasil s-sghira?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 16, 'whos_more_likely', 'values', 'Who checks in first to make sure the other got home safely?', 'Qui vérifie toujours en premier que l’autre est bien rentré ?', 'Chkon li kaysswel lwel wach l-akhor wssel l-dar b aman?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 17, 'whos_more_likely', 'humor', 'Who becomes hangry if dinner is delayed by 30 minutes?', 'Qui devient grincheux si le dîner a 30 minutes de retard ?', 'Chkon li kayt3assab ila t3atal l-3cha?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 18, 'whos_more_likely', 'future', 'Who starts planning a trip months in advance?', 'Qui commence à planifier un voyage des mois à l’avance ?', 'Chkon li kaybda ykhattat l-safar chhora qbel?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 19, 'whos_more_likely', 'emotional', 'Who tears up faster during a touching movie scene?', 'Qui a les larmes aux yeux le plus vite devant un film émouvant ?', 'Chkon li kaybki dghya f chi film mo2atir?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 20, 'whos_more_likely', 'lifestyle', 'Who steals the blanket in the middle of a cold night?', 'Qui vole la couverture en pleine nuit ?', 'Chkon li kaykhod l-ghota kamlha b lil?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 21, 'whos_more_likely', 'communication', 'Who uses emojis and stickers in almost every reply?', 'Qui met des emojis et stickers dans presque chaque réponse ?', 'Chkon li kaysta3mel l-emojis bzzaf?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 22, 'whos_more_likely', 'humor', 'Who secretly thinks they are the better driver or navigator?', 'Qui pense secrètement mieux conduire ou mieux se repérer ?', 'Chkon li kaydhen rasso kay3raf l-triq hsen?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 23, 'whos_more_likely', 'personality', 'Who stays calmest during an unexpected travel delay?', 'Qui garde le plus son calme face à un imprévu en voyage ?', 'Chkon li kaybqa hada2 f l-mawaqif l-mofaji2a?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(1, 24, 'emoji_reaction', 'emotional', 'Pick the emoji that best captures our dynamic right now:', 'Choisis l’emoji qui résume le mieux notre duo :', 'Khtar l-emoji li kay3abbar 3la l-3alaqa dyalna:', {
    choices: [
      opt('spark_love', 'Playful & affectionate', 'Complice et tendre', 'Da7k w hob', '🥰'),
      opt('fire_team', 'Unstoppable team', 'Équipe imparable', 'Fariq qwi', '✨'),
      opt('cozy_tea', 'Calm, warm & cozy', 'Doux, calme et chaleureux', 'Raha w dfa', '🫶'),
      opt('comedy_duo', 'Chaotic comedy duo', 'Duo comique adorable', 'Tazlayt w da7k', '😂'),
    ],
  }),
  q(1, 25, 'rating_scale', 'emotional', 'From 1 to 10, how competitive are the two of us together?', 'De 1 à 10, à quel point sommes-nous compétitifs ensemble ?', 'Mn 1 htal 10, ch7al hna mtnafssin m3a ba3diyatna?', {
    minLabel: { en: 'Super chill', fr: 'Très détendus', darija: 'Hadyin bzzaf' },
    maxLabel: { en: 'Playfully competitive!', fr: 'Très joueurs !', darija: 'Kanbghiw nrebho!' },
  }),
  q(1, 26, 'open_ended', 'humor', 'What is one adorable habit of your partner that always makes you smile?', 'Quelle est une petite habitude adorable de ton partenaire qui te fait toujours sourire ?', 'Chno hiya wahd l-3ada zwina f charik dyalk li dima katdahkek?', null, false),

  // ==================== CHAPTER 2: HOW WELL DO YOU KNOW ME? (26 questions) ====================
  q(2, 1, 'predict_partner', 'lifestyle', 'What is my ultimate comfort meal after a long day?', 'Quel est mon plat réconfort ultime après une longue journée ?', 'Chno hiya l-makla li katfarrahni mn ba3d nhar twil?', {
    hasPrediction: true,
    choices: [
      opt('tagine', 'Home-cooked Moroccan comfort food', 'Un bon plat marocain maison', 'Makla maghribiya dyal dar'),
      opt('pasta', 'Creamy pasta or pizza night', 'Pâtes crémeuses ou pizza', 'Pasta wla pizza'),
      opt('sushi', 'Sushi or Asian fusion', 'Sushi ou cuisine asiatique', 'Sushi wla makla asyawia'),
      opt('grill', 'Grilled platter & fresh salads', 'Grillades et salades fraîches', 'Chwa w chlada'),
    ],
  }),
  q(2, 2, 'predict_partner', 'personality', 'Which color family do I gravitate toward most for clothes or aesthetic?', 'Quelle palette de couleurs m’attire le plus ?', 'Chno hiya l-alwan li kanbghi ktar?', {
    hasPrediction: true,
    choices: [
      opt('neutrals', 'Cream, beige & warm earth tones', 'Crème, beige et tons terre', 'Beige w alwan trabiya'),
      opt('burgundy_rose', 'Burgundy, rose & deep reds', 'Bordeaux, rose et rouge profond', 'Granat, rose w hmar'),
      opt('lavender_blue', 'Lavender, soft blue & slate', 'Lavande, bleu doux et ardoise', 'Mouv w zraq hada2'),
      opt('black_charcoal', 'Classic black & monochrome', 'Noir classique et monochrome', 'Khel klasik'),
    ],
  }),
  q(2, 3, 'predict_partner', 'lifestyle', 'What is my favorite warm or refreshing drink order?', 'Quelle est ma boisson préférée ?', 'Chno howa l-machrob l-mofaddal 3andi?', {
    hasPrediction: true,
    choices: [
      opt('mint_tea', 'Traditional Moroccan mint tea', 'Thé à la menthe marocain', 'Atay b na3na3'),
      opt('iced_latte', 'Iced latte or specialty coffee', 'Latte glacé ou café spécial', 'Qahwa barda wla latte'),
      opt('fresh_juice', 'Fresh orange or avocado smoothie', 'Jus frais ou smoothie avocat', '3assir tabi3i'),
      opt('hot_choc', 'Hot chocolate or herbal infusion', 'Chocolat chaud ou infusion', 'Chocolat skhon wla lwiza'),
    ],
  }),
  q(2, 4, 'predict_partner', 'personality', 'What did I dream of becoming when I was a kid?', 'Quel métier rêvais-je de faire étant enfant ?', 'Chno kont kanhlam nkoun mli kont sghir?', {
    hasPrediction: true,
    choices: [
      opt('doctor_scientist', 'Doctor, engineer or scientist', 'Médecin, ingénieur ou scientifique', 'Tbib wla mohandiss'),
      opt('artist_creative', 'Artist, designer or storyteller', 'Artiste, designer ou écrivain', 'Fannan wla mosammim'),
      opt('pilot_explorer', 'Pilot, traveler or adventurer', 'Pilote, voyageur ou explorateur', 'Pilot wla mosafir'),
      opt('leader_builder', 'Entrepreneur or teacher', 'Entrepreneur ou professeur', 'Ostad wla mol machrou3'),
    ],
  }),
  q(2, 5, 'predict_partner', 'emotional', 'What small fear or pet peeve secretly bothers me most?', 'Quelle petite peur ou gêne me dérange le plus ?', 'Chno hiya l-haja li katkhal3ni wla katqallaqni?', {
    hasPrediction: true,
    choices: [
      opt('bugs_heights', 'Insects, spiders or high places', 'Insectes, araignées ou vide', 'L-hacharat wla l-3olow'),
      opt('being_late', 'Running late or missed deadlines', 'Être en retard ou manquer de temps', 'T-ta2khir'),
      opt('crowds_noise', 'Loud chaotic crowds', 'Foules bruyantes et chaos', 'S-sda3 w z-zham'),
      opt('silence_distance', 'Feeling misunderstood or distant', 'Me sentir incompris ou loin', 'L-bo3d w 3adam l-fahm'),
    ],
  }),
  q(2, 6, 'predict_partner', 'lifestyle', 'How do I recharge best on a free weekend?', 'Comment je recharge le mieux mes batteries le week-end ?', 'Kifach kanrtah f l-weekend?', {
    hasPrediction: true,
    choices: [
      opt('cozy_home', 'Staying cozy at home with movies & snacks', 'Rester au chaud avec films et snacks', 'Glsa f dar m3a film'),
      opt('nature_walk', 'A scenic walk by the sea or nature', 'Balade au bord de la mer ou nature', 'Khrija l-bhar wla t-tabi3a'),
      opt('cafe_explore', 'Trying a new café or cozy restaurant', 'Découvrir un nouveau café ou resto', 'Qahwa jdida wla mat3am'),
      opt('friends_family', 'Gathering with close family & loved ones', 'Moment chaleureux en famille', 'Jma3a m3a l-3a2ila'),
    ],
  }),
  q(2, 7, 'predict_partner', 'humor', 'What is my guilty-pleasure snack when watching a show?', 'Quel est mon snack coupable devant une série ?', 'Chno kanakol mli kanfaraj f chi mosalsal?', {
    hasPrediction: true,
    choices: [
      opt('chocolate_sweet', 'Chocolate, cookies or pastries', 'Chocolat, biscuits ou pâtisseries', 'Chocolat wla halwa'),
      opt('salty_chips', 'Crunchy chips, popcorn or nuts', 'Chips, pop-corn ou noix salées', 'Chips wla l-klia'),
      opt('fruit_yogurt', 'Fresh fruit or something light', 'Fruits frais ou en-cas léger', 'Fawakih'),
      opt('savory_toast', 'Cheese toast or midnight sandwich', 'Tartine salée ou sandwich nocturne', 'Sandwich khfif'),
    ],
  }),
  q(2, 8, 'predict_partner', 'communication', 'When I am stressed, what helps me the most from you?', 'Quand je suis stressé, qu’est-ce qui m’aide le plus venant de toi ?', 'Mli kankoun mtwatar, chno li kayrayahni ktar?', {
    hasPrediction: true,
    choices: [
      opt('listen_quietly', 'Just listening without trying to fix it immediately', 'M’écouter sans vouloir tout résoudre tout de suite', 'Tssma3 liya bla ma tcharah bzzaf'),
      opt('reassure_hug', 'Warm reassurance and a comforting presence', 'Me rassurer avec douceur et tendresse', 'T-tam2ina w l-hanan'),
      opt('distract_laugh', 'Making me laugh and distracting my mind', 'Me faire rire pour changer d’air', 'Tdahakni w tnassini'),
      opt('practical_help', 'Helping me organize the next small step', 'M’aider à organiser la prochaine étape', 'T3awenni nratteb l-omor'),
    ],
  }),
  q(2, 9, 'predict_partner', 'lifestyle', 'What season of the year makes me happiest?', 'Quelle saison de l’année me rend le plus heureux ?', 'Chno howa l-fassl li kanbghi ktar?', {
    hasPrediction: true,
    choices: [
      opt('spring', 'Spring — blooming & mild sunshine', 'Le printemps — doux et fleuri', 'R-rbi3'),
      opt('summer', 'Summer — golden evenings & ocean breeze', 'L’été — soirées d’or et mer', 'S-sayf'),
      opt('autumn', 'Autumn — cozy sweaters & crisp air', 'L’automne — pulls doux et brise', 'L-khrif'),
      opt('winter', 'Winter — rain sounds & warm drinks', 'L’hiver — pluie et boissons chaudes', 'Ch-chta'),
    ],
  }),
  q(2, 10, 'predict_partner', 'personality', 'Which kind of music or vibe is always in my headphones?', 'Quel style de musique tourne toujours dans mes écouteurs ?', 'Chno l-mousiqa li dima kan3ma3 liha?', {
    hasPrediction: true,
    choices: [
      opt('rnb_soul', 'Smooth R&B, soul & mellow melodies', 'R&B doux, soul et mélodies calmes', 'R&B w aghani had2a'),
      opt('arabic_oriental', 'Arabic classics, Tarab or Moroccan vibes', 'Classiques arabes et vibes marocaines', 'Aghani maghribiya w charqiya'),
      opt('pop_indie', 'Upbeat pop, indie & road-trip anthems', 'Pop entraînante et sons de road-trip', 'Pop w aghani dyal safar'),
      opt('lofi_chill', 'Lo-fi beats, acoustic or cinematic OSTs', 'Lo-fi, acoustique ou bandes originales', 'Mousiqa had2a w lofi'),
    ],
  }),
  q(2, 11, 'predict_partner', 'lifestyle', 'What is my ideal waking-up time on a day off?', 'Quelle est mon heure idéale de réveil un jour de congé ?', 'F achmn sa3a kanbghi nfiq f nhar l-3otla?', {
    hasPrediction: true,
    choices: [
      opt('early_7_8', 'Early bird: 7:00 – 8:30 AM', 'Lève-tôt : 7h00 – 8h30', 'Bakri: 7:00 – 8:30'),
      opt('mid_9_10', 'Balanced: 9:00 – 10:30 AM', 'Équilibré : 9h00 – 10h30', 'Mtwassat: 9:00 – 10:30'),
      opt('late_11_plus', 'Sleep-in champion: 11:00 AM+', 'Grasse matinée : 11h00+', 'M3atal: 11:00+'),
      opt('depends', 'Whenever my body naturally wakes up', 'Quand je me réveille naturellement', '3la hasab n-n3as'),
    ],
  }),
  q(2, 12, 'predict_partner', 'values', 'What quality in people do I admire fastest?', 'Quelle qualité chez les gens m’attire immédiatement ?', 'Chno hiya s-sifa li kat3jabni dghya f n-nas?', {
    hasPrediction: true,
    choices: [
      opt('sincerity', 'Sincerity & zero fake energy', 'La sincérité et l’authenticité', 'S-sidq w l-basata'),
      opt('kindness', 'Quiet kindness toward strangers', 'La gentillesse discrète', 'T-tayiba w l-ihtiram'),
      opt('humor_wit', 'Quick wit and warm humor', 'L’esprit vif et l’humour', 'Khiffat d-dam'),
      opt('ambition', 'Calm determination and drive', 'La détermination calme', 'T-tomoh w l-3azima'),
    ],
  }),
  q(2, 13, 'predict_partner', 'lifestyle', 'If I had a free hour with zero chores, what would I do first?', 'Avec une heure libre sans obligations, je fais quoi en premier ?', 'Ila bqat liya sa3a khawya, chno ghadi ndir?', {
    hasPrediction: true,
    choices: [
      opt('nap_rest', 'Take a peaceful power nap', 'Faire une sieste paisible', 'Nakhod chi r-raha wla n3issa'),
      opt('watch_read', 'Watch a video essay, show or read', 'Regarder une vidéo/série ou lire', 'Ntfaraj wla naqra'),
      opt('create_hobby', 'Work on a personal hobby or project', 'Avancer sur un hobby perso', 'Nkhdem 3la chi hiwaya'),
      opt('call_chat', 'Call or chat with you!', 'T’appeler ou discuter avec toi !', 'Nhdar m3ak nta/nti'),
    ],
  }),
  q(2, 14, 'predict_partner', 'humor', 'What is my most predictable phone habit?', 'Quelle est mon habitude la plus prévisible avec mon téléphone ?', 'Chno hiya l-3ada dyali m3a tilifon?', {
    hasPrediction: true,
    choices: [
      opt('low_battery', 'Living on 5% battery constantly', 'Vivre constamment à 5% de batterie', 'Dima l-batri 5%'),
      opt('million_tabs', 'Having 80 open browser tabs', 'Avoir 80 onglets ouverts', 'Fatah 100 safha'),
      opt('silent_mode', 'Always on silent / Do Not Disturb', 'Toujours en silencieux', 'Dima mode silencieux'),
      opt('screenshots', 'Screenshotting cute things to show later', 'Faire plein de captures pour te les montrer', 'Kansawer hajat bach nwarihom lik'),
    ],
  }),
  q(2, 15, 'predict_partner', 'emotional', 'Which small gift from you would melt my heart instantly?', 'Quel petit cadeau de ta part me ferait fondre instantanément ?', 'Chno hiya l-hadiya s-sghira li katfarrahni?', {
    hasPrediction: true,
    choices: [
      opt('handwritten_note', 'A handwritten love note', 'Une lettre écrite à la main', 'Briya mktouba b l-yed'),
      opt('favorite_treat', 'Bringing my favorite dessert/drink unannounced', 'Apporter mon dessert ou café préféré par surprise', 'Tjib liya chi haja kanbghiha bla ma ntsenna'),
      opt('flowers', 'Fresh flowers or a single rose', 'Des fleurs fraîches ou une rose', 'Warda wla bouquet'),
      opt('memory_photo', 'A framed photo or little keepsake of us', 'Une photo encadrée ou un souvenir de nous', 'Taswira dyalna m3a ba3diyatna'),
    ],
  }),
  q(2, 16, 'predict_partner', 'lifestyle', 'What kind of movies or series do I pick on movie night?', 'Quel genre de films ou séries je choisis le soir ?', 'Achmn naw3 dyal l-aflam kanbghi?', {
    hasPrediction: true,
    choices: [
      opt('romcom_feelgood', 'Heartwarming comedy or feel-good drama', 'Comédie tendre ou film réconfortant', 'Komidiya wla film dafi'),
      opt('mystery_thriller', 'Clever mystery or plot-twist thriller', 'Mystère intelligent ou thriller', 'Ghomoud w t-tachwiq'),
      opt('scifi_fantasy', 'Sci-fi, adventure or rich fantasy worlds', 'Science-fiction ou aventure', 'Khayal 3ilmi w moghamara'),
      opt('documentary', 'True stories, travel or culinary shows', 'Histoires vraies, voyage ou cuisine', 'Watha2iqi w qissas haqiqiya'),
    ],
  }),
  q(2, 17, 'true_false', 'emotional', 'True or False: I usually notice right away when my partner’s mood changes, even over text.', 'Vrai ou Faux : Je remarque tout de suite quand l’humeur de mon partenaire change, même par message.', 'Sah wla Ghalat: Kanlahed dghya mli l-mizaj dyal charik dyali kaytbadal hta f l-misajat.', { choices: TRUE_FALSE_OPTIONS }),
  q(2, 18, 'true_false', 'lifestyle', 'True or False: I secretly know my partner’s exact coffee, tea, or dessert order by heart.', 'Vrai ou Faux : Je connais par cœur la commande préférée de café, thé ou dessert de mon partenaire.', 'Sah wla Ghalat: Hafez chno kaytlab charik dyali f l-qahwa b t-tafsil.', { choices: TRUE_FALSE_OPTIONS }),
  q(2, 19, 'multiple_choice', 'personality', 'When you walk into a room full of new people, how do you usually feel?', 'Quand tu entres dans une pièce pleine de nouvelles personnes, comment te sens-tu ?', 'Mli katdkhol l-chi blasa fiha nas jdad, kifach kathass?', {
    choices: [
      opt('excited', 'Energized and curious to meet everyone', 'Énergisé et curieux de rencontrer du monde', 'Nachit w baghi t3araf'),
      opt('warm_selective', 'Friendly, then stick close to 1–2 people', 'Souriant, puis proche d’une ou deux personnes', 'Mzyan walakin katfaddal chi wahdin qrab'),
      opt('observant', 'Quietly observant until I warm up', 'Observateur au début le temps de m’adapter', 'Sakt f lwel hta katwalef'),
      opt('anchor_partner', 'Looking right at my partner as my safe anchor', 'Je cherche vite le regard de mon partenaire', 'Kanqallab 3la charik dyali ykon m3aya'),
    ],
  }),
  q(2, 20, 'multiple_choice', 'lifestyle', 'What is your dream Sunday breakfast together?', 'Quel est ton petit-déjeuner idéal du dimanche à deux ?', 'Chno howa l-ftor l-mithali dyal nhar l-had m3a ba3diyatna?', {
    choices: [
      opt('moroccan_brunch', 'Msemen, amlou, olive oil & fresh mint tea', 'Msemen, amlou, huile d’olive et thé à la menthe', 'Msemen, amlou, zit l-3oud w atay'),
      opt('bakery_croissants', 'Warm croissants, espresso & fresh orange juice', 'Croissants chauds, café et jus d’orange frais', 'Croissant skhon w qahwa'),
      opt('pancakes_eggs', 'Fluffy pancakes, fruit & scrambled eggs', 'Pancakes moelleux, fruits et œufs brouillés', 'Pancakes w fawakih'),
      opt('late_brunch', 'Sleeping in and turning it into a savory brunch', 'Grasse matinée et grand brunch salé', 'Nfiqo m3atlin w ndiro brunch'),
    ],
  }),
  q(2, 21, 'fill_blank', 'emotional', 'Complete this sentence honestly:', 'Complète cette phrase sincèrement :', 'Kammel had l-jomla b saraha:', {
    blankPrefix: { en: 'I feel closest to you whenever we', fr: 'Je me sens le plus proche de toi quand nous', darija: 'Kanhass b qorbak ktar mli kan' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(2, 22, 'fill_blank', 'humor', 'Complete this fun detail:', 'Complète ce petit détail amusant :', 'Kammel had t-tafsil l-modhik:', {
    blankPrefix: { en: 'One thing that never fails to make me laugh is', fr: 'Une chose qui me fait rire à coup sûr est', darija: 'Haja li dima katdahakni hiya' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(2, 23, 'rating_scale', 'emotional', 'From 1 to 10, how confident are you that you got most of your partner’s predictions right?', 'De 1 à 10, à quel point es-tu sûr de tes prédictions ?', 'Mn 1 htal 10, ch7al mtiqan annak hzertihom s-sah?', {
    minLabel: { en: 'Pure guessing!', fr: 'Au feeling !', darija: 'Ghir kanhzer!' },
    maxLabel: { en: 'Certified mind reader', fr: 'Télépathe certifié', darija: 'Qari l-afkar!' },
  }),
  q(2, 24, 'multi_select', 'lifestyle', 'Pick all the small details you know your partner loves:', 'Sélectionne tous les petits plaisirs que ton partenaire adore :', 'Khtar kol l-hajat li kaybghihom charik dyalk:', {
    choices: [
      opt('late_talks', 'Late-night deep talks', 'Discussions tardives', 'L-hdra b lil'),
      opt('spontaneous_coffee', 'Spontaneous coffee runs', 'Cafés improvisés', 'Qahwa 3la ghafla'),
      opt('sunsets', 'Watching golden sunsets', 'Regarder le coucher du soleil', 'Chouf l-maghrib'),
      opt('sweet_notes', 'Unexpected sweet messages', 'Petits messages doux inattendus', 'Misajat zwinin 3la ghafla'),
      opt('cooking_together', 'Cooking or baking together', 'Cuisiner ensemble', 'T-tyab m3a ba3diyatna'),
      opt('quiet_cuddles', 'Quiet comfortable silence', 'Silence complice et apaisant', 'S-sakout l-morih'),
    ],
  }),
  q(2, 25, 'anonymous_guess', 'humor', 'Write one harmless weird little habit you have — see if your partner recognizes it later!', 'Écris une petite manie rigolote que tu as — voyons si ton partenaire la reconnaît !', 'Kteb chi 3ada ghariba w dhka 3andek bach nchofo wach ghadi y3arfha!', null),
  q(2, 26, 'open_ended', 'emotional', 'What is one thing about your partner that surprised you in the best way after getting to know them?', 'Quelle chose chez ton partenaire t’a le plus agréablement surpris ?', 'Chno hiya l-haja li fajatak f charik dyalk b tariqa zwina?', null, false),

  // ==================== CHAPTER 3: THIS OR THAT (26 questions) ====================
  q(3, 1, 'this_or_that', 'lifestyle', 'Beach breeze or mountain peaks?', 'Plage ou montagnes ?', 'L-bhar wla j-jbal?', {
    choices: [opt('beach', 'Beach & ocean waves', 'Plage et vagues', 'L-bhar', '🏖️'), opt('mountains', 'Mountains & crisp air', 'Montagnes et air pur', 'J-jbal', '🏔️')],
  }),
  q(3, 2, 'this_or_that', 'communication', 'Long phone calls or rapid-fire text messages?', 'Appels ou messages ?', 'Appels twal wla misajat?', {
    choices: [opt('calls', 'Voice / video calls', 'Appels voix ou vidéo', 'L-mukalamat', '📞'), opt('messages', 'Texting & voice notes', 'Messages et vocaux', 'L-misajat', '💬')],
  }),
  q(3, 3, 'this_or_that', 'lifestyle', 'Luxury boutique hotel or cozy stargazing camping?', 'Hôtel de luxe ou camping sous les étoiles ?', 'Hotel fakhim wla camping?', {
    choices: [opt('hotel', 'Luxury boutique hotel', 'Hôtel de luxe', 'Hotel fakhim', '🏨'), opt('camping', 'Stargazing camping', 'Camping sous les étoiles', 'Camping', '⛺')],
  }),
  q(3, 4, 'this_or_that', 'financial', 'Carefully saving for tomorrow or enjoying experiences today?', 'Épargner ou profiter maintenant ?', 'T-tawfir wla t-tamato3 daba?', {
    choices: [opt('saving', 'Smart saving first', 'Épargner d’abord', 'T-tawfir', '🏦'), opt('spending', 'Enjoying the moment', 'Profiter du présent', 'L-istimta3 daba', '✨')],
  }),
  q(3, 5, 'this_or_that', 'lifestyle', 'Fresh early mornings or peaceful late nights?', 'Matin ou nuit ?', 'S-sbah bakri wla l-lil?', {
    choices: [opt('morning', 'Golden mornings', 'Matins lumineux', 'S-sbah', '🌅'), opt('night', 'Midnight owl hours', 'Soirées tardives', 'L-lil', '🌙')],
  }),
  q(3, 6, 'this_or_that', 'lifestyle', 'Cats or dogs?', 'Chats ou chiens ?', 'L-qtout wla l-klab?', {
    choices: [opt('cats', 'Cats', 'Chats', 'L-qtout', '🐱'), opt('dogs', 'Dogs', 'Chiens', 'L-klab', '🐶')],
  }),
  q(3, 7, 'this_or_that', 'future', 'Vibrant city life or tranquil countryside?', 'Vie en ville ou campagne tranquille ?', 'L-mdina wla l-badiya?', {
    choices: [opt('city', 'Vibrant city life', 'Vie citadine animée', 'L-mdina', '🌆'), opt('countryside', 'Peaceful countryside', 'Campagne paisible', 'T-tabi3a', '🌿')],
  }),
  q(3, 8, 'this_or_that', 'emotional', 'Candlelit romantic dinner or spontaneous road-trip adventure?', 'Dîner romantique ou aventure spontanée ?', '3cha romansi wla moghamara 3la ghafla?', {
    choices: [opt('dinner', 'Candlelit dinner', 'Dîner aux chandelles', '3cha romansi', '🕯️'), opt('adventure', 'Spontaneous adventure', 'Aventure spontanée', 'Moghamara', '🚗')],
  }),
  q(3, 9, 'this_or_that', 'lifestyle', 'Sweet breakfast or savory breakfast?', 'Petit-déjeuner sucré ou salé ?', 'Ftor hlo wla malah?', {
    choices: [opt('sweet', 'Sweet pastries & fruit', 'Sucré', 'Hlo', '🥐'), opt('savory', 'Savory eggs & cheese', 'Salé', 'Malah', '🍳')],
  }),
  q(3, 10, 'this_or_that', 'lifestyle', 'Cozy movie marathon at home or going to the cinema?', 'Cinéma maison ou salle de cinéma ?', 'Film f dar wla cinema?', {
    choices: [opt('home', 'Cozy blanket at home', 'Cocooning à la maison', 'F dar', '🛋️'), opt('cinema', 'Big screen & popcorn', 'Grand écran au cinéma', 'Cinema', '🍿')],
  }),
  q(3, 11, 'this_or_that', 'personality', 'Plan every hour or improvise the day?', 'Tout planifier ou improviser ?', 'Takhtit wla l-irtijal?', {
    choices: [opt('plan', 'Clear itinerary', 'Planifier l’itinéraire', 'Takhtit', '📋'), opt('improvise', 'Go with the flow', 'Improviser au feeling', 'L-irtijal', '🍃')],
  }),
  q(3, 12, 'this_or_that', 'emotional', 'Surprise bouquet or surprise handwritten letter?', 'Bouquet surprise ou lettre manuscrite ?', 'Ward wla briya mktouba?', {
    choices: [opt('bouquet', 'Fresh bouquet', 'Bouquet de fleurs', 'Ward', '💐'), opt('letter', 'Handwritten letter', 'Lettre manuscrite', 'Briya mktouba', '💌')],
  }),
  q(3, 13, 'this_or_that', 'lifestyle', 'Tea ceremony or espresso bar?', 'Cérémonie du thé ou café espresso ?', 'Atay wla qahwa?', {
    choices: [opt('tea', 'Warm tea ritual', 'Rituel du thé', 'Atay', '🍵'), opt('coffee', 'Artisan coffee', 'Café barista', 'Qahwa', '☕')],
  }),
  q(3, 14, 'this_or_that', 'lifestyle', 'Summer sunsets or winter rain?', 'Couchers de soleil d’été ou pluie d’hiver ?', 'Maghrib s-sayf wla chta d l-berd?', {
    choices: [opt('sunset', 'Warm summer sunsets', 'Couchers de soleil d’été', 'Chams s-sayf', '🌇'), opt('rain', 'Cozy winter rain', 'Pluie douce d’hiver', 'Chta d l-berd', '🌧️')],
  }),
  q(3, 15, 'this_or_that', 'communication', 'Talk things out immediately or take 15 minutes to cool down first?', 'En parler tout de suite ou respirer 15 min avant ?', 'Nhdro dik sa3a wla nhedno chwiya lwel?', {
    choices: [opt('immediate', 'Talk right away', 'En parler tout de suite', 'Daba dik sa3a', '🗣️'), opt('cooldown', 'Cool down 15 minutes first', 'Prendre 15 min de recul', 'Nhedno chwiya lwel', '🧘')],
  }),
  q(3, 16, 'this_or_that', 'lifestyle', 'Cook a new recipe together or order from your favorite spot?', 'Cuisiner à deux ou commander votre plat favori ?', 'Ntybo m3a ba3diyatna wla nkomandiw?', {
    choices: [opt('cook', 'Cook together', 'Cuisiner ensemble', 'Ntybo m3a ba3diyatna', '👩‍🍳'), opt('order', 'Order favorite takeout', 'Commander notre favori', 'Nkomandiw', '🥡')],
  }),
  q(3, 17, 'this_or_that', 'personality', 'Small intimate circle or big lively gatherings?', 'Petit comité intime ou grandes soirées animées ?', 'Glsa sghira wla jma3a kbira?', {
    choices: [opt('intimate', 'Small intimate circle', 'Petit comité', 'Jma3a sghira', '🕯️'), opt('lively', 'Big lively gatherings', 'Grandes réunions', 'Jma3a kbira', '🎉')],
  }),
  q(3, 18, 'this_or_that', 'lifestyle', 'Window seat or aisle seat on a flight?', 'Hublot ou couloir en avion ?', 'Hda s-sarjem wla l-mamar f t-tiyara?', {
    choices: [opt('window', 'Window seat views', 'Côté hublot', 'Hda s-sarjem', '🪟'), opt('aisle', 'Aisle seat freedom', 'Côté couloir', 'Hda l-mamar', '🚶')],
  }),
  q(3, 19, 'this_or_that', 'humor', 'Sweet dessert first or savory main dish first?', 'Dessert ou plat salé ?', 'L-hlo wla l-malah?', {
    choices: [opt('dessert', 'Dessert lover', 'Team sucré', 'L-hlo', '🍰'), opt('savory_main', 'Savory lover', 'Team salé', 'L-malah', '🍲')],
  }),
  q(3, 20, 'this_or_that', 'emotional', 'Take lots of photos to remember or keep phones in pockets?', 'Prendre plein de photos ou ranger les téléphones ?', 'Nsawro bzzaf wla nkhabiw tilifonat?', {
    choices: [opt('photos', 'Capture lots of photos', 'Capturer plein de photos', 'Nsawro dikrayat', '📸'), opt('unplugged', 'Stay unplugged in the moment', 'Vivre sans téléphone', 'N3icho l-lahda bla tilifon', '🌿')],
  }),
  q(3, 21, 'this_or_that', 'lifestyle', 'Board game night or long evening drive with music?', 'Soirée jeux de société ou balade en voiture avec musique ?', 'L3ab f dar wla dora b tomobil m3a mousiqa?', {
    choices: [opt('games', 'Board / card games', 'Jeux de société', 'L3ab f dar', '🎲'), opt('drive', 'Night drive & playlist', 'Balade nocturne en musique', 'Dora b tomobil', '🚘')],
  }),
  q(3, 22, 'this_or_that', 'future', 'Traditional wedding celebration or intimate sunset ceremony?', 'Grand mariage traditionnel ou célébration intime ?', '3ers kbir taqlidi wla hafla sghira?', {
    choices: [opt('traditional', 'Festive traditional celebration', 'Grande fête traditionnelle', '3ers taqlidi', '🎊'), opt('intimate_ceremony', 'Intimate sunset gathering', 'Cérémonie intime', 'Hafla sghira', '🌅')],
  }),
  q(3, 23, 'this_or_that', 'lifestyle', 'Reading a physical book or listening to a podcast/audiobook?', 'Livre papier ou podcast / audio ?', 'Ktab wla podcast?', {
    choices: [opt('book', 'Paper book', 'Livre papier', 'Ktab', '📖'), opt('podcast', 'Podcast or audio', 'Podcast / audio', 'Podcast', '🎧')],
  }),
  q(3, 24, 'this_or_that', 'financial', 'One unforgettable luxury trip a year or four cozy weekend getaways?', 'Un grand voyage ou quatre week-ends d’évasion ?', 'Safar wahed kbir wla 4 khrijat sghar?', {
    choices: [opt('one_big', 'One epic dream trip', 'Un grand voyage de rêve', 'Safar kbir', '🌍'), opt('four_mini', 'Four cozy getaways', 'Quatre escapades', '4 khrijat sghar', '🧳')],
  }),
  q(3, 25, 'ranking', 'lifestyle', 'Rank these four ideal weekend afternoons from favorite (1st) to 4th:', 'Classe ces 4 après-midis de week-end du préféré au 4e :', 'Ratteb had l-khrijat mn l-mofaddala 1 htal 4:', {
    choices: [
      opt('sunset_beach', 'Sunset picnic by the sea', 'Pique-nique au coucher du soleil', 'Piknik hda l-bhar'),
      opt('cafe_bookstore', 'Coffee shop & bookstore stroll', 'Café et librairie', 'Qahwa w maktaba'),
      opt('home_cooking', 'Cooking & movie marathon', 'Cuisine et marathon cinéma', 'Tyab w aflam f dar'),
      opt('museum_art', 'Exploring art galleries & gardens', 'Musées et jardins', 'Matahif w hada2iq'),
    ],
  }),
  q(3, 26, 'open_ended', 'lifestyle', 'If you could invent one "This or That" rule for all our future weekends, what would it be?', 'Si tu pouvais inventer une règle « Ceci ou Cela » pour nos week-ends, ce serait quoi ?', 'Chno wahd l-qa3ida zwina li bghitina ntabqoha kol weekend?', null, false),

  // ==================== CHAPTER 4: OUR PERSONALITIES (26 questions) ====================
  q(4, 1, 'rating_scale', 'personality', 'How introverted (1) vs. extroverted (10) do you feel on most days?', 'De 1 (introverti) à 10 (extraverti), où te situes-tu ?', 'Mn 1 (hada2) l 10 (ijtima3i), fin katcheuf rassek?', {
    minLabel: { en: 'Deep introvert', fr: 'Très introverti', darija: 'Hada2 w bohdani' },
    maxLabel: { en: 'Pure extrovert', fr: 'Très extraverti', darija: 'Ijtima3i bzzaf' },
  }),
  q(4, 2, 'rating_scale', 'personality', 'How patient are you when things move slowly or plans change?', 'Quel est ton niveau de patience face aux retards ou imprévus ?', 'Mn 1 l 10, ch7al s-sber dyalk?', {
    minLabel: { en: 'Impatient quickly', fr: 'Vite impatient', darija: 'Dghya kanqallaq' },
    maxLabel: { en: 'Zen master', fr: 'Patience infinie', darija: 'Sabor bzzaf' },
  }),
  q(4, 3, 'rating_scale', 'emotional', 'How easily do you share what is truly bothering you?', 'À quel point partages-tu facilement ce qui te tracasse ?', 'Ch7al sahla 3lik tgol chno mdayqek?', {
    minLabel: { en: 'Keep it inside', fr: 'Je garde pour moi', darija: 'Kankhbi f qalbi' },
    maxLabel: { en: 'Open book', fr: 'Livre ouvert', darija: 'Kanfadfad dghya' },
  }),
  q(4, 4, 'multiple_choice', 'personality', 'How do you make major life decisions?', 'Comment prends-tu les grandes décisions de ta vie ?', 'Kifach katakhod l-qararat l-kbira f hyatek?', {
    choices: [
      opt('logic_lists', 'Detailed pros/cons & careful research', 'Listes pour/contre et analyse', 'B l-3aql w t-tahlil'),
      opt('gut_intuition', 'Strong gut feeling & heart instinct', 'Intuition et ressenti du cœur', 'B l-ihsas w l-qalb'),
      opt('trusted_advice', 'Talking it through with people I trust', 'En discutant avec mes proches', 'Kanchawer nas l-qrab'),
      opt('hybrid', 'Research first, then trust my heart', 'Analyse d’abord, puis intuition', 'Kanfakar mzyan w ntaba3 qalbi'),
    ],
  }),
  q(4, 5, 'multiple_choice', 'personality', 'Which word best describes your style of humor?', 'Quel style d’humour te ressemble le plus ?', 'Achmn naw3 dyal da7k kay3abbar 3lik?', {
    choices: [
      opt('sarcastic_witty', 'Dry wit & playful teasing', 'Second degré et taquinerie', 'Tazlayt khfifa w da7k'),
      opt('goofy_memes', 'Silly reactions, memes & impressions', 'Mèmes, grimaces et blagues absurdes', 'Da7k w tamthil'),
      opt('storyteller', 'Funny real-life storytelling', 'Raconter des anecdotes drôles', 'Hkayt modhika'),
      opt('wholesome', 'Warm, gentle & punny humor', 'Humour doux et jeux de mots', 'Nokat zwinin w khfaf'),
    ],
  }),
  q(4, 6, 'true_false', 'personality', 'True or False: I prefer having a few deeply loyal friendships over a huge crowd of acquaintances.', 'Vrai ou Faux : Je préfère quelques amitiés profondes à une foule de connaissances.', 'Sah wla Ghalat: Kanfaddal s-sadaqa l-haqiqiya m3a qilla 3la bzzaf dyal l-ma3arif.', { choices: TRUE_FALSE_OPTIONS }),
  q(4, 7, 'true_false', 'emotional', 'True or False: I sometimes over-apologize even when something wasn’t my fault.', 'Vrai ou Faux : Il m’arrive de m’excuser même quand ce n’était pas ma faute.', 'Sah wla Ghalat: Chi marrat kantaleb smaha wakha machi ghalti.', { choices: TRUE_FALSE_OPTIONS }),
  q(4, 8, 'true_false', 'personality', 'True or False: Once I set an ambitious goal, I quietly obsess until I achieve it.', 'Vrai ou Faux : Quand je me fixe un objectif ambitieux, je ne lâche rien jusqu’à réussir.', 'Sah wla Ghalat: Mli kanhat chi hadaf qoddami, ma kanrtah hta nwsal lih.', { choices: TRUE_FALSE_OPTIONS }),
  q(4, 9, 'multi_select', 'personality', 'Which three traits feel most true to your personality?', 'Choisis les traits qui te définissent le mieux :', 'Khtar s-sifat li katmiez chakhsiytek:', {
    choices: [
      opt('loyal', 'Fiercely loyal', 'Fidèle et loyal', 'Wafi'),
      opt('curious', 'Endlessly curious', 'Curieux', 'Fodouli / mohibb l-ma3rifa'),
      opt('sensitive', 'Deeply empathetic', 'Empathique', 'Hassas w hanin'),
      opt('organized', 'Structured & reliable', 'Organisé et fiable', 'Mnaddam'),
      opt('spontaneous', 'Spontaneous & playful', 'Spontané', 'Tilqa2i'),
      opt('protective', 'Protective of loved ones', 'Protecteur', 'Kankhaf 3la hbabti'),
    ],
  }),
  q(4, 10, 'scenario', 'communication', 'You receive constructive feedback on something you worked hard on. Your first internal reaction is:', 'Tu reçois une critique constructive sur un projet qui te tenait à cœur. Ta première réaction intérieure :', 'Chi wahed 3tak molahada 3la chi haja khdemti 3liha mzyan. Chno awel ihsas?', {
    choices: [
      opt('reflect_improve', 'Analyze it calmly and see how to improve', 'Analyser calmement pour m’améliorer', 'Nakhodha b sdar rahb w nhessan'),
      opt('sting_then_process', 'Feel a quick sting, then appreciate the honesty later', 'Un petit pincement d’abord, puis gratitude', 'Kanqallaq chwiya f lwel mn ba3d kanfhem'),
      opt('ask_questions', 'Ask follow-up questions to fully understand', 'Poser des questions pour bien comprendre', 'Kanswel bach nfhem ktar'),
      opt('reassure_self', 'Remind myself one critique doesn’t erase my effort', 'Me rappeler que ça n’efface pas mes efforts', 'Kanfakar rassi b l-majhoud li dert'),
    ],
  }),
  q(4, 11, 'scenario', 'personality', 'Your weekend plans suddenly fall through at the last minute. How do you react?', 'Tes plans du week-end tombent à l’eau à la dernière minute. Ta réaction :', 'L-plan dyal l-weekend tlagha f akher lahda. Kifach katatsarraf?', {
    choices: [
      opt('relieved', 'Secretly relieved—hello cozy pajama day!', 'Secrètement soulagé — journée cocooning !', 'Kanfrah b wahd n-nhar dyal raha f dar'),
      opt('pivot_plan', 'Immediately brainstorm a fun backup plan', 'Improviser vite un plan B génial', 'Kanlqa plan B f blasto'),
      opt('disappointed', 'Feel annoyed for 20 minutes, then move on', 'Déçu 20 minutes, puis je passe à autre chose', 'Kanqallaq chwiya w mn ba3d 3adi'),
      opt('turn_to_partner', 'Call my partner so we salvage the day together', 'Appeler mon partenaire pour sauver la journée', 'Kan3ayat lik bach ndiro chi haja zwin'),
    ],
  }),
  q(4, 12, 'rating_scale', 'personality', 'How independent (1) vs. team-oriented (10) are you with daily tasks?', 'De 1 (très indépendant) à 10 (tout en équipe), comment fonctionnes-tu ?', 'Mn 1 (kankhdem bohdi) l 10 (m3a ba3diyatna), kifach katbghi?', {
    minLabel: { en: 'Solo focus', fr: 'En solo', darija: 'Bohdi' },
    maxLabel: { en: 'Love doing everything together', fr: 'Tout ensemble', darija: 'Kolchi m3a ba3diyatna' },
  }),
  q(4, 13, 'rating_scale', 'emotional', 'How confident do you generally feel in new, unfamiliar environments?', 'À quel point te sens-tu à l’aise dans un nouvel environnement ?', 'Ch7al katchouf rassek tiq f rassek f blasa jdida?', {
    minLabel: { en: 'Cautious at first', fr: 'Prudent au début', darija: 'Hadir f lwel' },
    maxLabel: { en: 'Fearless adapter', fr: 'Très à l’aise', darija: 'Wathaq mn rassi' },
  }),
  q(4, 14, 'this_or_that', 'personality', 'Driven by a detailed to-do list or inspired by sudden bursts of motivation?', 'Guidé par une to-do list ou par l’inspiration du moment ?', 'To-do list wla l-hamas dyal l-lahda?', {
    choices: [opt('todolist', 'Checklist & structure', 'To-do list précise', 'List w nizam'), opt('bursts', 'Waves of inspiration', 'Vagues d’inspiration', 'L-hamas dyal l-lahda')],
  }),
  q(4, 15, 'this_or_that', 'emotional', 'Show care through calm reliability or expressive enthusiasm?', 'Montrer son affection par la fiabilité calme ou l’enthousiasme expressif ?', 'L-ihtimam b l-af3al l-had2a wla b l-hamas?', {
    choices: [opt('steady', 'Steady calm rock', 'Force tranquille', 'Sanda had2a'), opt('expressive', 'Warm expressive energy', 'Énergie expressive', 'Hamas w klam dafi')],
  }),
  q(4, 16, 'multiple_choice', 'personality', 'What drains your social battery the fastest?', 'Qu’est-ce qui vide ta batterie sociale le plus vite ?', 'Chno li kay3ayik dghya m3a n-nas?', {
    choices: [
      opt('small_talk', 'Surface-level small talk for hours', 'Les banalités superficielles', 'L-hdra l-khawya'),
      opt('drama_negativity', 'Complaining or unnecessary drama', 'La négativité et les drames', 'S-sda3 w l-machakil'),
      opt('crowded_noise', 'Loud, crowded spaces', 'Les endroits trop bruyants', 'Z-zham w s-sda3'),
      opt('nothing', 'Honestly, I love long social days', 'En vrai j’adore les longues sorties', 'Ma kan3yach dghya'),
    ],
  }),
  q(4, 17, 'ranking', 'personality', 'Rank these personality strengths in order of what you bring most to our couple:', 'Classe ces forces selon ce que tu apportes le plus au couple :', 'Ratteb had l-qowat 3la hasab chno katjib ktar l l-3alaqa:', {
    choices: [
      opt('calm_grounding', 'Calmness in stressful moments', 'Le calme dans la tempête', 'L-hodo2 f l-waqt s-s3ib'),
      opt('laughter_joy', 'Laughter and lightness', 'Le rire et la légèreté', 'Da7k w l-farah'),
      opt('thoughtfulness', 'Thoughtful planning & care', 'Les attentions et l’organisation', 'L-ihtimam w t-takhtit'),
      opt('encouragement', 'Unshakeable encouragement', 'Le soutien et la motivation', 'T-tachji3 d-da2im'),
    ],
  }),
  q(4, 18, 'emoji_reaction', 'personality', 'Which mood reflects your inner energy on a typical Tuesday afternoon?', 'Quelle humeur reflète ton énergie un mardi après-midi ordinaire ?', 'Kifach katkon taqtek f chi nhar 3adi?', {
    choices: [
      opt('focused', 'Laser-focused & productive', 'Concentré et efficace', 'Mrakkaz w khaddam', '🎯'),
      opt('daydreaming', 'Daydreaming about our next trip', 'En train de rêver à notre prochain voyage', 'Kanhalm b safar jdid', '☁️'),
      opt('chill', 'Easygoing & relaxed', 'Détendu et zen', 'Mrtah w hada2', '☕'),
      opt('spicy_tired', 'Counting down to evening rest', 'Pressé de me reposer le soir', 'Kantsenna l-3chiya bach nrtah', '🔋'),
    ],
  }),
  q(4, 19, 'fill_blank', 'personality', 'Complete this self-reflection:', 'Complète cette réflexion personnelle :', 'Kammel had l-jomla 3la rassek:', {
    blankPrefix: { en: 'People often think I am calm, but inside I am actually', fr: 'On pense souvent que je suis calme, mais à l’intérieur je suis', darija: 'N-nas kayhsab lihom ana hada2, walakin f dakhli ana' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(4, 20, 'whos_more_likely', 'personality', 'Who is better at reading a room and sensing unspoken feelings?', 'Qui sait le mieux lire l’ambiance et ressentir les non-dits ?', 'Chkon li kayfhem l-jaw w l-ahassis bla ma ytqalo?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(4, 21, 'whos_more_likely', 'personality', 'Who gets completely absorbed in a new hobby or rabbit hole for weeks?', 'Qui se passionne à fond pour un nouveau sujet pendant des semaines ?', 'Chkon li kaytkabba f chi mawdo3 jdid bzzaf?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(4, 22, 'rating_scale', 'communication', 'From 1 to 10, how easily do you forgive and let go of small annoyances?', 'De 1 à 10, à quel point pardonnes-tu facilement les petits accrocs ?', 'Mn 1 l 10, ch7al sahla 3lik tsamah w tnsa?', {
    minLabel: { en: 'Takes time', fr: 'Il me faut du temps', darija: 'Khasni waqt' },
    maxLabel: { en: 'Forgiven in minutes', fr: 'Pardonné en quelques minutes', darija: 'Kansamah f dqiqa' },
  }),
  q(4, 23, 'multiple_choice', 'emotional', 'When you feel proud of yourself, how do you celebrate?', 'Quand tu es fier de toi, comment célèbres-tu ?', 'Mli katkon fakhor b rassek, kifach katfrah?', {
    choices: [
      opt('share_partner', 'Tell my partner immediately', 'Le raconter tout de suite à ma moitié', 'Nfarrah charik dyali awel wahed'),
      opt('treat_myself', 'Treat myself to something nice', 'M’offrir un petit plaisir', 'Nkafa2 rassi b chi haja'),
      opt('quiet_smile', 'Smile quietly and move to the next goal', 'Sourire discrètement et viser la suite', 'Nbtasam w ndouz l l-hadaf j-jay'),
      opt('celebrate_dinner', 'Plan a celebratory meal together', 'Fêter ça autour d’un bon repas', 'Ndiro chi 3cha zwin m3a ba3diyatna'),
    ],
  }),
  q(4, 24, 'true_false', 'personality', 'True or False: I believe our differences make our relationship much more interesting than if we were identical.', 'Vrai ou Faux : Nos différences rendent notre couple plus riche que si nous étions identiques.', 'Sah wla Ghalat: L-ikhtilafat dyalna katkhali l-3alaqa zwina ktar.', { choices: TRUE_FALSE_OPTIONS }),
  q(4, 25, 'anonymous_guess', 'personality', 'Name one tiny superpower of yours that helps us as a couple:', 'Cite un petit super-pouvoir personnel qui aide notre couple :', 'Kteb wahd l-qowa khassa 3andek katfide l-3alaqa dyalna:', null),
  q(4, 26, 'open_ended', 'emotional', 'Which personality trait of your partner’s brings the most peace into your life?', 'Quel trait de personnalité de ton partenaire t’apporte le plus de paix ?', 'Chno hiya s-sifa f charik dyalk li katjib lik r-raha ktar?', null, false),

  // ==================== CHAPTER 5: CHILDHOOD AND MEMORIES (26 questions) ====================
  q(5, 1, 'multiple_choice', 'humor', 'Which childhood cartoon or show could you still quote today?', 'Quel dessin animé de ton enfance te rend encore nostalgique ?', 'Achmn rosom dyal s-soghr baqi 3aziza 3lik?', {
    choices: [
      opt('spacetoon', 'Spacetoon classics (Detective Conan, Captain Majid)', 'Classiques Spacetoon / anime cultes', 'Spacetoon (Conan, Captain Majid...)'),
      opt('disney_pixar', 'Disney & Pixar golden classics', 'Classiques Disney & Pixar', 'Aflam Disney w Pixar'),
      opt('tom_jerry', 'Tom & Jerry / Looney Tunes', 'Tom & Jerry / Looney Tunes', 'Tom & Jerry'),
      opt('nickelodeon', 'Cartoon Network & Nickelodeon adventures', 'Cartoon Network & Nickelodeon', 'Cartoon Network'),
    ],
  }),
  q(5, 2, 'multiple_choice', 'personality', 'What kind of student were you in school?', 'Quel genre d’élève étais-tu à l’école ?', 'Kifach konti f l-madrasa?', {
    choices: [
      opt('quiet_top', 'Quiet, organized & always prepared', 'Calme, organisé et sérieux', 'Hada2 w mujtahid'),
      opt('social_funny', 'Friendly class comedian who knew everyone', 'Sociable, drôle et ami avec tout le monde', 'Dahok w sahab kolchi'),
      opt('daydreamer', 'Creative daydreamer staring out the window', 'Rêveur créatif près de la fenêtre', 'Sarhan w mubdi3'),
      opt('last_minute', 'Last-minute finisher who somehow aced it', 'À la dernière minute mais toujours réussi', 'Kankhali kolchi htal akher lahda'),
    ],
  }),
  q(5, 3, 'multiple_choice', 'lifestyle', 'What was your favorite childhood game outdoors or indoors?', 'Quel était ton jeu préféré quand tu étais petit ?', 'Chno konti katl3ab mli konti sghir?', {
    choices: [
      opt('hide_seek', 'Hide and seek & street tag with cousins/friends', 'Cache-cache et jeux dans le quartier', 'Ghommayda w l3ab m3a wlad d-darb'),
      opt('video_games', 'Console games (PS1/PS2, Mario, FIFA)', 'Jeux vidéo rétro', 'PlayStation w l-jeux'),
      opt('drawing_crafts', 'Drawing, building, or inventing stories', 'Dessin, bricolage et histoires', 'R-rasm w l-khayal'),
      opt('football_bikes', 'Football matches & riding bikes till sunset', 'Foot et vélo jusqu’au coucher du soleil', 'Kora w bicklette'),
    ],
  }),
  q(5, 4, 'this_or_that', 'lifestyle', 'Childhood summer memory: grandparents’ house or seaside vacation?', 'Souvenir d’été d’enfance : maison des grands-parents ou vacances à la mer ?', 'S-sayf f s-soghr: dar jaddak wla l-bhar?', {
    choices: [opt('grandparents', 'Family & grandparents’ table', 'Maison familiale & grands-parents', 'Dar j-jadd w l-3a2ila'), opt('seaside', 'Seaside waves & ice cream', 'Vacances à la mer', 'L-bhar w l-glace')],
  }),
  q(5, 5, 'this_or_that', 'emotional', 'As a child, were you afraid of the dark or fearless?', 'Enfant, avais-tu peur du noir ou zéro peur ?', 'Mli konti sghir, konti katkhaf mn d-dlam?', {
    choices: [opt('nightlight', 'Needed a hallway light on', 'Besoin de la petite lumière', 'Khasni d-dow cha3al'), opt('fearless', 'Slept right through the dark', 'Zéro peur du noir', 'Ma kankhafch')],
  }),
  q(5, 6, 'true_false', 'lifestyle', 'True or False: I still remember a sweet family tradition from Eid or holidays that I want us to keep.', 'Vrai ou Faux : Je garde une tradition familiale d’enfance que j’aimerais qu’on perpétue ensemble.', 'Sah wla Ghalat: Kayna chi 3ada mn s-soghr dyal l-3id bghitna nkhaliwha f darkom.', { choices: TRUE_FALSE_OPTIONS }),
  q(5, 7, 'true_false', 'humor', 'True or False: There is an embarrassing childhood photo of me that my family still brings up.', 'Vrai ou Faux : Il existe une photo d’enfance hilarante que ma famille ressort encore.', 'Sah wla Ghalat: Kayna chi taswira dyal s-soghr modhika baqa l-3a2ila katdhak 3liha.', { choices: TRUE_FALSE_OPTIONS }),
  q(5, 8, 'true_false', 'emotional', 'True or False: A smell or a song can instantly transport me back to being 8 years old.', 'Vrai ou Faux : Une odeur ou une chanson peut me ramener instantanément à mes 8 ans.', 'Sah wla Ghalat: Chi riha wla oghniya katraja3ni f lahda l-soghri.', { choices: TRUE_FALSE_OPTIONS }),
  q(5, 9, 'multiple_choice', 'lifestyle', 'What was your favorite childhood treat from the corner shop?', 'Quelle était ta gourmandise préférée à l’épicerie du coin ?', 'Chno konti katachri mn l-hanout f s-soghr?', {
    choices: [
      opt('merendina_biscuit', 'Chocolate wafer / Merendina & juice', 'Gaufrette au chocolat et jus', 'Merendina w 3assir'),
      opt('ice_lolly', 'Frozen ice pops in summer', 'Glace à l’eau en été', 'Glace d s-sayf'),
      opt('savory_snacks', 'Crunchy corn puffs & sunflower seeds', 'Snacks salés et graines', 'Zari3a w chips'),
      opt('bakery_treat', 'Warm pastry straight from the bakery', 'Brioche chaude de la boulangerie', 'Krwassa skhona'),
    ],
  }),
  q(5, 10, 'rating_scale', 'emotional', 'How nostalgic are you about your childhood years (1 to 10)?', 'De 1 à 10, à quel point es-tu nostalgique de ton enfance ?', 'Mn 1 l 10, ch7al kathtaj l-ayyam s-soghr?', {
    minLabel: { en: 'Focused on today', fr: 'Tourné vers l’avenir', darija: 'Mcharak f l-hadir' },
    maxLabel: { en: 'Deeply nostalgic', fr: 'Très nostalgique', darija: 'Hnin l-dikrayat bzzaf' },
  }),
  q(5, 11, 'multi_select', 'values', 'Which family values from growing up do you treasure most today?', 'Quelles valeurs familiales de ton enfance chéris-tu le plus aujourd’hui ?', 'Chno homa l-qiyam d l-3a2ila li baqi mtchabat bihom?', {
    choices: [
      opt('hospitality', 'Warm Moroccan hospitality', 'L’hospitalité chaleureuse', 'L-karam w r-rahba'),
      opt('friday_couscous', 'Gathering around Friday family meals', 'Les repas du vendredi en famille', 'Ksaksou d l-jam3a'),
      opt('respect_elders', 'Respect and care for elders', 'Le respect des aînés', 'Ihtiram l-walidin'),
      opt('hard_work', 'Perseverance and humility', 'Le goût de l’effort et l’humilité', 'L-khdma w t-tawado3'),
      opt('laughter_table', 'Storytelling and laughter around tea', 'Les rires autour du thé', 'Da7k m3a atay'),
    ],
  }),
  q(5, 12, 'scenario', 'emotional', 'We find a box of your old childhood notebooks and photos. What do we do first?', 'On retrouve une boîte de tes vieux cahiers et photos d’enfance. Que fait-on en premier ?', 'Lqina wahd s-sandouq dyal tsawer w dfater s-soghr. Chno ghadi ndiro?', {
    choices: [
      opt('read_aloud', 'Make tea and laugh over every single photo together', 'Préparer du thé et rire sur chaque photo ensemble', 'Ndiro atay w ndahko 3la kol taswira'),
      opt('hide_cringe', 'Hide the awkward middle-school ones first!', 'Cacher d’abord les dossiers du collège !', 'Nkhabbi tsawer l-i3dadi lwel!'),
      opt('pick_favorite', 'Frame the cutest baby photo for our future home', 'Encadrer la plus mignonne pour notre maison', 'Nhatto ahsen taswira f l-cadre'),
      opt('tell_stories', 'Tell the backstory behind every single memory', 'Raconter l’histoire derrière chaque souvenir', 'Nahkiw qissat kol dikra'),
    ],
  }),
  q(5, 13, 'predict_partner', 'lifestyle', 'What school subject did I enjoy most as a kid/teen?', 'Quelle matière scolaire préférais-je ?', 'Achmn madda kont kanbghi f l-madrasa?', {
    hasPrediction: true,
    choices: [
      opt('math_science', 'Math, physics or sciences', 'Maths ou sciences', 'Riyadiyat w l-3olom'),
      opt('languages_lit', 'Languages, literature or history', 'Langues, littérature ou histoire', 'L-loghat w t-tarikh'),
      opt('arts_tech', 'Art, design or computer tech', 'Arts, design ou informatique', 'R-rasm w l-informatique'),
      opt('sports_recess', 'Sports & recess with friends!', 'Le sport et la récréation !', 'R-riyada w l-istiraha'),
    ],
  }),
  q(5, 14, 'predict_partner', 'humor', 'As a kid, what was my most dramatic excuse to skip a chore or homework?', 'Enfant, quelle était mon excuse préférée pour éviter une corvée ?', 'Mli kont sghir, chno kont kangol bach nahrab mn ch-chghol?', {
    hasPrediction: true,
    choices: [
      opt('sudden_headache', 'Sudden mysterious stomachache or sleepiness', 'Mal de ventre ou fatigue soudaine', 'Kaydrni rassi wla fiya n-n3as'),
      opt('forgot_homework', '“The teacher said we don’t have homework!”', '« La maîtresse a dit pas de devoirs ! »', 'Ma 3tawnach t-tamarin!'),
      opt('negotiate', 'Negotiating a trade for tomorrow instead', 'Négocier pour le faire demain', 'Kantsaham bach ndiro ghadda'),
      opt('actually_did_it', 'Honestly, I rarely skipped—I got it done', 'En vrai, je le faisais sans trop râler', 'Kont kandiro bla sda3'),
    ],
  }),
  q(5, 15, 'whos_more_likely', 'humor', 'Who got into more playful trouble as a kid?', 'Qui faisait le plus de petites bêtises enfant ?', 'Chkon li kan kaydir l-bsalat ktar f s-soghr?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(5, 16, 'whos_more_likely', 'emotional', 'Who kept more childhood keepsakes, tickets, and old letters?', 'Qui garde le plus de souvenirs, billets et vieilles lettres ?', 'Chkon li baqi mhtafed b dikrayat w wraq qdam?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(5, 17, 'fill_blank', 'emotional', 'Complete this memory:', 'Complète ce souvenir :', 'Kammel had d-dikra:', {
    blankPrefix: { en: 'My happiest childhood memory takes place in', fr: 'Mon plus doux souvenir d’enfance se passe à', darija: 'Ahsen dikra d soghri kanat f' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(5, 18, 'fill_blank', 'emotional', 'Complete this story about us:', 'Complète ce souvenir de nous :', 'Kammel had l-jomla 3lina:', {
    blankPrefix: { en: 'The moment I knew our connection was special was when', fr: 'Le moment où j’ai su que notre lien était unique, c’est quand', darija: 'L-lahda li 3raft fiha bi2annana mkhassasin l-ba3diyatna hiya mli' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(5, 19, 'emoji_reaction', 'emotional', 'What feeling hits you first when you think about our very first conversation?', 'Quel sentiment te vient en pensant à notre toute première conversation ?', 'Chno awel ihsas kayjik mli katfakkar awel hadra binatna?', {
    choices: [
      opt('butterflies', 'Warm butterflies', 'Des papillons chaleureux', 'Farachat f l-qalb', '🦋'),
      opt('big_smile', 'Instant big smile', 'Un immense sourire', 'Ibtisama kbira', '😊'),
      opt('destiny', 'Meant-to-be gratitude', 'Le sentiment du destin', 'L-maktoub', '✨'),
      opt('laughter', 'Pure laughter at how shy/funny we were', 'Un fou rire sur nos débuts', 'Da7k 3la l-bidaya', '🤭'),
    ],
  }),
  q(5, 20, 'ranking', 'emotional', 'Rank these milestones from our story by how vividly you remember them:', 'Classe ces étapes de notre histoire selon la netteté de ton souvenir :', 'Ratteb had l-mahattat mn qissatna 3la hasab kifach 3aqal 3lihom:', {
    choices: [
      opt('first_hello', 'Our very first conversation', 'Notre toute première discussion', 'Awel hadra binatna'),
      opt('first_laugh', 'Our first unstoppable laugh together', 'Notre premier grand fou rire', 'Awel da7ka kbira'),
      opt('first_outing', 'Our first special date / outing', 'Notre première vraie sortie', 'Awel khrija zwina'),
      opt('realization', 'Realizing you had fallen for each other', 'Réaliser que vous étiez tombés amoureux', 'L-ihsas b l-hob'),
    ],
  }),
  q(5, 21, 'multiple_choice', 'emotional', 'What detail from our early days together still makes you smile?', 'Quel détail de nos débuts te fait encore sourire aujourd’hui ?', 'Chno wahd t-tafsil mn l-bidaya dyalna baqi kayfarrahk?', {
    choices: [
      opt('nervousness', 'How cute and slightly nervous we both were', 'Notre petite timidité adorable', 'L-hachma l-zwina d l-bidaya'),
      opt('long_texts', 'Staying up way too late just talking', 'Rester éveillés tard juste pour parler', 'S-sahr htal s-sbah kanhdro'),
      opt('inside_jokes', 'How fast our inside jokes started', 'La vitesse de nos premiers fous rires', 'Da7k dyalna li bda dghya'),
      opt('effort', 'The thoughtful effort to impress each other', 'Les petites attentions pour se plaire', 'L-ihtimam d l-awel'),
    ],
  }),
  q(5, 22, 'true_false', 'emotional', 'True or False: Looking back, I wouldn’t change a single step of how we found each other.', 'Vrai ou Faux : Avec le recul, je ne changerais rien à la façon dont on s’est rencontrés.', 'Sah wla Ghalat: Ma nbaddal hta chi haja f kifach t3arrafna 3la ba3diyatna.', { choices: TRUE_FALSE_OPTIONS }),
  q(5, 23, 'open_ended', 'emotional', 'Describe your favorite memory of us together as if it were a short movie scene.', 'Décris ton souvenir préféré de nous deux comme une courte scène de film.', 'Wssaf ahsen dikra dyalna m3a ba3diyatna bhal chi machhad mn film.', null),
  q(5, 24, 'open_ended', 'emotional', 'What is a funny childhood story about yourself that you want your partner to never forget?', 'Quelle anecdote drôle de ton enfance veux-tu que ton partenaire n’oublie jamais ?', 'Chno hiya wahd l-qissa modhika mn soghrek li ma bghitich charik dyalk ynsaha?', null, false),
  q(5, 25, 'anonymous_guess', 'emotional', 'Write one secret thought you had during our first month together:', 'Écris une pensée secrète que tu as eue pendant notre premier mois ensemble :', 'Kteb wahd l-fikra sirriya kanat 3andek f awel chhar binatna:', null),
  q(5, 26, 'rating_scale', 'emotional', 'From 1 to 10, how magical does it feel to look back at how far we have come?', 'De 1 à 10, à quel point est-ce magique de voir tout le chemin parcouru ?', 'Mn 1 l 10, ch7al zwin tchouf l-masira dyalna?', {
    minLabel: { en: 'Just getting started', fr: 'C’est juste le début', darija: 'Yallah bdina' },
    maxLabel: { en: 'Pure magic', fr: 'Purement magique', darija: 'Sihr haqiqi!' },
  }),
];
