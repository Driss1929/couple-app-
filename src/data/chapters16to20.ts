import type { QuestionSeed } from '../types/quiz.ts';
import { opt, q, TRUE_FALSE_OPTIONS, WHOS_MORE_LIKELY_OPTIONS } from './chapters1to5.ts';

export const CHAPTERS_16_TO_20: QuestionSeed[] = [
  // ==================== CHAPTER 16: OUR VALUES (26 questions) ====================
  q(16, 1, 'ranking', 'values', 'Rank these four core personal values from 1st (non-negotiable pillar) to 4th:', 'Classe ces quatre valeurs essentielles de la 1re à la 4e :', 'Ratteb had l-qiyam l-asasiya mn 1 htal 4:', {
    choices: [
      opt('integrity', 'Honesty & integrity even when nobody watches', 'Honnêteté et intégrité en toute circonstance', 'S-sidq w l-amana'),
      opt('compassion', 'Kindness, empathy & generosity', 'Bienveillance, empathie et générosité', 'R-rahma w l-karam'),
      opt('loyalty', 'Loyalty & standing by loved ones', 'Loyauté et fidélité envers ses proches', 'L-wafa2'),
      opt('growth', 'Humility, responsibility & continuous growth', 'Humilité, responsabilité et progression', 'L-mas2oliya w t-tatawor'),
    ],
  }),
  q(16, 2, 'multiple_choice', 'values', 'What kind of respect matters most to you inside a couple?', 'Quelle forme de respect compte le plus pour toi dans un couple ?', 'Chno howa no3 l-ihtiram li muhimm ktar binatna?', {
    choices: [
      opt('respect_voice', 'Listening fully without mocking or dismissing feelings', 'Écouter sans jamais minimiser ni se moquer', 'S-sma3 bla istihza2 b l-macha3ir'),
      opt('respect_public', 'Building each other up in front of friends & family', 'Toujours se valoriser devant les autres', 'Nraf3o mn qimat ba3diyatna qoddam n-nas'),
      opt('respect_time', 'Honoring each other’s time, rest & commitments', 'Respecter le temps, le repos et les engagements de l’autre', 'Ihtiram l-waqt w l-wo3od'),
      opt('respect_boundaries', 'Respecting personal boundaries without guilt-tripping', 'Respecter les limites personnelles sans culpabiliser', 'Ihtiram l-hodod ch-chakhsiya'),
    ],
  }),
  q(16, 3, 'true_false', 'values', 'True or False: How someone treats waiters, drivers, and elders reveals everything about their character.', 'Vrai ou Faux : La façon dont on traite les serveurs, chauffeurs et aînés révèle tout du caractère.', 'Sah wla Ghalat: Kifach kayt3amal l-insan m3a l-khaddama w l-kbar kaybayyan ahlako.', { choices: TRUE_FALSE_OPTIONS }),
  q(16, 4, 'true_false', 'values', 'True or False: A sincere compliment behind someone’s back is one of the purest signs of good character.', 'Vrai ou Faux : Dire du bien de quelqu’un en son absence est une des plus belles preuves de noblesse.', 'Sah wla Ghalat: Li kaygol l-khir f n-nas f ghyabhom kaybayyan tayibat qalbo.', { choices: TRUE_FALSE_OPTIONS }),
  q(16, 5, 'true_false', 'values', 'True or False: Being reliable when you give your word matters more than grand dramatic speeches.', 'Vrai ou Faux : Tenir sa parole compte infiniment plus que les grands discours.', 'Sah wla Ghalat: L-wafa2 b l-kalma aham mn klam z-zwin bla fi3l.', { choices: TRUE_FALSE_OPTIONS }),
  q(16, 6, 'this_or_that', 'values', 'Quiet generosity nobody knows about or inspiring others openly by example?', 'Générosité discrète ou inspirer les autres ouvertement par l’exemple ?', 'Sadaqa f s-ser wla t-tachji3 3ala l-khir?', {
    choices: [opt('quiet_giving', 'Quiet anonymous kindness', 'Générosité discrète', 'L-khir f s-ser'), opt('inspire_openly', 'Lead kindly by example', 'Inspirer par l’exemple', 'Qodwa hasana')],
  }),
  q(16, 7, 'this_or_that', 'values', 'Speak an uncomfortable truth gently or keep temporary peace with a white lie?', 'Dire une vérité délicate avec douceur ou garder une paix temporaire ?', 'Tgol s-saraha b lutf wla tskot?', {
    choices: [opt('gentle_truth', 'Gentle honest truth', 'Vérité dite avec douceur', 'S-saraha b lutf'), opt('soft_peace', 'Protect feelings on tiny things', 'Préserver sur les petits détails', 'Hafd l-khater f s-sghir')],
  }),
  q(16, 8, 'rating_scale', 'values', 'From 1 to 10, how deeply do family ties & honoring parents shape your life choices?', 'De 1 à 10, quelle place occupent les liens familiaux et le respect des parents dans tes choix ?', 'Mn 1 l 10, ch7al kay2atro rida l-walidin w l-3a2ila f qararatek?', {
    minLabel: { en: 'Independent path', fr: 'Chemin indépendant', darija: 'Qararati mostaqilla' },
    maxLabel: { en: 'Deeply family-rooted', fr: 'Très ancré famille', darija: 'Rida l-walidin asas kolchi' },
  }),
  q(16, 9, 'rating_scale', 'values', 'How strongly do you value continuous self-improvement and staying humble while succeeding?', 'À quel point valorises-tu l’humilité tout en visant l’excellence ?', 'Ch7al muhimm t-tawado3 m3a t-tomoh?', {
    minLabel: { en: 'Relaxed pace', fr: 'Rythme tranquille', darija: 'B chwiya 3lina' },
    maxLabel: { en: 'Humble & hungry to grow', fr: 'Humble et ambitieux', darija: 'Tomoh kbir w tawado3' },
  }),
  q(16, 10, 'scenario', 'values', 'A cashier accidentally forgets to scan an item worth 150 MAD / $15 in our bag. What do we do?', 'Un caissier oublie par erreur de scanner un article dans notre sac. Que fait-on ?', 'Mol l-hanout nsa ma hssabch wahd l-haja f s-sak. Chno ndiro?', {
    choices: [
      opt('walk_back', 'Walk right back inside and pay for it cleanly', 'Retourner tout de suite le payer honnêtement', 'Narj3o nkhalssoha f l-hin'),
      opt('check_receipt', 'Double-check the receipt together first, then settle it', 'Vérifier le ticket ensemble puis régler', 'Nchofo l-warqa w nkhalsso'),
      opt('always_honest', 'Always return—baraka & peace of mind beat any discount!', 'Toujours rendre — la paix de conscience avant tout !', 'L-halal w rahat l-bal qbel kolchi'),
      opt('smile_thank', 'Bring it back with a warm smile to make the cashier’s day', 'Le rapporter avec le sourire pour rassurer le caissier', 'Nraja3ha b ibtisama'),
    ],
  }),
  q(16, 11, 'scenario', 'values', 'One of us gets invited to an amazing opportunity, while the other is going through a slow week. How do we hold space for both?', 'L’un vit une grande réussite pendant que l’autre traverse une semaine difficile. Comment réagir ?', 'Wahed fina jah njah zwin f waqt l-akhor mdayyaq. Kifach nt3amlo?', {
    choices: [
      opt('celebrate_and_hold', 'Celebrate the win joyfully AND comfort the hard week warmly', 'Célébrer la réussite ET consoler avec tendresse', 'Nfarho b njah w nwaqfo m3a ba3diyatna'),
      opt('partner_win_is_ours', 'Remember every win for Idriss or Imane is a win for the team', 'Se rappeler que la victoire de l’un est celle de l’équipe', 'Najah wahed fina howa najahna bjouj'),
      opt('gentle_timing', 'Share the news gently while checking in on each other’s heart', 'Partager avec tact et bienveillance', 'Ncharko l-farha b hodo2 w hanan'),
      opt('lift_up', 'Use the positive momentum to lift each other up', 'Utiliser cette belle énergie pour nous porter', 'L-farha d wahed tqawi l-akhor'),
    ],
  }),
  q(16, 12, 'multi_select', 'values', 'Which values do you hope people immediately feel when they visit our home?', 'Quelles valeurs aimerais-tu que les gens ressentent dès qu’ils entrent chez nous ?', 'Chno l-ihsas li bghiti n-nas yhasso bih mli ydkhlo l darkom?', {
    choices: [
      opt('warmth_welcome', 'Warm hospitality & generosity', 'Hospitalité et chaleur', 'L-karam w t-tarhib'),
      opt('peace_calm', 'Calmness & mutual tenderness', 'Paix et tendresse mutuelle', 'R-raha w l-mawadda'),
      opt('laughter_joy', 'Joy, humor & genuine laughter', 'Joie et rires sincères', 'Da7k w l-farah'),
      opt('respect_dignity', 'Respect & kindness for everyone', 'Respect et bienveillance', 'L-ihtiram'),
      opt('gratitude_faith', 'Gratitude, hope & light', 'Gratitude et lumière', 'Ch-chokr w n-nour'),
    ],
  }),
  q(16, 13, 'predict_partner', 'values', 'Which principle will my partner NEVER compromise on, no matter how tempting?', 'Sur quel principe ton partenaire ne transigera-t-il JAMAIS ?', 'Chno l-mabda2 li 3ammar charik dyalk ma ytnaazal 3lih?', {
    hasPrediction: true,
    choices: [
      opt('honesty_trust', 'Truthfulness & keeping trust sacred', 'La loyauté et la vérité', 'S-sidq w l-amana'),
      opt('family_honor', 'Protecting family & loved ones’ dignity', 'Protéger la dignité des siens', 'Ihtiram l-3a2ila'),
      opt('self_respect', 'Self-respect & treating others with fairness', 'Le respect de soi et l’équité', 'L-3adl w ihtiram n-nafs'),
      opt('gratitude_kindness', 'Staying humble and grateful in every season', 'Rester humble et reconnaissant', 'T-tawado3 w l-hamd'),
    ],
  }),
  q(16, 14, 'predict_partner', 'values', 'What annoys my partner fastest when observing how people treat each other?', 'Qu’est-ce qui agace le plus ton partenaire dans le comportement des gens ?', 'Chno li kayqallaq charik dyalk ktar f ta3amol n-nas?', {
    hasPrediction: true,
    choices: [
      opt('arrogance', 'Arrogance or looking down on others', 'L’arrogance et le mépris', 'L-kibr w t-takabbor'),
      opt('fake_gossip', 'Two-faced gossip and insincerity', 'L’hypocrisie et les ragots', 'N-nifaq w l-ghiba'),
      opt('broken_promises', 'Flaking and breaking promises casually', 'Ne pas tenir parole', 'Khilaf l-wa3d'),
      opt('ungratefulness', 'Ingratitude and entitlement', 'L’ingratitude', 'Nokran l-jamiel'),
    ],
  }),
  q(16, 15, 'whos_more_likely', 'values', 'Who defends an underdog or stands up for fairness right away?', 'Qui prend tout de suite la défense de quelqu’un face à une injustice ?', 'Chkon li kaywaqaf dghya m3a l-madlom?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(16, 16, 'whos_more_likely', 'values', 'Who quietly does thoughtful favors without ever mentioning them afterward?', 'Qui rend service discrètement sans jamais le rappeler ensuite ?', 'Chkon li kaydir l-khir b s-skout bla ma ytsanna chokr?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(16, 17, 'emoji_reaction', 'values', 'Which symbol best captures what you want our love to stand for?', 'Quel symbole résume le mieux les valeurs de notre amour ?', 'Achmn ramz kay3abbar 3la qiyam l-hob dyalna?', {
    choices: [
      opt('olive_branch', 'Peace, grace & steady roots', 'Paix et racines solides', 'S-salam w t-tabat', '🌿'),
      opt('compass_star', 'Shared direction & integrity', 'Cap commun et intégrité', 'Nafs t-triq', '🧭'),
      opt('lantern_light', 'Warmth, hospitality & light', 'Lumière et accueil', 'N-nour w d-dfa', '🏮'),
      opt('shield_heart', 'Loyalty & safe protection', 'Loyauté et protection', 'L-wafa2 w l-himaya', '🛡️'),
    ],
  }),
  q(16, 18, 'fill_blank', 'values', 'Complete this personal standard:', 'Complète ce principe personnel :', 'Kammel had l-mabda2:', {
    blankPrefix: { en: 'A relationship stays strong for decades when both people refuse to lose', fr: 'Un couple reste fort pendant des décennies quand chacun refuse de perdre', darija: 'L-3alaqa katbqa qwiya toul l-3omr mli kol wahed kayhafez 3la' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(16, 19, 'fill_blank', 'values', 'Complete this vow of kindness:', 'Complète ce vœu de bienveillance :', 'Kammel had l-khatwa:', {
    blankPrefix: { en: 'No matter how busy life gets, I always want us to make time for', fr: 'Peu importe le rythme de la vie, je veux qu’on garde toujours du temps pour', darija: 'Wakha tkon d-denya 3amra, dima bghitna nkhaliw l-waqt l' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(16, 20, 'multiple_choice', 'values', 'When giving back or doing charity together, what feels most meaningful to you?', 'Si on s’engageait dans une action solidaire ensemble, qu’est-ce qui te touche le plus ?', 'Ila bghina ndiro chi 3amal khayri bjouj, chno kayqiss qalbek ktar?', {
    choices: [
      opt('education_kids', 'Supporting students, books & children’s education', 'Soutenir l’éducation et les livres pour enfants', 'Ta3lim l-atfal w l-kotob'),
      opt('food_families', 'Helping local families with warm meals & essentials', 'Aider des familles avec des repas et essentiels', 'Qoffat r-ramadan w l-makla'),
      opt('animals_nature', 'Caring for stray animals & planting trees', 'Protéger les animaux et planter des arbres', 'R-rahma b l-hayawan w ch-chajar'),
      opt('quiet_direct', 'Quietly supporting people we personally cross paths with', 'Aider discrètement les personnes qu’on croise', 'Mo3awana mobachira f s-ser'),
    ],
  }),
  q(16, 21, 'true_false', 'values', 'True or False: Ambition and contentment can live together—striving hard while thanking God for today.', 'Vrai ou Faux : Ambition et gratitude vont ensemble — viser haut tout en savourant aujourd’hui.', 'Sah wla Ghalat: T-tomoh w l-qana3a kaymchiw bjouj — nkhaddmo l-ghadda w nhamdo Allah 3la l-youm.', { choices: TRUE_FALSE_OPTIONS }),
  q(16, 22, 'rating_scale', 'values', 'From 1 to 10, how closely aligned do you feel our moral compasses are?', 'De 1 à 10, à quel point sens-tu nos boussoles morales alignées ?', 'Mn 1 l 10, ch7al katcheuf qiyamna mtfahmin?', {
    minLabel: { en: 'Still exploring', fr: 'On explore encore', darija: 'Mazal kanchofo' },
    maxLabel: { en: 'Completely aligned', fr: 'Parfaitement alignés', darija: 'Mtafqin 100%' },
  }),
  q(16, 23, 'anonymous_guess', 'values', 'Write one virtue you deeply admire in your partner’s character:', 'Écris une vertu que tu admires profondément chez ton partenaire :', 'Kteb wahd l-khissla zwina kat3ajbak f akhlaq charik dyalk:', null),
  q(16, 24, 'open_ended', 'values', 'Who taught you the most about kindness and integrity in your life, and how?', 'Qui t’a le plus appris la bonté et l’intégrité dans ta vie, et comment ?', 'Chkon li 3allamek l-khir w s-sidq f hyatek?', null),
  q(16, 25, 'open_ended', 'values', 'What core promise should form the foundation of Idriss & Imane’s home?', 'Quelle promesse fondamentale devrait être la pierre angulaire de notre foyer ?', 'Chno l-wa3d l-asasi li khas ykon asas dar Idriss w Imane?', null),
  q(16, 26, 'open_ended', 'values', 'What is one value you want to pass down or model for the people around us?', 'Quelle valeur veux-tu incarner et transmettre autour de nous ?', 'Chno hiya l-qima li bghitina nmatlohha qoddam n-nas?', null, false),

  // ==================== CHAPTER 17: THINGS WE NEVER ASKED EACH OTHER (26 questions) ====================
  q(17, 1, 'multiple_choice', 'personality', 'If you could master one completely unexpected skill overnight (no effort!), what would it be?', 'Si tu pouvais maîtriser un talent inattendu en une nuit, lequel choisirais-tu ?', 'Ila qdarti t3allam wahd l-mahara f lila wahda, chno tkhtar?', {
    choices: [
      opt('piano_oud', 'Playing piano or oud effortlessly at dusk', 'Jouer du piano ou du oud à merveille', 'L-3azf 3la l-piano wla l-3oud'),
      opt('polyglot', 'Speaking 6 languages fluently', 'Parler couramment 6 langues', 'Tahdar 6 loghat b talaqa'),
      opt('pastry_chef', 'French & Moroccan pastry mastery', 'Maîtriser la haute pâtisserie', 'Halawiyat 3alamiya'),
      opt('photography', 'Capturing museum-worthy portrait & film photography', 'Photographie artistique d’exception', 'T-taswir l-ihtirafi'),
    ],
  }),
  q(17, 2, 'multiple_choice', 'emotional', 'When you walk alone listening to music on a crisp evening, what do you usually daydream about?', 'Quand tu marches seul(e) avec tes écouteurs le soir, à quoi rêvasses-tu souvent ?', 'Mli katmcha bohdak b les écouteurs, f ach katsrah?', {
    choices: [
      opt('future_scenes', 'Little movie scenes of our future life & travels', 'Des scènes de notre futur et nos voyages', 'Machahid mn mostaqbalna'),
      opt('big_goals', 'Personal breakthroughs & projects I want to launch', 'Mes futurs projets et défis', 'Machari3 w ahdaf'),
      opt('nostalgia', 'Warm nostalgic memories & old songs', 'Doux souvenirs et nostalgie', 'Dikrayat qdima'),
      opt('nothing_peace', 'Honestly just enjoying the breeze and clearing my mind', 'Profiter simplement du moment sans trop penser', 'Raha w safi bla tkhmam'),
    ],
  }),
  q(17, 3, 'this_or_that', 'personality', 'Have dinner with your 12-year-old self or your 75-year-old self?', 'Dîner avec ton toi de 12 ans ou ton toi de 75 ans ?', 'T3acha m3a rassek f 12 3am wla f 75 3am?', {
    choices: [opt('12_self', '12-year-old me (give them a hug)', 'Moi à 12 ans', 'Ana f 12 3am'), opt('75_self', '75-year-old me (hear their wisdom)', 'Moi à 75 ans', 'Ana f 75 3am')],
  }),
  q(17, 4, 'this_or_that', 'lifestyle', 'Spend a silent morning in an ancient library or a lively morning in a spice market?', 'Matinée silencieuse dans une vieille bibliothèque ou matinée animée dans un souk aux épices ?', 'Sbah hada2 f maktaba qdima wla f soq 3amer b rwayeh?', {
    choices: [opt('library', 'Ancient sunlit library', 'Bibliothèque ancienne', 'Maktaba qdima'), opt('spice_market', 'Colorful spice souk', 'Souk coloré aux épices', 'Soq l-3atriya')],
  }),
  q(17, 5, 'true_false', 'personality', 'True or False: I have an unpopular harmless opinion about food or movies that I defend passionately.', 'Vrai ou Faux : J’ai une opinion impopulaire (et inoffensive) sur un plat ou un film que je défends à fond.', 'Sah wla Ghalat: 3andi wahd r-ra2y gharib 3la chi makla wla film kandafa3 3lih dima.', { choices: TRUE_FALSE_OPTIONS }),
  q(17, 6, 'true_false', 'emotional', 'True or False: There is a specific compliment I received years ago from someone that I still smile about.', 'Vrai ou Faux : Je garde encore en tête un compliment reçu il y a des années qui me fait sourire.', 'Sah wla Ghalat: Baqi 3aqel 3la chi kalma zwina qalha liya chi wahed chhal hadi.', { choices: TRUE_FALSE_OPTIONS }),
  q(17, 7, 'true_false', 'humor', 'True or False: I secretly talk to myself or rehearse funny conversations when no one is around.', 'Vrai ou Faux : Je me parle parfois tout seul ou je répète des répliques drôles quand personne n’est là.', 'Sah wla Ghalat: Kanhdar m3a rassi chi marrat mli kankon bohdi!', { choices: TRUE_FALSE_OPTIONS }),
  q(17, 8, 'rating_scale', 'personality', 'From 1 to 10, how superstitious or sensitive are you to “coincidences and signs”?', 'De 1 à 10, à quel point crois-tu aux beaux clins d’œil du destin et coïncidences ?', 'Mn 1 l 10, ch7al kathamman b s-sodaf w l-maktoub?', {
    minLabel: { en: 'Purely logical', fr: '100% rationnel', darija: 'Mantiqi 100%' },
    maxLabel: { en: 'Romantic believer in signs', fr: 'Grand rêveur du destin', darija: 'Kan2aman b l-icharat!' },
  }),
  q(17, 9, 'rating_scale', 'emotional', 'How curious are you to discover a side of your partner you haven’t seen yet (1 to 10)?', 'De 1 à 10, à quel point as-tu envie de découvrir des facettes encore inédites de ton partenaire ?', 'Mn 1 l 10, ch7al baghi tktachaf hajat jdad f charik dyalk?', {
    minLabel: { en: 'Pretty sure I know you!', fr: 'Je te connais déjà bien !', darija: '3araf kolchi!' },
    maxLabel: { en: 'Endless curiosity!', fr: 'Curiosité infinie !', darija: 'Dima baghi nktachaf ktar!' },
  }),
  q(17, 10, 'multi_select', 'personality', 'Which quirky small topics could you talk about for 45 minutes straight without getting bored?', 'Sur quels sujets inattendus peux-tu parler 45 minutes sans t’ennuyer ?', 'Achmn mawadi3 tqdar tahdar 3lihom 45 dqiqa bla ma tmal?', {
    choices: [
      opt('space_ocean', 'Deep space, stars & unexplored oceans', 'Espace, étoiles et océans', 'L-fada2 w n-njom'),
      opt('history_myths', 'History mysteries & ancient civilizations', 'Histoire et civilisations anciennes', 'T-tarikh w l-hadarat'),
      opt('food_recipes', 'How to make the absolute best version of a dish', 'Comment réussir parfaitement un plat', 'Asrar t-tyab'),
      opt('psychology', 'Human psychology & why people think the way they do', 'Psychologie humaine', '3ilm n-nafs'),
      opt('design_tech', 'Architecture, cool gadgets & clever design', 'Architecture, design et tech', 'T-tasmim w t-tiknolojiya'),
    ],
  }),
  q(17, 11, 'scenario', 'emotional', 'You find a magical envelope with a letter from your partner written 10 years ago—before you even met. What do you hope it says?', 'Tu trouves une lettre écrite par ton partenaire il y a 10 ans, avant même de vous connaître. Qu’aimerais-tu y lire ?', 'Lqiti briya ktabha charik dyalk qbel 10 snin, qbel ma t3arfo. Chno tmanna tlqa fiha?', {
    choices: [
      opt('hopeful_dreamer', 'What kind of gentle love they hoped to find someday', 'Quel amour doux il/elle espérait rencontrer un jour', 'Chno l-hob li kan kayhalm bih'),
      opt('young_ambition', 'Their wildest teenage dreams & funny worries', 'Ses rêves fous de jeunesse et petits soucis', 'Ahlam s-soghr'),
      opt('advice_self', 'A sweet message cheering themselves on', 'Un mot d’encouragement pour son futur soi', 'Tachji3 l rasso'),
      opt('secret_playlist', 'Their favorite songs and snacks from that year', 'Ses chansons et goûts de cette époque', 'Aghani w dikrayat dak l-3am'),
    ],
  }),
  q(17, 12, 'predict_partner', 'personality', 'What is a random tiny detail in everyday life that secretly delights my partner?', 'Quel tout petit détail du quotidien ravit secrètement ton partenaire ?', 'Chno wahd t-tafsil s-sghir f l-hayat l-yawmiya kayfarrah charik dyalk?', {
    hasPrediction: true,
    choices: [
      opt('golden_hour', 'Golden-hour sunlight hitting a room or street', 'La lumière dorée de fin d’après-midi', 'Chams l-3chiya d-dahabiya'),
      opt('fresh_sheets', 'Crisp freshly washed sheets & tidy desk', 'Des draps tout propres et un espace rangé', 'Farch nqi w mrattaq'),
      opt('rain_scent', 'The smell of rain on warm pavement', 'L’odeur de la pluie sur le sol chaud', 'Riht chta'),
      opt('perfect_tea', 'That exact first sip of hot tea or coffee', 'La toute première gorgée d’un bon thé/café', 'Awel jghima d atay skhon'),
    ],
  }),
  q(17, 13, 'predict_partner', 'humor', 'If my partner could instantly erase one tiny chore from human existence forever, which one?', 'Si ton partenaire pouvait supprimer une seule corvée humaine pour toujours, laquelle ?', 'Ila qdar charik dyalk ymsah wahd ch-chghol mn l-hayat, chno ymsah?', {
    hasPrediction: true,
    choices: [
      opt('laundry_fold', 'Folding & putting away laundry', 'Plier et ranger le linge', 'Tatwiya d l-hwayej'),
      opt('dishes', 'Washing stubborn pots and pans', 'Faire la vaisselle', 'Ghsil l-ma3en'),
      opt('commuting', 'Sitting in traffic / commuting', 'Les trajets et embouteillages', 'Z-zham f t-triq'),
      opt('paperwork', 'Waiting in lines & administrative paperwork', 'Les papiers administratifs et files d’attente', 'L-wraq w l-idara'),
    ],
  }),
  q(17, 14, 'whos_more_likely', 'personality', 'Who notices subtle details in movies (continuity errors, soundtrack cues, hidden clues)?', 'Qui repère toujours les petits détails cachés dans les films ?', 'Chkon li kaylahed t-tafasil s-sghira f l-aflam?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(17, 15, 'whos_more_likely', 'emotional', 'Who has a song they never skip because it reminds them of a very specific day?', 'Qui a une chanson qu’il ne passe jamais car elle rappelle un jour précis ?', 'Chkon li 3ando chi oghniya katfakro f chi nhar khass?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(17, 16, 'ranking', 'personality', 'Rank these "small joys" in order of how much they brighten your mood:', 'Classe ces petits bonheurs selon leur pouvoir sur ton moral :', 'Ratteb had l-afrah s-sghira 3la hasab kifach katbadal mizajek:', {
    choices: [
      opt('sunshine_walk', 'A sunny afternoon walk with no rush', 'Une balade au soleil sans se presser', 'Tamchiya taht chams bla zarba'),
      opt('good_playlist', 'Discovering a song you replay 10 times', 'Découvrir une chanson coup de cœur', 'Oghniya jdida zwina'),
      opt('unexpected_laugh', 'Laughing until your stomach hurts', 'Rire jusqu’à en avoir mal au ventre', 'Da7k mn l-qalb'),
      opt('fresh_pastry', 'Warm fresh bread or pastry straight from the oven', 'Pain ou pâtisserie tout chaud du four', 'Khobz wla halwa skhona'),
    ],
  }),
  q(17, 17, 'emoji_reaction', 'personality', 'If your inner creative mind were a place, what would it look like?', 'Si ton monde intérieur était un lieu, à quoi ressemblerait-il ?', 'Ila kan 3alamak d-dakhili blasa, kifach ghadi yban?', {
    choices: [
      opt('observatory', 'Starlit observatory with maps & notebooks', 'Observatoire étoilé avec cartes et carnets', 'Mirsad d n-njom', '🔭'),
      opt('botanical_riad', 'Warm courtyard riad with fountain & orange trees', 'Riad chaleureux avec fontaine et orangers', 'Riyad dafi w chajar', '🍊'),
      opt('music_atelier', 'Sunlit studio full of music & warm sketches', 'Atelier lumineux plein de musique', 'Atelier d l-fann', '🎨'),
      opt('coastal_cliff', 'Breezy cliffside lighthouse overlooking blue waves', 'Phare côtier face aux vagues', 'Manara hda l-bhar', '🌊'),
    ],
  }),
  q(17, 18, 'fill_blank', 'personality', 'Complete something your partner might not know yet:', 'Partage quelque chose que ton partenaire ignore peut-être encore :', 'Kammel chi haja momkin mazal ma 3arafhach charik dyalk:', {
    blankPrefix: { en: 'Something quirky I secretly enjoy way more than most people is', fr: 'Un truc un peu original que j’adore secrètement est', darija: 'Chi haja ghriba chwiya kanbghiha b s-ser hiya' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(17, 19, 'fill_blank', 'emotional', 'Complete this curiosity:', 'Complète cette curiosité :', 'Kammel had s-so2al:', {
    blankPrefix: { en: 'I have always wondered what you were thinking the very moment we', fr: 'Je me suis toujours demandé à quoi tu pensais au moment où nous', darija: 'Dima kantsa2al f ach konti katfakkar f dak l-lahda mli' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(17, 20, 'anonymous_guess', 'personality', 'Share one childhood misconception you believed way longer than you care to admit!', 'Partage une drôle de croyance d’enfance à laquelle tu as cru très longtemps !', 'Kteb chi fikra modhika konti mtiqan biha f soghrek!', null),
  q(17, 21, 'open_ended', 'emotional', 'What is a question you have always wanted to ask me, big or small? Ask it right here!', 'Quelle question as-tu toujours eu envie de me poser, grande ou petite ? Pose-la ici !', 'Chno so2al li dima bghiti tswelni w ma jatach l-forsa? Swelni hna!', null),
  q(17, 22, 'open_ended', 'personality', 'What book, film, or quote genuinely changed how you look at life?', 'Quel livre, film ou citation a vraiment changé ta vision de la vie ?', 'Chno l-ktab wla l-film li baddal nadartek l l-hayat?', null),
  q(17, 23, 'open_ended', 'emotional', 'When was a quiet moment you felt unexpectedly proud of me without me even noticing?', 'À quel moment discret as-tu été fier(e) de moi sans que je m’en rende compte ?', 'Imta hassiti b l-fakhr biya b s-skout bla ma n3raf?', null),
  q(17, 24, 'open_ended', 'personality', 'If you could invite any three people (living or historical) to tea with the two of us, who and why?', 'Si tu pouvais inviter 3 personnalités pour prendre le thé avec nous deux, qui choisirais-tu ?', 'Ila qdarti t3rad 3 d n-nas mn tarikh wla l-hadir ycharbo m3ana atay, chkon?', null, false),
  q(17, 25, 'multiple_choice', 'emotional', 'Which invisible detail of your partner’s voice or presence always comforts you?', 'Quel détail subtil de la voix ou présence de ton partenaire te rassure toujours ?', 'Chno t-tafsil l-khafi f sawt wla hodour charik dyalk kayrayhak?', {
    choices: [
      opt('laugh_tone', 'The sound of their genuine laugh', 'Le son de son vrai rire', 'Sawt da7kto l-haqiqiya'),
      opt('calm_greeting', 'How softly they say my name', 'La douceur avec laquelle il/elle dit mon prénom', 'Kifach kayntaq smiti'),
      opt('warm_eyes', 'The sparkle in their eyes when excited', 'L’étincelle dans ses yeux quand il/elle s’enthousiasme', 'L-lam3a f 3aynih'),
      opt('steady_hand', 'The warmth and steadiness of their hand', 'La chaleur rassurante de sa main', 'Dfa d yeddo'),
    ],
  }),
  q(17, 26, 'true_false', 'emotional', 'True or False: No matter how long we are together, I never want us to assume we already know everything about each other.', 'Vrai ou Faux : Peu importe les années, je veux qu’on continue toujours à se découvrir avec curiosité.', 'Sah wla Ghalat: Chhal ma dazo s-snin, khasna dima nbqaw nktachfo ba3diyatna.', { choices: TRUE_FALSE_OPTIONS }),

  // ==================== CHAPTER 18: THE RELATIONSHIP COURT (26 questions) ====================
  q(18, 1, 'whos_more_likely', 'humor', 'Case #1: Who is guilty of taking way too long to reply while actively scrolling memes?', 'Affaire n°1 : Qui est coupable de mettre trop de temps à répondre tout en regardant des mèmes ?', 'Qadiya #1: Chkon li kayt3atal f l-jawab w howa fatah l-internet?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 2, 'whos_more_likely', 'humor', 'Case #2: Who is guilty of starting unnecessary but hilarious debates over trivial things?', 'Affaire n°2 : Qui est coupable de lancer des débats passionnés sur des sujets absurdes ?', 'Qadiya #2: Chkon li kaybda niqachat twila 3la hajat tafha?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 3, 'whos_more_likely', 'humor', 'Case #3: Who is guilty of stealing bites from the other’s plate after saying “I’m full”?', 'Affaire n°3 : Qui est coupable de picorer dans l’assiette de l’autre après avoir dit « je n’ai plus faim » ?', 'Qadiya #3: Chkon li kaysraq mn tabsil l-akhor mn ba3d ma gal chba3t?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 4, 'whos_more_likely', 'humor', 'Case #4: Who is guilty of pretending to be 100% chill when actually a tiny bit jealous?', 'Affaire n°4 : Qui est coupable de jouer la carte du « zéro jalousie » alors qu’un petit peu quand même ?', 'Qadiya #4: Chkon li kaydir rasso ma kayghirch w howa f dakhlo kayghir chwiya?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 5, 'whos_more_likely', 'humor', 'Case #5: Who is guilty of saying “We need to leave on time!” and then still looking for their shoes?', 'Affaire n°5 : Qui est coupable de dire « il faut partir à l’heure ! » puis de chercher encore ses chaussures ?', 'Qadiya #5: Chkon li kaygol "yalla nzarbo" w baqi ma lbasch?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 6, 'whos_more_likely', 'humor', 'Case #6: Who is guilty of falling asleep 12 minutes into the movie THEY insisted on picking?', 'Affaire n°6 : Qui est coupable de s’endormir au bout de 12 min devant le film QU’IL/ELLE a choisi ?', 'Qadiya #6: Chkon li kayn3as f awel 12 dqiqa mn l-film li khtaro howa?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 7, 'whos_more_likely', 'humor', 'Case #7: Who is guilty of opening a 10-part voice note story just to tell a 20-second update?', 'Affaire n°7 : Qui est coupable de faire un vocal de 5 minutes pour une histoire de 20 secondes ?', 'Qadiya #7: Chkon li kaydir vocal d 5 dqayeq 3la qissa d 20 thaniya?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 8, 'whos_more_likely', 'humor', 'Case #8: Who is guilty of hoarding 12 half-empty water cups or mugs near the desk/bed?', 'Affaire n°8 : Qui est coupable de collectionner 4 tasses et verres à moitié pleins sur le bureau ?', 'Qadiya #8: Chkon li kaykhali kisan d l-ma w atay f kol blasa?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 9, 'whos_more_likely', 'humor', 'Case #9: Who is guilty of buying a “tiny treat for us” and accidentally eating 80% of it first?', 'Affaire n°9 : Qui est coupable d’acheter une douceur « pour nous » et d’en manger 80% en premier ?', 'Qadiya #9: Chkon li kayachri halwa "lina" w yakolha bwahdo?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 10, 'whos_more_likely', 'humor', 'Case #10: Who is guilty of giving dramatic side-eye when the other tells a terrible pun?', 'Affaire n°10 : Qui est coupable de lancer un regard dramatique après une blague nulle de l’autre ?', 'Qadiya #10: Chkon li kaychouf choufa modhika mli l-akhor kaygol nokta hamda?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 11, 'whos_more_likely', 'humor', 'Case #11: Who is guilty of snoozing five consecutive morning alarms while sleeping peacefully?', 'Affaire n°11 : Qui est coupable de repousser cinq réveils d’affilée en dormant paisiblement ?', 'Qadiya #11: Chkon li kaytaffi 5 d réveils w ykammel n-n3as?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 12, 'whos_more_likely', 'humor', 'Case #12: Who is guilty of turning a quick “5-minute stop” at a store into a 45-minute adventure?', 'Affaire n°12 : Qui est coupable de transformer un arrêt de « 5 minutes » en boutique en expédition de 45 min ?', 'Qadiya #12: Chkon li kaygol "5 dqayeq f l-hanout" w kaybqa 45 dqiqa?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 13, 'whos_more_likely', 'humor', 'Case #13: Who is guilty of secretly screenshotting cute/goofy moments during video calls?', 'Affaire n°13 : Qui est coupable de faire des captures d’écran drôles en appel vidéo ?', 'Qadiya #13: Chkon li kaydir capture d’écran modhika f appel vidéo?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 14, 'whos_more_likely', 'humor', 'Case #14: Who is guilty of trying to stay mad for 5 minutes and failing because they laughed?', 'Affaire n°14 : Qui est coupable d’essayer de bouder 5 minutes mais d’éclater de rire au bout de 10 secondes ?', 'Qadiya #14: Chkon li kaybghi yqallaq 5 dqayeq w kayfchal hit kaydhak?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(18, 15, 'multiple_choice', 'humor', 'What should the official Relationship Court punishment be for stealing the last fry?', 'Quelle sentence officielle mérite le vol de la dernière frite ?', 'Chno l-3oqoba l-qanonya 3la sriqt akher frite?', {
    choices: [
      opt('make_tea', 'Must make fresh mint tea or coffee for the victim', 'Préparer un thé ou café pour la victime', 'Ysayab atay wla qahwa l d-dahiya'),
      opt('5min_massage', 'Mandatory 5-minute shoulder massage', '5 minutes de massage des épaules obligatoires', '5 dqayeq d massage'),
      opt('extra_dessert', 'Must buy the victim’s next dessert', 'Offrir le prochain dessert', 'Yachri l-halwa j-jaya'),
      opt('three_compliments', 'Deliver three dramatic poetic compliments', 'Réciter trois compliments poétiques', 'Ygol 3 dyal kalmat ghazal'),
    ],
  }),
  q(18, 16, 'multiple_choice', 'humor', 'If your partner is found guilty of taking too long to reply, what is their official bail?', 'En cas de réponse tardive coupable, quelle est la caution officielle ?', 'Chno l-kafala ila t3atal f l-jawab?', {
    choices: [
      opt('voice_note_apology', 'A cute 30-second voice note apology', 'Un vocal d’excuse trop mignon de 30s', 'Vocal d 30 thaniya'),
      opt('selfie_proof', 'A silly selfie showing what distracted them', 'Un selfie drôle pour se faire pardonner', 'Selfie modhik'),
      opt('double_hug', 'Double hug tax at the next meetup', 'Double dose de câlins aux retrouvailles', 'Jouj t3niqat mli ntlaqaw'),
      opt('coffee_treat', 'Next iced latte / tea is on them', 'Prochain café offert', 'Qahwa 3la hisabo'),
    ],
  }),
  q(18, 17, 'this_or_that', 'humor', 'Who makes the better defense lawyer when explaining why we’re 15 minutes late?', 'Qui est le meilleur avocat pour justifier 15 minutes de retard ?', 'Chkon li mohami hsen f t-tabrir dyal t-ta2khir?', {
    choices: [opt('idriss', 'Idriss — smooth storyteller', 'Idriss — bel orateur', 'Idriss'), opt('imane', 'Imane — charming diplomat', 'Imane — diplomate charmante', 'Imane')],
  }),
  q(18, 18, 'true_false', 'humor', 'True or False: I plead GUILTY to spoiling my partner whenever I get the chance.', 'Vrai ou Faux : Je plaide COUPABLE de gâter mon partenaire dès que j’en ai l’occasion.', 'Sah wla Ghalat: Ana mo3tarif b d-danb: dima kanbghi nfallach charik dyali.', { choices: TRUE_FALSE_OPTIONS }),
  q(18, 19, 'true_false', 'humor', 'True or False: Whenever one of us says “Pick whatever you want to eat,” it actually starts a 25-minute negotiation.', 'Vrai ou Faux : Dès que l’un dit « choisis ce que tu veux manger », cela lance 25 minutes de négociation.', 'Sah wla Ghalat: Kalmat "khtar li bghiti naklo" katbda 25 dqiqa d t-tafahom.', { choices: TRUE_FALSE_OPTIONS }),
  q(18, 20, 'scenario', 'humor', 'The Judge asks: “Why are there 17 open food delivery tabs?” How do you defend yourselves?', 'Le juge demande : « Pourquoi y a-t-il 17 onglets de restaurants ouverts ? » Votre défense ?', 'L-qadi kaysswel: "3lach fathin 17 mat3am f tilifon?" Kifach tdaf3o?', {
    choices: [
      opt('research', '“Your Honor, it’s called thorough culinary research!”', '« Votre Honneur, c’est de la recherche culinaire ! »', 'Sidi l-qadi, hada bahth 3ilmi 3la l-makla!'),
      opt('blame_indecision', '“Neither of us wanted to veto the other’s craving!”', '« Aucun de nous ne voulait imposer son choix ! »', 'Kol wahed khalla l-ikhtiyar l l-akhor!'),
      opt('hungry_logic', '“When hungry, all 17 options look equally necessary!”', '« Quand on a faim, les 17 options sont vitales ! »', 'Mli kaykon l-jou3, kolchi kayban bnin!'),
      opt('plead_cute', '“We ended up making pasta at home anyway!”', '« On a fini par faire des pâtes maison de toute façon ! »', 'F l-akher tayabna f dar!'),
    ],
  }),
  q(18, 21, 'rating_scale', 'humor', 'From 1 to 10, how lenient are you as a judge when your partner flashes a cute smile in court?', 'De 1 à 10, à quel point perds-tu toute sévérité dès que ton partenaire sourit ?', 'Mn 1 l 10, ch7al dghya katssamah mli kaybtasam charik dyalk?', {
    minLabel: { en: 'Strict for 10 seconds', fr: 'Sévère 10 secondes', darija: 'Qaseh 10 tawani' },
    maxLabel: { en: 'Case dismissed instantly!', fr: 'Acquitté immédiatement !', darija: 'Bara2a f l-blasa!' },
  }),
  q(18, 22, 'emoji_reaction', 'humor', 'Your reaction when the court reveals your partner voted YOU guilty:', 'Ta réaction si le tribunal révèle que ton partenaire t’a déclaré(e) coupable :', 'Raddat fi3lek ila hkam 3lik charik dyalk:', {
    choices: [
      opt('innocent_halo', '100% framed & innocent!', 'Injustement accusé !', 'Ana bari2!', '😇'),
      opt('objection', 'OBJECTION! I demand a recount!', 'OBJECTION ! Je fais appel !', 'I3tirad!!', '⚖️'),
      opt('guilty_laugh', 'Okay fine, totally guilty haha', 'Bon d’accord, coupable avec le sourire', 'Iwa sah, mo3tarif!', '🤭'),
      opt('counter_sue', 'Filing a countersuit immediately!', 'Contre-attaque immédiate !', 'Ghadi nardd l-qadiya!', '🕵️'),
    ],
  }),
  q(18, 23, 'fill_blank', 'humor', 'Complete this official courtroom confession:', 'Complète cet aveu officiel au tribunal :', 'Kammel had l-i3tiraf qoddam l-mahkama:', {
    blankPrefix: { en: 'Your Honor, I confess I am 100% guilty of', fr: 'Votre Honneur, j’avoue être 100% coupable de', darija: 'Sidi l-qadi, kan3taref anni dima kan' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(18, 24, 'anonymous_guess', 'humor', 'Write one playful "charge" you want to bring against your partner in good fun:', 'Rédige un petit chef d’accusation plein d’affection contre ton partenaire :', 'Kteb chi tohma modhika w hlowa dadd charik dyalk:', null),
  q(18, 25, 'ranking', 'humor', 'Rank these adorable "relationship crimes" from most forgivable (1st) to funniest (4th):', 'Classe ces petits délits amoureux du plus pardonnable au plus drôle :', 'Ratteb had t-toham l-latifa:', {
    choices: [
      opt('blanket_hog', 'Midnight blanket monopolizing', 'Vol de couverture la nuit', 'Sriqt l-ghota'),
      opt('fry_tax', 'The “Quality Control” fry tax', 'La taxe frites pour contrôle qualité', 'Daribat l-frites'),
      opt('five_min_lie', 'Saying “Almost ready!” from the shower', 'Dire « presque prêt ! » sous la douche', 'Gol "wajed!" w baqi'),
      opt('cat_stop', 'Stopping for every street cat', 'S’arrêter devant chaque chat', 'Twaqof l kol qat'),
    ],
  }),
  q(18, 26, 'open_ended', 'humor', 'Deliver your closing statement: why does the court rule Idriss & Imane are sentenced to lifelong happiness?', 'Fais ta plaidoirie finale : pourquoi le tribunal condamne-t-il Idriss & Imane au bonheur à vie ?', '3ti l-morafa3a l-khitamiya: 3lach l-mahkama hokmat 3la Idriss w Imane b s-sa3ada l-abadiya?', null, false),

  // ==================== CHAPTER 19: OUR DREAM LIFE (26 questions) ====================
  q(19, 1, 'multiple_choice', 'future', 'Design the morning vibe of your dream life together: how do our weekdays begin?', 'Dessine le matin idéal de votre vie rêvée : comment commence la journée ?', 'Rssam s-sbah d hyat l-ahlam dyalna: kifach kaybda n-nhar?', {
    choices: [
      opt('terrace_tea', 'Quiet 20 minutes on a sunny terrace with tea/coffee before work', '20 min paisibles sur la terrasse avec thé ou café', '20 dqiqa f balcony m3a atay wla qahwa'),
      opt('workout_smoothie', 'Refreshing morning walk or workout together', 'Marche ou sport matinal ensemble', 'Riyada wla machya m3a ba3diyatna'),
      opt('music_breakfast', 'Soft music playing in the kitchen while making breakfast', 'Musique douce en préparant le petit-déjeuner', 'Mousiqa had2a f l-kozina'),
      opt('slow_cuddle', 'Gentle slow wake-up with zero rush', 'Réveil doux et câlin sans se presser', 'Fiqan b chwiya bla zarba'),
    ],
  }),
  q(19, 2, 'multiple_choice', 'future', 'Pick the architectural style of our dream home:', 'Choisis le style architectural de votre maison de rêve :', 'Khtar chkel dar l-ahlam dyalna:', {
    choices: [
      opt('modern_riad', 'Contemporary Moroccan-inspired home with courtyard light & arches', 'Maison contemporaine inspirée des riads avec patio lumineux', 'Dar maghribiya 3asriya b wast dar dawi'),
      opt('mediterranean', 'Sunlit Mediterranean villa with white walls & olive trees', 'Villa méditerranéenne blanche avec oliviers', 'Villa bida b chajar z-zitoun'),
      opt('loft_minimal', 'Warm Scandinavian-minimalist loft with floor-to-ceiling windows', 'Loft chaleureux avec grandes baies vitrées', 'Appartement kbira b srajem kbar'),
      opt('cottage_garden', 'Stone garden house surrounded by flowers & books', 'Maison en pierre entourée de fleurs et de livres', 'Dar b jarda 3amra ward'),
    ],
  }),
  q(19, 3, 'this_or_that', 'future', 'A home with a cozy rooftop terrace under string lights or a big green backyard with fruit trees?', 'Terrasse sur le toit avec guirlandes lumineuses ou grand jardin avec arbres fruitiers ?', 'Stah b dwaw zwinin wla jarda b chajar?', {
    choices: [opt('rooftop_lights', 'Lantern rooftop terrace', 'Terrasse sous guirlandes', 'Stah b dwaw'), opt('fruit_backyard', 'Fruit-tree garden', 'Jardin d’arbres fruitiers', 'Jarda b chajar')],
  }),
  q(19, 4, 'this_or_that', 'future', 'Work-from-home creative studio together or separate offices so home stays purely for rest?', 'Travailler parfois côte à côte à la maison ou séparer bureau et maison ?', 'Nkhaddmo mn dar hda ba3diyatna wla nkhaliw dar ghir l r-raha?', {
    choices: [opt('cozy_studio', 'Shared creative home study', 'Bureau partagé à la maison', 'Maktab f dar'), opt('separate_rest', 'Keep home strictly for rest', 'Maison dédiée au repos', 'Dar ghir l r-raha')],
  }),
  q(19, 5, 'this_or_that', 'future', 'Dream Sunday rhythm: hosting family lunch or escaping for a spontaneous coastal drive?', 'Dimanche de rêve : grand déjeuner en famille ou escapade spontanée sur la côte ?', 'Nhar l-had: gda m3a l-3a2ila wla safar qssir l l-bhar?', {
    choices: [opt('family_lunch', 'Warm family table', 'Grand déjeuner en famille', 'Gda m3a l-3a2ila'), opt('coastal_drive', 'Spontaneous coastal drive', 'Escapade sur la côte', 'Khrija l l-bhar')],
  }),
  q(19, 6, 'multi_select', 'future', 'Pick every special corner you want inside our dream home:', 'Coche tous les recoins spéciaux que tu veux dans notre maison de rêve :', 'Khtar kol l-blays li bghiti f dar l-ahlam:', {
    choices: [
      opt('tea_lounge', 'Traditional cozy tea & conversation salon', 'Salon thé chaleureux', 'Blasa d atay w l-hadra'),
      opt('reading_nook', 'Window reading nook with shelves of books', 'Coin lecture près de la fenêtre', 'Rokan d l-qraya'),
      opt('chef_kitchen', 'Big island kitchen for cooking together', 'Grande cuisine conviviale', 'Kozina kbira ntybo fiha bjouj'),
      opt('memory_gallery', 'Hallway gallery wall of all our travel photos', 'Mur galerie de nos photos de voyage', 'Hayt dyal tsawer s-safar'),
      opt('prayer_peace', 'A quiet, sunlit space for peace, prayer & reflection', 'Un espace calme et lumineux pour prier et méditer', 'Blasa safya l s-slat w r-raha'),
    ],
  }),
  q(19, 7, 'ranking', 'future', 'Rank the four pillars of our ideal weekly rhythm:', 'Classe les quatre piliers de notre rythme hebdomadaire idéal :', 'Ratteb had l-hajat f simantna l-mithaliya:', {
    choices: [
      opt('date_night', 'Protected weekly date night', 'Soirée en amoureux chaque semaine', 'Lila khassa bina kol simana'),
      opt('health_movement', 'Active movement & healthy home meals', 'Sport et repas maison sains', 'Riyada w makla sahhiya'),
      opt('meaningful_work', 'Fulfilling career & creative work', 'Travail épanouissant', 'Khdma zwina w mofida'),
      opt('family_community', 'Meaningful time with family & friends', 'Moments précieux avec nos proches', 'L-3a2ila w s-shab'),
    ],
  }),
  q(19, 8, 'rating_scale', 'future', 'From 1 to 10, how peaceful vs. fast-paced is your dream life?', 'De 1 (vie douce et calme) à 10 (rythme dynamique et intense), quel est ton idéal ?', 'Mn 1 (hayat had2a) l 10 (hayat nachita w sri3a), chno katfaddal?', {
    minLabel: { en: 'Slow & serene living', fr: 'Douceur et sérénité', darija: 'Hodo2 w raha' },
    maxLabel: { en: 'Bustling & dynamic', fr: 'Dynamique et animé', darija: 'Haraka w nachat' },
  }),
  q(19, 9, 'rating_scale', 'future', 'How important is having creative hobbies (music, writing, baking, art, photography) in our adult life?', 'À quel point est-il important de garder des passions créatives dans notre vie ?', 'Ch7al muhimm nbqaw mhtammin b l-hiwayat l-ibda3iya?', {
    minLabel: { en: 'Nice bonus', fr: 'Un joli plus', darija: 'Haja zwina' },
    maxLabel: { en: 'Keeps our souls alive!', fr: 'Indispensable pour l’âme !', darija: 'Darori l s-sa3ada!' },
  }),
  q(19, 10, 'true_false', 'future', 'True or False: In our dream life, we have a yearly tradition of taking a week-long trip with zero work emails.', 'Vrai ou Faux : Dans notre vie de rêve, on part chaque année une semaine sans aucun e-mail pro.', 'Sah wla Ghalat: Kol 3am nakhdo simana d s-safar bla khdma bla emails.', { choices: TRUE_FALSE_OPTIONS }),
  q(19, 11, 'true_false', 'future', 'True or False: I’d love our home to always smell like fresh coffee, orange blossom, or baked cinnamon.', 'Vrai ou Faux : J’aimerais que notre maison sente toujours le café frais, la fleur d’oranger ou la cannelle.', 'Sah wla Ghalat: Bghit darna dima tfouh b riht qahwa, zhar wla qarfa.', { choices: TRUE_FALSE_OPTIONS }),
  q(19, 12, 'predict_partner', 'future', 'What scent or atmosphere makes a house feel like “home” instantly for my partner?', 'Quelle odeur ou ambiance transforme instantanément une maison en « chez-soi » pour ton partenaire ?', 'Achmn riha wla jaw kayradd d-dar "dar" b sah l charik dyalk?', {
    hasPrediction: true,
    choices: [
      opt('warm_baking', 'Something delicious simmering in the kitchen', 'Un bon plat ou gâteau qui mijote en cuisine', 'Riht t-tyab w l-halwa'),
      opt('candles_oud', 'Soft candles, oud, or lavender mist', 'Bougies douces, oud ou lavande', 'Chma3, l-3oud wla khzama'),
      opt('sunlight_breeze', 'Open windows with sunshine & fresh breeze', 'Fenêtres ouvertes, soleil et brise fraîche', 'Srajem maftohin l chams'),
      opt('music_laughter', 'Soft background music and warm voices', 'Musique douce et rires dans le salon', 'Mousiqa had2a w da7k'),
    ],
  }),
  q(19, 13, 'predict_partner', 'future', 'In our dream weekend routine, which ritual will my partner cherish most?', 'Dans notre routine idéale du week-end, quel rituel ton partenaire chérira-t-il le plus ?', 'F l-weekend dyalna, achmn 3ada ghadi yhabbha charik dyalk ktar?', {
    hasPrediction: true,
    choices: [
      opt('slow_breakfast', 'Long, unhurried homemade brunch together', 'Long brunch maison sans regarder l’heure', 'Ftor twil f dar m3a ba3diyatna'),
      opt('nature_stroll', 'Evening walks holding hands by the water or park', 'Promenade main dans la main au coucher du soleil', 'Machya yedd f yedd f l-maghrib'),
      opt('movie_tea', 'Blanket, mint tea & a favorite film night', 'Plaid, thé à la menthe et soirée film', 'Atay w film f l-lil'),
      opt('adventure_day', 'Exploring a new café, market, or nearby town', 'Découvrir un nouveau lieu chaque semaine', 'Ktichaf blasa jdida'),
    ],
  }),
  q(19, 14, 'whos_more_likely', 'future', 'Who will build the cozy playlist for Sunday morning cleanups and brunches?', 'Qui créera la playlist parfaite des dimanches matin à la maison ?', 'Chkon li ghadi ysayab playlist d s-sbah d nhar l-had?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(19, 15, 'whos_more_likely', 'future', 'Who will keep a little jar or box of all our movie tickets, boarding passes, and notes?', 'Qui gardera une jolie boîte à souvenirs avec tous nos billets et petits mots ?', 'Chkon li ghadi yjma3 f sandouq kol t-tazakir w l-briyat?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(19, 16, 'scenario', 'future', 'Ten years from now, we realize our weeks have gotten too repetitive and busy. How do we spark our dream life back?', 'Dans 10 ans, si le quotidien devient un peu trop routinier, comment rallumer l’étincelle ?', 'Mn ba3d 10 snin ila wlla r-routine ktar, kifach njaddo l-hayat dyalna?', {
    choices: [
      opt('mini_escape', 'Book a spontaneous 48-hour escape immediately', 'Réserver une escapade surprise de 48h', 'Nssafro 48 sa3a 3la ghafla'),
      opt('replay_app', 'Re-open our secret letters, memories & quizzes!', 'Relire nos lettres secrètes et souvenirs ici !', 'N3awdo nqraw briyatna w dikrayatna hna!'),
      opt('new_class', 'Sign up for a new shared hobby (cooking, pottery, language)', 'Tester une nouvelle passion à deux', 'Nabdo hiwaya jdida bjouj'),
      opt('sunset_talk', 'Leave phones at home and take a long sunset walk talking', 'Longue marche au coucher du soleil sans téléphones', 'Machya twila bla tilifon'),
    ],
  }),
  q(19, 17, 'emoji_reaction', 'future', 'Pick the color-mood of your dream life with Idriss & Imane:', 'Choisis la couleur émotionnelle de votre vie de rêve :', 'Achmn ihsas kaychbah l hyat l-ahlam dyalna?', {
    choices: [
      opt('golden_warmth', 'Warm sunlit gold', 'Or solaire chaleureux', 'Dfa w chams', '☀️'),
      opt('lavender_peace', 'Serene twilight lavender', 'Lavande sereine', 'Hodo2 w sakina', '🪻'),
      opt('burgundy_passion', 'Rich romantic burgundy', 'Bordeaux passionné', 'Hob 3amiq', '🍷'),
      opt('emerald_growth', 'Fresh flourishing green', 'Vert épanoui', 'Khodra w hayat', '🌿'),
    ],
  }),
  q(19, 18, 'fill_blank', 'future', 'Complete our dream home blueprint:', 'Complète le plan de votre vie rêvée :', 'Kammel had r-rasm d hyatna:', {
    blankPrefix: { en: 'You will know our house is truly a happy home when you walk in and hear', fr: 'On saura que notre maison est un vrai foyer heureux quand on y entendra', darija: 'Ghan3arfo darna 3amra b s-sa3ada mli ndakhlo w nsma3o' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(19, 19, 'fill_blank', 'future', 'Complete this shared dream ritual:', 'Complète ce rituel de rêve :', 'Kammel had l-3ada:', {
    blankPrefix: { en: 'Every Ramadan / holiday season in our dream life, we will always', fr: 'Chaque période de fête dans notre vie de rêve, nous allons toujours', darija: 'Kol 3id wla Ramadan f hyatna, dima ghan' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(19, 20, 'multiple_choice', 'future', 'How do we stay youthful and playful even as responsibilities grow?', 'Comment rester joueurs et jeunes de cœur malgré les responsabilités ?', 'Kifach nbqaw farhanin w khfaf r-roh wakha l-mas2oliyat?', {
    choices: [
      opt('never_stop_dating', 'Never stop "dating" each other even decades in', 'Ne jamais cesser de se séduire et sortir en amoureux', 'Ma nwaqfouch l-khrijat d l-hob'),
      opt('laugh_daily', 'Make each other laugh once every single day', 'Se faire rire au moins une fois par jour', 'Ndahko kol nhar'),
      opt('mini_surprises', 'Hide tiny sweet notes in bags or pockets', 'Glisser des petits mots surprises dans les poches', 'Nkhabbiw briyat sghar f j-jyab'),
      opt('try_new_things', 'Keep saying yes to small adventures & new foods', 'Dire oui aux petites nouveautés et découvertes', 'Dima njarrbo hajat jdad'),
    ],
  }),
  q(19, 21, 'anonymous_guess', 'future', 'Describe one ultra-specific cozy scene from your dream future with me (e.g., rain, baking, music):', 'Décris une scène précise de votre futur de rêve ensemble :', 'Kteb wahd l-machhad khass mn mostaqbalna l-zwin:', null),
  q(19, 22, 'open_ended', 'future', 'Paint a picture of our ideal shared career & lifestyle balance 7 years from now.', 'Décris l’équilibre idéal entre carrière et vie à deux dans 7 ans.', 'Kifach katcheuf t-tawazon bin khadmtna w darna mn ba3d 7 snin?', null),
  q(19, 23, 'open_ended', 'future', 'What tradition from your own family or culture do you most want inside our future home?', 'Quelle tradition de ta famille ou culture veux-tu absolument dans notre futur foyer ?', 'Chno t-taqlid l-3a2ili li bghiti tkhallih f darna?', null),
  q(19, 24, 'open_ended', 'future', 'What is one crazy dream project or milestone you’d love for us to cheer each other into achieving?', 'Quel projet un peu fou aimerais-tu qu’on réalise ensemble un jour ?', 'Chno wahd l-machrou3 l-kbir li bghitina n-haqqoh bjouj?', null, false),
  q(19, 25, 'true_false', 'future', 'True or False: A simple peaceful life full of love beats a chaotic glamorous life every single time.', 'Vrai ou Faux : Une vie simple et paisible pleine d’amour bat toujours une vie agitée et superficielle.', 'Sah wla Ghalat: Hayat bssita w had2a 3amra b l-hob hsen mn kolchi.', { choices: TRUE_FALSE_OPTIONS }),
  q(19, 26, 'rating_scale', 'future', 'How excited are you to build this dream life step by step together (1 to 10)?', 'De 1 à 10, à quel point as-tu hâte de construire cette vie pas à pas ensemble ?', 'Mn 1 l 10, ch7al mhammas nbniw had l-hayat khotwa b khotwa?', {
    minLabel: { en: 'Calmly excited', fr: 'Doucement impatient', darija: 'Mhammas b hodo2' },
    maxLabel: { en: 'Can’t wait to live every chapter!', fr: 'Trop hâte de tout vivre avec toi !', darija: 'Baghi n3ich kolchi m3ak!' },
  }),

  // ==================== CHAPTER 20: THE ULTIMATE COUPLE CHALLENGE (26 questions) ====================
  q(20, 1, 'predict_partner', 'emotional', 'Grand Finale Check: If you asked me right now what my favorite thing about YOU is, what would I say?', 'Grand Final : Si tu me demandais maintenant ce que j’aime le plus chez toi, que dirais-je ?', 'L-Khitam: Ila sweltini daba chno azwin haja fik, chno ghadi ngol?', {
    hasPrediction: true,
    choices: [
      opt('heart_kindness', 'Your warm, genuine heart & kindness', 'Ton grand cœur et ta douceur', 'Qalbek l-kbir w hananek'),
      opt('smile_humor', 'Your smile & how effortlessly you make me laugh', 'Ton sourire et ton humour unique', 'Ibtisamtek w da7ktek'),
      opt('mind_strength', 'Your intelligence, loyalty & quiet strength', 'Ton intelligence, loyauté et force', '3aqlek w qowtek'),
      opt('safe_feeling', 'How completely at home I feel whenever I’m with you', 'Le sentiment de paix absolue avec toi', 'R-raha li kanhass biha m3ak'),
    ],
  }),
  q(20, 2, 'predict_partner', 'emotional', 'Which chapter of our 20-chapter adventure did I enjoy most?', 'Quel chapitre de cette aventure de 20 chapitres ai-je préféré ?', 'Achmn fassl mn had 20 fassl 3ajabni ktar?', {
    hasPrediction: true,
    choices: [
      opt('whos_funny', 'The funny & Courtroom chapters (1, 7, 18)', 'Les chapitres drôles et le Tribunal (1, 7, 18)', 'L-fosol d da7k w l-mahkama'),
      opt('know_guess', 'How Well Do You Know Me & Guess Your Partner (2, 12)', 'Les prédictions et devinettes (2, 12)', 'Tawaqo3at w l-asrar'),
      opt('deep_love', 'Love Languages & Deep Conversations (6, 10)', 'Langages de l’amour et discussions profondes (6, 10)', 'Loghat l-hob w klam l-qalb'),
      opt('future_travel', 'Our Future, Travel & Dream Life (8, 15, 19)', 'Notre avenir, voyages et vie de rêve (8, 15, 19)', 'L-mostaqbal w s-safar'),
    ],
  }),
  q(20, 3, 'whos_more_likely', 'emotional', 'Final Verdict: Who fell just a tiny bit harder first (even if we both deny it)?', 'Verdict final : Qui est tombé sous le charme juste un tout petit peu plus vite en premier ?', 'Hokm akher: Chkon li ta7 f l-hob chwiya qbel?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(20, 4, 'whos_more_likely', 'emotional', 'Final Verdict: Who is going to suggest replaying these stats on our future anniversaries?', 'Verdict final : Qui proposera de relire nos résultats à nos prochains anniversaires ?', 'Chkon li ghadi yqtarah n3awdo nqraw hadchi f dikrayatna j-jaya?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(20, 5, 'this_or_that', 'emotional', 'For our celebratory finale night: dressed-up romantic dinner or stargazing picnic with music?', 'Pour fêter ce chapitre final : dîner chic habillés ou pique-nique sous les étoiles ?', 'L-ihtifal d akher fassl: 3cha chic wla piknik taht n-njom?', {
    choices: [opt('dressed_dinner', 'Dressed-up candlelit dinner', 'Dîner chic aux chandelles', '3cha chic'), opt('stargaze_picnic', 'Stargazing blanket & tea', 'Sous les étoiles avec du thé', 'Taht n-njom m3a atay')],
  }),
  q(20, 6, 'this_or_that', 'values', 'Looking at everything we uncovered across 500+ questions: are we more alike than expected, or delightfully complementary?', 'Après 500+ questions : sommes-nous plus semblables que prévu ou merveilleusement complémentaires ?', 'Mn ba3d 500 so2al: wach hna mtchabhin ktar wla kankamlo ba3diyatna?', {
    choices: [opt('twins', 'Secretly twins in soul!', 'Âmes jumelles !', 'Mtchabhin bzzaf!'), opt('complementary', 'Perfectly complementary!', 'Merveilleusement complémentaires !', 'Kankamlo ba3diyatna!')],
  }),
  q(20, 7, 'multiple_choice', 'emotional', 'Which discovery across all 20 chapters made you smile the most?', 'Quelle découverte au fil des 20 chapitres t’a fait le plus sourire ?', 'Chno akthar haja farrahatek f had r-rihla?', {
    choices: [
      opt('same_future', 'Seeing how deeply aligned our future dreams are', 'Voir à quel point nos rêves d’avenir s’accordent', 'Tafahomna 3la l-mostaqbal'),
      opt('funny_match', 'How hilarious we are in the Courtroom & Funny rounds', 'Nos fous rires dans les chapitres drôles', 'Da7k f l-mahkama'),
      opt('predictions_hit', 'Nailing predictions about each other’s tiny habits', 'Réussir nos prédictions sur les petits détails', 'Hzaart t-tafasil s-sghira'),
      opt('deep_honesty', 'Reading each other’s heartfelt open-ended answers', 'Lire nos réponses sincères et profondes', 'S-saraha f l-ajwiba l-3amiqa'),
    ],
  }),
  q(20, 8, 'multiple_choice', 'communication', 'What is ONE new habit we should adopt starting this week based on what we learned here?', 'Quelle NOUVELLE habitude devrait-on adopter dès cette semaine grâce à ce jeu ?', 'Chno wahd l-3ada jdida nabdawha had simana?', {
    choices: [
      opt('weekly_letter', 'Leave each other one surprise note or secret letter a month', 'S’écrire une lettre secrète par mois', 'Briya sirriya kol chhar'),
      opt('daily_question_habit', 'Keep answering the Daily Couple Question every evening', 'Répondre ensemble à la Question du Jour chaque soir', 'Njawo 3la so2al l-youm kol lila'),
      opt('bucket_date', 'Pick one Bucket List item every month and actually do it', 'Réaliser un objectif de la Bucket List chaque mois', 'N-haqqo haja mn Bucket List kol chhar'),
      opt('conflict_pause', 'Use our gentle 15-min tea reset rule whenever stressed', 'Appliquer notre règle pause thé & câlin', 'Qa3idat atay w t3niqa waqt daght'),
    ],
  }),
  q(20, 9, 'true_false', 'emotional', 'True or False: Doing this journey together made me feel even closer to you than when we started Chapter 1.', 'Vrai ou Faux : Ce voyage à deux m’a rapproché de toi encore plus qu’au Chapitre 1.', 'Sah wla Ghalat: Had r-rihla qarrbatni lik ktar mn nhar bdina l-fassl lwel.', { choices: TRUE_FALSE_OPTIONS }),
  q(20, 10, 'true_false', 'values', 'True or False: I’m proud of the care, honesty, and playfulness we both brought to all 20 chapters.', 'Vrai ou Faux : Je suis fier(e) de l’écoute, de la sincérité et de l’humour qu’on a mis dans ces 20 chapitres.', 'Sah wla Ghalat: Fakhor b s-sidq w da7k li jma3na f had 20 fassl.', { choices: TRUE_FALSE_OPTIONS }),
  q(20, 11, 'true_false', 'emotional', 'True or False: Even when our answers differed, learning *why* made me appreciate you more.', 'Vrai ou Faux : Même quand nos réponses différaient, comprendre pourquoi m’a fait t’aimer encore plus.', 'Sah wla Ghalat: Hta mli khtalafna, t3allamt nqadrak ktar.', { choices: TRUE_FALSE_OPTIONS }),
  q(20, 12, 'rating_scale', 'emotional', 'From 1 to 10, how deeply connected do you feel as we cross the finish line of Chapter 20?', 'De 1 à 10, à quel point te sens-tu connecté(e) à l’arrivée du Chapitre 20 ?', 'Mn 1 l 10, ch7al kathass b l-qorb daba f akher fassl?', {
    minLabel: { en: 'Warm & curious', fr: 'Tendresse et curiosité', darija: 'Zwin w mhammas' },
    maxLabel: { en: 'Unbreakable team', fr: 'Équipe indestructible', darija: 'Yedd f yedd l l-abad!' },
  }),
  q(20, 13, 'rating_scale', 'humor', 'How much fun was this entire 20-chapter adventure (1 to 10)?', 'De 1 à 10, à quel point as-tu adoré cette aventure de 20 chapitres ?', 'Mn 1 l 10, ch7al 3ajbatek had r-rihla kamla?', {
    minLabel: { en: 'Pretty fun', fr: 'Sympa', darija: 'Zwina' },
    maxLabel: { en: '10/10 — let’s keep making memories!', fr: '10/10 — vivement la suite !', darija: '10/10 — rawa3a!' },
  }),
  q(20, 14, 'multi_select', 'emotional', 'Choose the words that define Idriss & Imane right now:', 'Choisis tous les mots qui définissent Idriss & Imane aujourd’hui :', 'Khtar l-kalimat li katwassaf Idriss w Imane l-youm:', {
    choices: [
      opt('best_friends', 'Best friends', 'Meilleurs amis', 'Ahsen shab'),
      opt('safe_place', 'Each other’s safe place', 'Refuge l’un pour l’autre', 'Aman ba3diyatna'),
      opt('dream_team', 'Dream team', 'Équipe de rêve', 'Fariq l-ahlam'),
      opt('comedy_partners', 'Partners in laughter', 'Complices de fou rire', 'Churaka2 d da7k'),
      opt('forever_curious', 'Forever learning each other', 'Toujours curieux l’un de l’autre', 'Dima kanktachfo ba3diyatna'),
    ],
  }),
  q(20, 15, 'ranking', 'emotional', 'Rank the top four things you want our story to be known for:', 'Classe les 4 qualités qui résumeront le mieux votre histoire :', 'Ratteb chno bghiti qissatna tkoun m3roufa bih:', {
    choices: [
      opt('tenderness', 'Gentle, everyday tenderness', 'La tendresse au quotidien', 'L-hanan l-yawmi'),
      opt('laughter', 'Unstoppable joy and humor', 'La joie et le rire', 'S-sa3ada w da7k'),
      opt('loyalty', 'Fierce loyalty & backing each other', 'La loyauté indéfectible', 'L-wafa2'),
      opt('growth_together', 'Helping each other bloom & succeed', 'Se pousser vers le haut', 'Najah m3a ba3diyatna'),
    ],
  }),
  q(20, 16, 'scenario', 'emotional', 'A year from today, we open this app on a cozy evening. What is the first thing we do?', 'Dans un an, on rouvre cette application un soir tranquille. Que fait-on en premier ?', 'Mn ba3d 3am, nfta7o had l-app chi lila. Chno ndiro lwel?', {
    choices: [
      opt('read_letters', 'Read the Secret Letters we left for each other', 'Lire les Lettres Secrètes laissées l’un pour l’autre', 'Nqraw l-briyat s-sirriya'),
      opt('check_memories', 'Scroll through our Memory Wall & laugh at the photos', 'Parcourir le Mur des Souvenirs', 'Nchoufo tsawer f Memory Wall'),
      opt('tick_bucket', 'Check off every Bucket List goal we completed!', 'Cocher tous les rêves accomplis !', 'Nchofo chno haqqaqna mn Bucket List'),
      opt('review_answers', 'Compare our old answers to see how we’ve grown', 'Relire nos anciennes réponses pour voir notre évolution', 'Nchoufo ajwibatna l-qdima'),
    ],
  }),
  q(20, 17, 'emoji_reaction', 'emotional', 'Seal Chapter 20 with your final signature mood:', 'Scelle le Chapitre 20 avec ton emoji signature :', 'Khtam l-fassl 20 b had l-emoji:', {
    choices: [
      opt('crown_love', 'Royalty together', 'Notre couronne', 'Taj l-hob', '👑'),
      opt('infinity_heart', 'Always & forever', 'Toujours et à jamais', 'Dima bjouj', '♾️'),
      opt('sparkle_story', 'Just the beginning', 'Le début du meilleur', 'Bidaya jdida', '✨'),
      opt('rose_seal', 'Sealed with love', 'Scellé avec amour', 'Khitam b l-hob', '🌹'),
    ],
  }),
  q(20, 18, 'fill_blank', 'emotional', 'Complete this grand finale dedication:', 'Complète cette dédicace finale :', 'Kammel had l-ihda2:', {
    blankPrefix: { en: 'Out of all the chapters ahead of us, I am most excited for', fr: 'Parmi tous les chapitres qui nous attendent, j’ai le plus hâte de vivre', darija: 'Mn kol l-fosol li jaya f hyatna, mhammas ktar l' },
    blankSuffix: { en: 'with you.', fr: 'avec toi.', darija: 'm3ak.' },
  }),
  q(20, 19, 'fill_blank', 'values', 'Complete this final promise:', 'Complète cette promesse finale :', 'Kammel had l-wa3d l-akhir:', {
    blankPrefix: { en: 'Dear partner, no matter what comes our way, I promise to always', fr: 'Cher partenaire, quoi qu’il arrive, je promets de toujours', darija: 'Ahabbi, chhal ma tra f d-denya, kanwa3dek dima' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(20, 20, 'anonymous_guess', 'emotional', 'Write one short poetic sentence summing up Idriss & Imane in your own words:', 'Écris une courte phrase poétique qui résume Idriss & Imane selon toi :', 'Kteb jomla zwina w qssira katwassaf Idriss w Imane:', null),
  q(20, 21, 'open_ended', 'emotional', 'Tell your partner three specific reasons why you are grateful they are in your life today.', 'Dis à ton partenaire trois raisons précises pour lesquelles tu es reconnaissant qu’il/elle soit dans ta vie.', 'Gol l charik dyalk 3 d l-asbab 3lach kathmed Allah hit f hyatek.', null),
  q(20, 22, 'open_ended', 'emotional', 'What did you learn about yourself while answering these 20 chapters?', 'Qu’as-tu appris sur toi-même au fil de ces 20 chapitres ?', 'Chno t3allamti 3la rassek f had 20 fassl?', null),
  q(20, 23, 'open_ended', 'future', 'Write a blessing or wish for the two of us as we unlock our Final Relationship Report.', 'Écris un vœu ou une bénédiction pour nous deux avant de découvrir notre Rapport Final.', 'Kteb da3wa zwina lina bjouj qbel ma yftah t-taqrir n-niha2i.', null),
  q(20, 24, 'open_ended', 'humor', 'Give our couple an official superhero duo name & motto!', 'Donne à notre couple un nom de duo de super-héros et une devise !', '3ti lina smiya d fariq abtal w chi3ar dyalna!', null),
  q(20, 25, 'open_ended', 'emotional', 'If you could thank your partner for one specific moment from this past month, what would it be?', 'Pour quel moment précis de ce dernier mois veux-tu remercier ton partenaire ?', 'Chno wahd l-lahda mn had ch-chhar bghiti tchkor 3liha charik dyalk?', null),
  q(20, 26, 'open_ended', 'emotional', 'Final words before the confetti falls — leave a love note for your partner to read in the finale report.', 'Derniers mots avant les confettis — laisse un mot d’amour pour le rapport final.', 'Akher klam qbel l-ihtifal — khalli briya zwina l charik dyalk.', null),
];
