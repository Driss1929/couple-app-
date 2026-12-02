import type { QuestionSeed } from '../types/quiz.ts';
import { opt, q, TRUE_FALSE_OPTIONS, WHOS_MORE_LIKELY_OPTIONS } from './chapters1to5.ts';

export const CHAPTERS_6_TO_10: QuestionSeed[] = [
  // ==================== CHAPTER 6: LOVE LANGUAGES (26 questions) ====================
  q(6, 1, 'ranking', 'emotional', 'Rank the 5 love languages by how deeply you FEEL loved (1st = strongest):', 'Classe les 5 langages de l’amour selon comment tu te sens le plus aimé :', 'Ratteb loghat l-hob l-khamsa 3la hasab kifach kathass b l-hob ktar:', {
    choices: [
      opt('words', 'Words of affirmation & heartfelt praise', 'Paroles valorisantes', 'Klam zwin w tachji3'),
      opt('time', 'Undivided quality time together', 'Moments de qualité', 'Waqt zwin m3a ba3diyatna'),
      opt('acts', 'Thoughtful acts of service & help', 'Services rendus', 'Mo3awana w khadamat'),
      opt('gifts', 'Meaningful gifts & surprises', 'Cadeaux attentionnés', 'Hadaya b ma3na'),
      opt('touch', 'Warm hugs, holding hands & affectionate closeness', 'Câlins, mains tenues et tendresse', 'T3niqa w cheddan l-yedd'),
    ],
  }),
  q(6, 2, 'ranking', 'emotional', 'Now rank the 5 love languages by how YOU naturally EXPRESS love:', 'Classe-les maintenant selon comment TU exprimes ton amour :', 'Daba rattebhom 3la hasab kifach NTA/NTI kat3abbar 3la l-hob:', {
    choices: [
      opt('words', 'Sweet messages & compliments', 'Mots doux et compliments', 'Klam zwin w ghazal'),
      opt('time', 'Planning dates & giving full attention', 'Prévoir des sorties et être présent', 'Takhssiss l-waqt'),
      opt('acts', 'Fixing, carrying, cooking & helping', 'Aider concrètement au quotidien', 'L-mo3awana'),
      opt('gifts', 'Buying little things that reminded me of you', 'Offrir des petites attentions', 'L-hadaya'),
      opt('touch', 'Hugs, forehead kisses & sitting close', 'Tendresse, câlins et proximité', 'L-hanan w l-qorb'),
    ],
  }),
  q(6, 3, 'multiple_choice', 'emotional', 'Which gesture from your partner instantly turns a bad day around?', 'Quel geste de ton partenaire transforme instantanément une mauvaise journée ?', 'Chno hiya l-haja li katbaddal lik nhar khayeb f lahda?', {
    choices: [
      opt('hug_silent', 'A long, warm hug without saying a word', 'Un long câlin chaleureux en silence', 'T3niqa twila w dafya'),
      opt('voice_note', 'A sincere voice note saying how proud they are of me', 'Un vocal sincère plein de fierté et de douceur', 'Vocal fih klam dafi'),
      opt('take_over', 'Taking a task off my shoulders so I can rest', 'Me soulager d’une tâche pour que je me repose', 'Yhayyad 3liya chi chghol bach nrtah'),
      opt('surprise_treat', 'Showing up with my favorite snack or tea', 'Arriver avec mon thé ou snack préféré', 'Yjib liya chi haja kanbghiha'),
    ],
  }),
  q(6, 4, 'this_or_that', 'emotional', 'Hearing “I’m proud of you” or “I’ve got this, go rest”?', 'Entendre « Je suis fier de toi » ou « Je m’en occupe, repose-toi » ?', 'Tsma3 "Ana fakhor bik" wla "Ana ntkallaf, rtah nta"?', {
    choices: [opt('proud', '“I am so proud of you”', '« Je suis fier de toi »', 'Ana fakhor bik'), opt('got_this', '“I’ve got this, go rest”', '« Je m’en occupe, repose-toi »', 'Ana ntkallaf, rtah')],
  }),
  q(6, 5, 'this_or_that', 'emotional', 'A planned weekend date or an unexpected 10-minute coffee drop-in?', 'Un rendez-vous planifié le week-end ou un café surprise de 10 minutes ?', 'Kharja mkhatta f l-weekend wla qahwa sri3a 3la ghafla?', {
    choices: [opt('planned_date', 'Planned cozy date', 'Rendez-vous planifié', 'Kharja mkhatta'), opt('drop_in', '10-minute surprise coffee', 'Café surprise de 10 min', 'Qahwa 3la ghafla')],
  }),
  q(6, 6, 'this_or_that', 'communication', 'Compliments on your appearance or compliments on your character/mind?', 'Compliments sur ton apparence ou sur ton esprit/caractère ?', 'Madh 3la l-anaqa wla 3la l-3aql w l-qalb?', {
    choices: [opt('appearance', 'Style & smile compliments', 'Sur mon style et sourire', '3la l-anaqa'), opt('character', 'Mind, heart & effort compliments', 'Sur mon cœur et mon esprit', '3la l-qalb w l-3aql')],
  }),
  q(6, 7, 'true_false', 'emotional', 'True or False: When we sit together in silence doing our own things, I still feel deeply connected.', 'Vrai ou Faux : Même quand on reste ensemble en silence, je me sens profondément connecté à toi.', 'Sah wla Ghalat: Hta mli kankono saktin hda ba3diyatna, kanhass b l-qorb.', { choices: TRUE_FALSE_OPTIONS }),
  q(6, 8, 'true_false', 'emotional', 'True or False: The price of a gift matters way less to me than the story or thought behind it.', 'Vrai ou Faux : Le prix d’un cadeau compte beaucoup moins pour moi que l’intention derrière.', 'Sah wla Ghalat: Taman l-hadiya ma kayhamnich qadd l-fikra li moraha.', { choices: TRUE_FALSE_OPTIONS }),
  q(6, 9, 'true_false', 'communication', 'True or False: A random “thinking of you” text in the middle of a busy workday makes my whole afternoon.', 'Vrai ou Faux : Un simple « je pense à toi » en pleine journée illumine tout mon après-midi.', 'Sah wla Ghalat: Misaj sghir d "twahechtek" f wast l-khdma kayfarrahni nhar kaml.', { choices: TRUE_FALSE_OPTIONS }),
  q(6, 10, 'rating_scale', 'emotional', 'How important is holding hands when walking together (1 to 10)?', 'De 1 à 10, à quel point est-ce important de se tenir la main en marchant ?', 'Mn 1 l 10, ch7al muhimm ncheddo f yeddin ba3diyatna f t-triq?', {
    minLabel: { en: 'Nice occasionally', fr: 'Sympa parfois', darija: 'Zwin chi marrat' },
    maxLabel: { en: 'Absolute must!', fr: 'Indispensable !', darija: 'Darori dima!' },
  }),
  q(6, 11, 'rating_scale', 'communication', 'How often do you love hearing heartfelt “I love you”s or affectionate nicknames?', 'À quel point aimes-tu entendre « je t’aime » ou des surnoms affectueux ?', 'Ch7al katbghi tsma3 klam l-hob w s-smiyat l-hlowa?', {
    minLabel: { en: 'Rare & special', fr: 'Rare et précieux', darija: 'Qlil w ghalia' },
    maxLabel: { en: 'Every single day', fr: 'Tous les jours', darija: 'Kol nhar!' },
  }),
  q(6, 12, 'multi_select', 'emotional', 'Pick all the small affectionate acts that mean the world to you:', 'Choisis toutes les petites attentions qui comptent énormément pour toi :', 'Khtar kol l-harakat l-bssita li kat3ni lik bzzaf:', {
    choices: [
      opt('no_phones', 'Putting phones away during dinner', 'Poser les téléphones pendant le dîner', 'Nhaydo tilifonat waqt l-makla'),
      opt('tea_made', 'Making tea or coffee just how I like it', 'Préparer mon thé/café exactement comme j’aime', 'Tsayab liya atay kif kanbghi'),
      opt('walk_inside', 'Checking I got inside safely', 'Attendre que je rentre en sécurité', 'Ttsenna hta ndkhol l-dar'),
      opt('remember_prefs', 'Remembering a tiny preference I mentioned weeks ago', 'Se souvenir d’un petit détail dit il y a des semaines', 'T3qal 3la chi haja qoltha chhal hadi'),
      opt('forehead_kiss', 'A gentle kiss on the forehead or hand', 'Un baiser tendre sur le front ou la main', 'Boussa 3la l-jabha wla l-yedd'),
    ],
  }),
  q(6, 13, 'predict_partner', 'emotional', 'Which love language do I secretly crave even more than I ask for?', 'Quel langage de l’amour me fait secrètement le plus de bien ?', 'Achmn logha d l-hob kanhtajha ktar wakha ma kangolhach?', {
    hasPrediction: true,
    choices: [
      opt('words', 'Sincere words of appreciation', 'Des mots sincères de gratitude', 'Klam sadiq w taqdir'),
      opt('time', 'Uninterrupted quality time', 'Du temps de qualité sans distraction', 'Waqt khass bina bohdna'),
      opt('acts', 'Helpful acts of care', 'Des gestes d’entraide concrets', 'Mo3awana'),
      opt('touch', 'Warm hugs & closeness', 'Tendresse et câlins', 'T3niqa w hanan'),
    ],
  }),
  q(6, 14, 'predict_partner', 'emotional', 'When I am feeling quiet or overwhelmed, what affection feels best?', 'Quand je suis un peu submergé, quelle marque d’affection m’apaise le plus ?', 'Mli kankoun mtwatar, achmn no3 dyal l-ihtimam kayrayahni?', {
    hasPrediction: true,
    choices: [
      opt('gentle_hug', 'Sitting quietly side by side', 'Rester côte à côte en silence', 'Glsa had2a hda ba3diyatna'),
      opt('sweet_words', 'Gentle encouraging words', 'Des mots doux et encourageants', 'Klam hnin w mchaja3'),
      opt('tea_care', 'Bringing a warm drink & cozy comfort', 'M’apporter une boisson chaude', 'Kas d atay w raha'),
      opt('space_first', '10 minutes of breathing room, then a check-in', '10 min de calme puis un câlin', 'Chwiya d l-waqt w mn ba3d t3niqa'),
    ],
  }),
  q(6, 15, 'whos_more_likely', 'emotional', 'Who is better at giving unexpected, thoughtful compliments?', 'Qui fait les plus beaux compliments inattendus ?', 'Chkon li kaygol klam zwin 3la ghafla?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(6, 16, 'whos_more_likely', 'emotional', 'Who notices when the other person needs a hug before they even ask?', 'Qui devine quand l’autre a besoin d’un câlin sans rien dire ?', 'Chkon li kay3raf l-akhor mhtaj t3niqa bla ma yahdar?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(6, 17, 'emoji_reaction', 'emotional', 'Which affection vibe feels most like "us"?', 'Quelle énergie tendre nous ressemble le plus ?', 'Achmn ihsas d l-hob kaychbah lina?', {
    choices: [
      opt('warm_hug', 'Warm & protective embrace', 'Étreinte douce et protectrice', 'Hanan w aman', '🫂'),
      opt('sweet_spark', 'Playful flirting & teasing', 'Complicité taquine et sourires', 'Da7k w ghazal khfif', '😉'),
      opt('deep_admire', 'Quiet deep admiration', 'Admiration profonde et calme', 'Taqdir w ihtiram', '🥹'),
      opt('sparkling', 'Joyful & energetic affection', 'Affection joyeuse et vive', 'Farha w nachat', '💖'),
    ],
  }),
  q(6, 18, 'scenario', 'emotional', 'It’s an ordinary Wednesday and neither of us has much free time. How do we still make each other feel loved?', 'Un mercredi très chargé avec peu de temps libre. Comment faire sentir à l’autre qu’on l’aime ?', 'Nhar l-arba3 3amer b l-khdma. Kifach nkhaliw ba3diyatna nhasso b l-hob?', {
    choices: [
      opt('morning_note', 'Send a thoughtful good-morning message before work', 'Un message doux dès le réveil', 'Misaj zwin f s-sbah'),
      opt('15min_walk', 'A 15-minute evening walk or phone catch-up', '15 minutes ensemble le soir sans écrans', '15 dqiqa dyal hadra safya f l-lil'),
      opt('make_dinner', 'Prepare something simple so the other rests', 'Préparer quelque chose pour soulager l’autre', 'Nwajjad chi haja khfifa bach yrtah'),
      opt('hug_threshold', 'A 30-second hug the moment we reunite', 'Un long câlin dès qu’on se retrouve', 'T3niqa twila awel ma ntlaqaw'),
    ],
  }),
  q(6, 19, 'fill_blank', 'emotional', 'Complete this appreciation:', 'Complète ce mot doux :', 'Kammel had l-klma zwin:', {
    blankPrefix: { en: 'I feel most appreciated by you when you', fr: 'Je me sens le plus apprécié par toi quand tu', darija: 'Kanhass b l-ihtimam dyalk ktar mli kat' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(6, 20, 'fill_blank', 'emotional', 'Complete this promise:', 'Complète cette promesse :', 'Kammel had l-wa3d:', {
    blankPrefix: { en: 'One way I want to love you even better this year is by', fr: 'Une façon dont je veux encore mieux t’aimer cette année est', darija: 'Tariqa li bghit nwarrik biha l-hob ktar had l-3am hiya' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(6, 21, 'multiple_choice', 'emotional', 'When you buy a gift for your partner, what is your secret method?', 'Quand tu choisis un cadeau pour ton partenaire, quelle est ta méthode ?', 'Mli katbghi tachri hadiya l charik dyalk, kifach katkhtarha?', {
    choices: [
      opt('clue_notes', 'I keep a secret list of hints they drop all year!', 'Je note secrètement leurs envies toute l’année !', 'Kankteb kol haja qaloha f wahd l-list sirriya!'),
      opt('personalized', 'Something handmade, engraved, or deeply personal', 'Quelque chose de personnalisé ou fait main', 'Chi haja fiha smiya wla dikra khassa'),
      opt('useful_luxury', 'An upgrade to something they use every day', 'Un bel objet utile au quotidien', 'Chi haja zwin w kaysta3mloha kol nhar'),
      opt('experience', 'Tickets to a trip, dinner, or shared experience', 'Une expérience à vivre ensemble', 'Kharja wla safar m3a ba3diyatna'),
    ],
  }),
  q(6, 22, 'true_false', 'emotional', 'True or False: Public hand-holding and sweet gestures make me smile rather than shy.', 'Vrai ou Faux : Se tenir la main en public me rend heureux plutôt que timide.', 'Sah wla Ghalat: Cheddan l-yedd f z-zanqa kayfarrahni.', { choices: TRUE_FALSE_OPTIONS }),
  q(6, 23, 'rating_scale', 'emotional', 'From 1 to 10, how deeply understood do you feel in our relationship?', 'De 1 à 10, à quel point te sens-tu compris(e) dans notre couple ?', 'Mn 1 l 10, ch7al kathass rassek mafhom f had l-3alaqa?', {
    minLabel: { en: 'Still learning', fr: 'On apprend encore', darija: 'Mazal kanta3almo' },
    maxLabel: { en: 'Seen completely', fr: 'Compris à 100%', darija: 'Mafhom mn l-qalb' },
  }),
  q(6, 24, 'anonymous_guess', 'emotional', 'Write one cute nickname or compliment you secretly love hearing from your partner:', 'Écris un surnom ou compliment que tu adores entendre de ton partenaire :', 'Kteb wahd s-smiya wla l-klma li kat3jabek tsma3ha mn charik dyalk:', null),
  q(6, 25, 'open_ended', 'emotional', 'What is one tiny thing your partner does that makes you feel completely safe and loved?', 'Quelle petite chose fait ton partenaire qui te donne un sentiment total de sécurité et d’amour ?', 'Chno wahd l-haja sghira kaydirha charik dyalk katkhallik thass b l-aman w l-hob?', null),
  q(6, 26, 'open_ended', 'emotional', 'If you could schedule one recurring weekly love ritual for us, what would it be?', 'Si tu pouvais créer un rituel amoureux hebdomadaire pour nous deux, ce serait quoi ?', 'Chno wahd l-3ada romansiya li bghitina ndiroha kol simana?', null, false),

  // ==================== CHAPTER 7: FUNNY AND RIDICULOUS QUESTIONS (26 questions) ====================
  q(7, 1, 'multiple_choice', 'humor', 'If your partner were a vegetable, which one would they be—with love?', 'Si ton partenaire était un légume, lequel serait-il (avec amour) ?', 'Ila kan charik dyalk khodra, achmn wahda ghadi ykon?', {
    choices: [
      opt('chili', 'Spicy little chili pepper — tiny but full of fire', 'Piment doux — plein de caractère', 'Felfla harra — sghira w 3amra charar'),
      opt('avocado', 'Creamy avocado — smooth, picky about timing, always worth it', 'Avocat — doux et précieux', 'Avoca — zwin w ghali'),
      opt('potato', 'Golden potato — versatile, comforting & loved by all', 'Pomme de terre — réconfortant en toutes circonstances', 'Batata — zwin f kolchi'),
      opt('cherry_tomato', 'Cherry tomato — cute, sweet & bursts with energy', 'Tomate cerise — mignon et plein d’énergie', 'Maticha cerise — hlowa w khfifa'),
    ],
  }),
  q(7, 2, 'whos_more_likely', 'humor', 'Who would accidentally start a heated argument with the GPS voice?', 'Qui finirait par se disputer sérieusement avec la voix du GPS ?', 'Chkon li ghadi ytkhassem m3a l-GPS?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(7, 3, 'whos_more_likely', 'humor', 'Who would become rich and accidentally spend half of it in one exciting week?', 'Qui deviendrait riche et dépenserait tout en une semaine de folie ?', 'Chkon li ila rbah l-malyon ghadi yssarfo f simana?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(7, 4, 'whos_more_likely', 'humor', 'Who is more likely to misplace their passport right before boarding?', 'Qui risque le plus d’égarer son passeport juste avant l’embarquement ?', 'Chkon li ghadi ywadar l-passeport f l-matar?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(7, 5, 'whos_more_likely', 'humor', 'Who could charmingly talk their way out of a speeding ticket?', 'Qui saurait charmer un agent pour éviter une amende ?', 'Chkon li yqdar yqna3 l-bolisi bach ma ydirch lih ghorama?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(7, 6, 'whos_more_likely', 'humor', 'Who would adopt three stray kittens in one afternoon if unsupervised?', 'Qui adopterait trois chatons errants en un après-midi sans surveillance ?', 'Chkon li ghadi yjib 3 d l-qtout l-dar f nhar wahed?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(7, 7, 'whos_more_likely', 'humor', 'Who says “I’m not hungry” and then eats half of the other’s fries?', 'Qui dit « j’ai pas faim » puis mange la moitié des frites de l’autre ?', 'Chkon li kaygol "ma fiya jou3" w yakol nass d frites dyalk?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(7, 8, 'whos_more_likely', 'humor', 'Who would wave back enthusiastically at someone waving at the person behind them?', 'Qui répondrait avec enthousiasme à quelqu’un qui saluait la personne derrière ?', 'Chkon li ghadi ychayyar b yeddo l chi wahed kan kaychayyar l li morah?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(7, 9, 'whos_more_likely', 'humor', 'Who would survive a zombie movie only because the zombies got confused by their overthinking?', 'Qui survivrait à un film de zombies en les embrouillant ?', 'Chkon li ghadi yghlab z-zombies b l-hadra w t-tkhmam?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(7, 10, 'multiple_choice', 'humor', 'If our relationship had a hilarious reality-TV episode title, what would it be?', 'Si notre couple avait un titre d’épisode comique, ce serait lequel ?', 'Ila kanat qissatna mosalsal modhik, chno ghadi tkoun smiya d l-halqa?', {
    choices: [
      opt('what_eat', '“Two Hours Deciding What to Eat”', '« Deux heures pour choisir où manger »', '« Sa3tayn bach nkhtaro chno naklo »'),
      opt('five_min', '“I’ll Be Ready in 5 Minutes (Narrator: They Were Not)”', '« Je suis prêt dans 5 minutes »', '« 5 dqayeq w ana wajed »'),
      opt('last_slice', '“The Mystery of the Disappearing Chocolate”', '« Le mystère du chocolat disparu »', '« Chkon kla akher t-tarf d chocolat »'),
      opt('late_laugh', '“Why Are We Laughing at 2 AM?”', '« Pourquoi on rigole à 2h du matin ? »', '« 3lach kandahko f 2 d s-sbah? »'),
    ],
  }),
  q(7, 11, 'this_or_that', 'humor', 'Fight 100 duck-sized horses or 1 horse-sized duck (together as a team)?', 'Affronter 100 chevaux taille canard ou 1 canard taille cheval ?', 'Tharbo 100 3awd qadd l-batta wla batta qadd l-3awd?', {
    choices: [opt('100_tiny', '100 tiny horses (chaos!)', '100 mini chevaux', '100 3awd sghir'), opt('1_giant', '1 giant majestic duck', '1 canard géant', 'Batta kbira')],
  }),
  q(7, 12, 'this_or_that', 'humor', 'Have to sing everything you say for a day or speak only in dramatic movie trailers?', 'Tout chanter pendant 24h ou parler comme une bande-annonce épique ?', 'Tghanni kolchi nhar kaml wla tahdar bhal film d action?', {
    choices: [opt('sing', 'Opera-sing everything', 'Tout chanter', 'Nghanni kolchi'), opt('trailer', 'Epic movie trailer voice', 'Voix de bande-annonce', 'Sawt d l-aflam')],
  }),
  q(7, 13, 'scenario', 'humor', 'We accidentally lock ourselves out on the balcony in mismatched pajamas with mint tea. What happens next?', 'On s’enferme par erreur sur le balcon en pyjama dépareillé avec du thé. Que se passe-t-il ?', 'Tsadd 3lina l-balcon w hna b pyjama mkhalfa. Chno ghadi ytra?', {
    choices: [
      opt('laugh_20min', 'Laugh helplessly for 20 minutes before thinking of a plan', 'Fou rire de 20 minutes avant de chercher une solution', 'Ndahko 20 dqiqa lwel'),
      opt('engineering', 'MacGyver our way inside with a broomstick & heroics', 'Opération MacGyver avec un balai', 'Ndiro khotta handasiya b ch-chattaba'),
      opt('picnic_anyway', 'Enjoy the tea calmly and call it an unscheduled rooftop date', 'Boire le thé comme si c’était un rendez-vous prévu', 'Ncharbo atay w nsammiwha kharja romansiya'),
      opt('call_neighbor', 'Sheepishly wave to a neighbor for rescue', 'Appeler un voisin à la rescousse en riant', 'N3ayto l jar y3taqna'),
    ],
  }),
  q(7, 14, 'scenario', 'humor', 'Your partner cooks a mysterious experimental dish that tastes... brave. Your honest reaction?', 'Ton partenaire cuisine un plat expérimental très... audacieux. Ta réaction ?', 'Charik dyalk tayyab chi akla ghariba bzzaf. Kifach katatsarraf?', {
    choices: [
      opt('eat_smile', 'Smile heroically, finish the plate, and praise the effort!', 'Sourire héroïque et féliciter l’effort !', 'Nbtasam w nakolha kamla b l-hob!'),
      opt('sauce_rescue', 'Suggest adding hot sauce/cheese “to elevate the chef’s vision”', 'Ajouter un peu de fromage « pour sublimer le chef »', 'Nzid l-fromage bach n3addel l-madaq'),
      opt('gentle_laugh', 'Share a look, burst out laughing, and order pizza together', 'Se regarder, éclater de rire et commander une pizza', 'Ndahko bjouj w nkomandiw pizza'),
      opt('rate_10', 'Give it an affectionate 10/10 for love, 4/10 for flavor', 'Mettre 10/10 pour l’amour, 4/10 pour le goût', '10/10 3la l-hob w 4/10 3la l-melh'),
    ],
  }),
  q(7, 15, 'emoji_reaction', 'humor', 'Pick your partner’s reaction when they accidentally drop food on their favorite shirt:', 'Choisis la réaction de ton partenaire s’il fait tomber de la sauce sur son haut préféré :', 'Raddat l-fi3l dyal charik dyalk ila tahat lih makla 3la hwayjo:', {
    choices: [
      opt('frozen_stare', 'Complete silent statue shock', 'Choc silencieux immobile', 'Ssakout w s-sadma', '🗿'),
      opt('dramatic_no', 'Dramatic movie-scene “NOOO!”', '« NOOON ! » dramatique', 'Laaaaa!!', '😭'),
      opt('instant_laugh', 'Bursts out laughing at themselves', 'Éclate de rire tout seul', 'Kaybda ydhak 3la rasso', '🤣'),
      opt('stain_warrior', 'Immediate stain-removal scientist mode', 'Mode scientifique anti-tache immédiat', 'Kijri yghassalha', '🧼'),
    ],
  }),
  q(7, 16, 'predict_partner', 'humor', 'Which superpower would I pick purely for ridiculous everyday convenience?', 'Quel super-pouvoir je choisirais juste pour la commodité du quotidien ?', 'Achmn qowa khariqa nkhtarha ghir bach nrayah rassi?', {
    hasPrediction: true,
    choices: [
      opt('teleport', 'Teleportation — never stuck in traffic again', 'Téléportation — zéro embouteillage', 'Tanaqol s-sari3 — bla zham'),
      opt('pause_time', 'Pausing time for extra 2-hour naps', 'Mettre le temps en pause pour dormir plus', 'Nwaqqaf l-waqt bach nzid n3ass'),
      opt('talk_animals', 'Talking to cats and birds on the street', 'Parler aux chats dans la rue', 'Nahdar m3a l-qtout'),
      opt('refill_tea', 'Unlimited instant hot tea & snacks anywhere', 'Thé et snacks illimités sur commande', 'Atay w l-makla bla ma noud'),
    ],
  }),
  q(7, 17, 'true_false', 'humor', 'True or False: I have had an entire serious debate with my partner about something completely silly (like how to fold towels or cut sandwiches).', 'Vrai ou Faux : On a déjà débattu sérieusement d’un truc absurde (comme la coupe des sandwichs).', 'Sah wla Ghalat: Fayt tnaqachna b jiddiya 3la chi haja tafha w modhika.', { choices: TRUE_FALSE_OPTIONS }),
  q(7, 18, 'true_false', 'humor', 'True or False: If we entered a cooking competition as a duo, we’d win Best Comedy before Best Dish.', 'Vrai ou Faux : Dans un concours de cuisine à deux, on gagnerait le prix de la comédie avant celui du plat.', 'Sah wla Ghalat: F mosabaqat t-tyab ghanrebho ja2izat da7k qbel l-makla.', { choices: TRUE_FALSE_OPTIONS }),
  q(7, 19, 'multiple_choice', 'humor', 'What animal energy does your partner give off at 8:00 AM?', 'Quelle énergie animale dégage ton partenaire à 8h du matin ?', 'Achmn hayawan kaychbah lih charik dyalk m3a 8 d s-sbah?', {
    choices: [
      opt('sleepy_koala', 'Sleepy koala clinging to the pillow', 'Koala endormi sur l’oreiller', 'Koala mazal na3es'),
      opt('grumpy_cat', 'Suspicious cat before coffee/tea', 'Chat méfiant avant le café', 'Qat m3assab qbel l-qahwa'),
      opt('chirpy_bird', 'Cheerful morning bird ready to talk', 'Oiseau joyeux déjà bavard', 'Tir nachit mn s-sbah'),
      opt('wise_owl', 'Quietly blinking owl processing life', 'Hibou silencieux en train de charger', 'Boma katfakar f l-hayat'),
    ],
  }),
  q(7, 20, 'rating_scale', 'humor', 'From 1 to 10, how weird are our private inside jokes if someone overheard them?', 'De 1 à 10, à quel point nos blagues privées seraient bizarres pour un inconnu ?', 'Mn 1 l 10, ch7al ghriba n-nokat dyalna ila sm3hom chi wahed berrani?', {
    minLabel: { en: 'Pretty normal', fr: 'Assez normales', darija: '3adiyin' },
    maxLabel: { en: 'Zero context, total comedy', fr: 'Incompréhensibles mais hilarantes', darija: 'Ma ghadi yfhem walo!' },
  }),
  q(7, 21, 'multi_select', 'humor', 'Check every ridiculous scenario you can totally see us doing together:', 'Coche tous les scénarios improbables dont on serait tout à fait capables :', 'Khtar kol l-hajat l-modhika li nqadro ndirohom bjouj:', {
    choices: [
      opt('lost_walking', 'Walking 20 minutes the wrong way while chatting happily', 'Marcher 20 min dans la mauvaise direction en papotant', 'Ntzlfo f t-triq hna kanhdro'),
      opt('fake_accents', 'Using goofy accents for an entire grocery trip', 'Parler avec des accents drôles au supermarché', 'Nhdro b lahjat modhika f l-marché'),
      opt('rate_dogs', 'Rating every cute cat or dog we pass on the street', 'Noter chaque chat mignon croisé dans la rue', 'Na3tiw noqta l kol qat f z-zanqa'),
      opt('late_snack', 'Making an elaborate snack platter at 1:30 AM', 'Préparer un festin à 1h30 du matin', 'Nwajdo makla m3a 1:30 d l-lil'),
    ],
  }),
  q(7, 22, 'fill_blank', 'humor', 'Complete this funny truth:', 'Complète cette vérité drôle :', 'Kammel had l-haqiqa l-modhika:', {
    blankPrefix: { en: 'If I had to write a warning label for dating me, it would say: Caution,', fr: 'Mon étiquette d’avertissement serait : Attention,', darija: 'Tahdir: Ila bghiti tkon m3aya, radd l-bal mn' },
    blankSuffix: { en: '!', fr: '!', darija: '!' },
  }),
  q(7, 23, 'fill_blank', 'humor', 'Complete this playful prediction:', 'Complète cette prédiction drôle :', 'Kammel had t-tawaqo3:', {
    blankPrefix: { en: 'When we are 70 years old, we will still be arguing playfully about', fr: 'À 70 ans, on se taquinera encore gentiment à propos de', darija: 'Mli nwaslo l 70 3am, baqi ghanbqa ndahko w ntkhasmo 3la' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(7, 24, 'ranking', 'humor', 'Rank these absurd hypothetical awards for our couple:', 'Classe ces trophées absurdes pour notre couple :', 'Ratteb had l-ja2izat l-modhika lina:', {
    choices: [
      opt('snack_thief', 'World Champions of Sharing Dessert Unequally', 'Champions du partage inégal de dessert', 'Abtal qsimat l-halwa'),
      opt('overthinking', 'Golden Medal in Double-Checking Everything', 'Médaille d’or de l’overthinking', 'Midaliya dahabiya f t-tkhmam'),
      opt('late_texts', 'Best 1 AM Voice Note Podcast Duo', 'Meilleur podcast en vocaux à 1h du mat', 'Ahsen podcast f l-vocaux d l-lil'),
      opt('laughter_fits', 'Most Unstoppable Giggles in Public', 'Fous rires incontrôlables en public', 'Da7k bla waqfa f z-zanqa'),
    ],
  }),
  q(7, 25, 'anonymous_guess', 'humor', 'Invent a funny fake title for your partner’s autobiography:', 'Invente un titre drôle pour la biographie de ton partenaire :', 'Khtara3 smiya modhika l ktab hayat charik dyalk:', null),
  q(7, 26, 'open_ended', 'humor', 'What is the funniest misunderstanding or blooper we have ever had together?', 'Quel est le quiproquo ou fou rire le plus mémorable qu’on ait eu ?', 'Chno hiya adhak haja trat lina m3a ba3diyatna?', null, false),

  // ==================== CHAPTER 8: OUR FUTURE (26 questions) ====================
  q(8, 1, 'multiple_choice', 'future', 'Where do you picture us building our primary home base in the next 5–10 years?', 'Où nous imagines-tu vivre principalement dans 5 à 10 ans ?', 'Fin katcheufna saknin mn hna l 5-10 snin?', {
    choices: [
      opt('morocco_city', 'A sunny Moroccan city near family & the coast', 'Une belle ville marocaine proche de la mer et famille', 'Mdina maghribiya qriba mn l-bhar w l-3a2ila'),
      opt('europe_global', 'A vibrant European / international hub for career growth', 'Une métropole internationale pour nos carrières', 'Mdina kbira berraniya l l-khdma w t-tatawor'),
      opt('quiet_town', 'A peaceful scenic town with a garden & slower pace', 'Une ville calme avec jardin et douceur de vivre', 'Blasa had2a b jarda w raha'),
      opt('flexible_two', 'Splitting time between home country and abroad', 'Entre notre pays et l’international', 'Bin l-Maghrib w berra'),
    ],
  }),
  q(8, 2, 'multiple_choice', 'future', 'What matters most to you in our future career balance?', 'Qu’est-ce qui compte le plus dans notre équilibre professionnel futur ?', 'Chno li muhimm ktar f t-tawazon bin l-khdma w l-hyat?', {
    choices: [
      opt('ambitious_both', 'Both chasing bold ambitions & cheering each other on', 'Poursuivre tous les deux de grandes ambitions', 'Bjouj nwaslo l-maratib 3aliya'),
      opt('time_protected', 'Protecting evenings & weekends fiercely for family', 'Protéger nos soirées et week-ends en famille', 'Nahmiw waqt l-3a2ila dima'),
      opt('entrepreneurship', 'Building an independent business or project together', 'Construire un projet ou business ensemble', 'Ndiro machrou3 dyalna bjouj'),
      opt('stability_calm', 'Low-stress stability & meaningful work', 'Stabilité sereine et travail qui a du sens', 'Istiqrar w raha n-nafsiya'),
    ],
  }),
  q(8, 3, 'rating_scale', 'future', 'From 1 to 10, how important is living close to extended family?', 'De 1 à 10, à quel point est-il important d’habiter près de la famille ?', 'Mn 1 l 10, ch7al muhimm nskno qrab mn l-3a2ila?', {
    minLabel: { en: 'Happy anywhere together', fr: 'Heureux partout ensemble', darija: 'Mohim ghir nkono m3a ba3diyatna' },
    maxLabel: { en: 'Close to family is essential', fr: 'Très proche de la famille', darija: 'Qorb l-3a2ila darori' },
  }),
  q(8, 4, 'rating_scale', 'future', 'How eager are you to move or live in a new country at least once in our lives?', 'À quel point aimerais-tu vivre à l’étranger au moins une étape de notre vie ?', 'Ch7al baghi t3ich f chi blad khra chi fatra mn hyatna?', {
    minLabel: { en: 'Prefer rooted at home', fr: 'Je préfère nos racines', darija: 'Kanfaddal bladi' },
    maxLabel: { en: 'Love international chapters!', fr: 'J’adore l’idée d’expatriation !', darija: 'Njarbo bladat khra!' },
  }),
  q(8, 5, 'this_or_that', 'future', 'Modern minimalist apartment with city views or warm sunlit house with a terrace/garden?', 'Appartement moderne avec vue ou maison lumineuse avec jardin/terrasse ?', 'Appartement 3asriya wla dar b jarda w stah?', {
    choices: [opt('modern_apt', 'Sleek city apartment', 'Appartement moderne', 'Appartement 3asriya'), opt('garden_house', 'House with a sunlit garden', 'Maison avec jardin', 'Dar b jarda')],
  }),
  q(8, 6, 'this_or_that', 'future', 'Hosting big festive family dinners or keeping our home a quiet peaceful sanctuary?', 'Recevoir souvent en grand ou garder notre chez-nous comme un cocon calme ?', 'Dar 3amra b d-dyaf wla dar had2a?', {
    choices: [opt('host_often', 'Warm lively hosting', 'Recevoir avec joie', 'Ndiro l-3aradat'), opt('quiet_sanctuary', 'Calm private sanctuary', 'Cocon paisible', 'Raha w hodo2')],
  }),
  q(8, 7, 'true_false', 'future', 'True or False: I see us actively learning new skills, languages, or hobbies even ten years from now.', 'Vrai ou Faux : Je nous vois encore apprendre de nouvelles passions dans dix ans.', 'Sah wla Ghalat: Hta mn ba3d 10 snin ghanbqaw nt3almo hajat jdad m3a ba3diyatna.', { choices: TRUE_FALSE_OPTIONS }),
  q(8, 8, 'true_false', 'future', 'True or False: I’d love for us to have at least one shared creative or side project together.', 'Vrai ou Faux : J’aimerais qu’on lance un jour un projet créatif ou entrepreneurial ensemble.', 'Sah wla Ghalat: Bghit ndiro chi machrou3 zwin m3a ba3diyatna.', { choices: TRUE_FALSE_OPTIONS }),
  q(8, 9, 'multiple_choice', 'future', 'When we imagine raising a future family or nurturing our home, what atmosphere comes first?', 'Quelle atmosphère veux-tu créer en priorité dans notre futur foyer ?', 'Chno hiya l-ajwa2 li bghitina nkhaliwha f darna l-mostaqbaliya?', {
    choices: [
      opt('laughter_warmth', 'Laughter, open conversations & unconditional warmth', 'Rires, dialogue ouvert et chaleur', 'Da7k, hiwar w dfa'),
      opt('curiosity_travel', 'Curiosity, books, travel & learning', 'Curiosité, livres et découvertes', 'L-3ilm, l-kotob w s-safar'),
      opt('faith_tradition', 'Strong roots, gratitude & family traditions', 'Racines solides, gratitude et traditions', 'L-qiyam, ch-chokr w t-taqalid'),
      opt('calm_stability', 'Calm routines, kindness & zero chaos', 'Sérénité, bienveillance et équilibre', 'L-hodo2 w l-istiqrar'),
    ],
  }),
  q(8, 10, 'multi_select', 'future', 'Select all the milestones you’re most excited to experience together:', 'Coche toutes les étapes futures qui t’enthousiasment le plus :', 'Khtar kol l-ahlam li farhan t3ichhom m3aya:', {
    choices: [
      opt('decorate_home', 'Decorating our first home together', 'Décorer notre premier chez-nous', 'Nfarcho darna l-oula'),
      opt('dream_trips', 'Crossing off dream countries on a map', 'Explorer les pays de nos rêves', 'Nsafro l-bladat l-ahlam'),
      opt('celebrate_wins', 'Celebrating major career & personal milestones', 'Fêter nos réussites pro et perso', 'Nfaho b njahatna'),
      opt('host_holidays', 'Hosting our own Eid / holiday traditions', 'Créer nos traditions de fêtes', 'Ndiro taqalid l-a3yad f darna'),
      opt('grow_old', 'Growing old still holding hands on evening walks', 'Vieillir main dans la main', 'Nkabro w hna chaddin f ba3diyatna'),
    ],
  }),
  q(8, 11, 'ranking', 'future', 'Rank these future priorities from 1st to 4th for the next 3 years:', 'Classe ces priorités pour les 3 prochaines années :', 'Ratteb had l-awlawiyat l 3 snin l-jaya:', {
    choices: [
      opt('career_growth', 'Career momentum & learning', 'Évolution professionnelle', 'Tatawor l-mihani'),
      opt('financial_base', 'Building strong savings & stability', 'Épargne et sécurité financière', 'L-istiqrar l-madi'),
      opt('travel_memories', 'Creating unforgettable memories & trips', 'Voyages et souvenirs', 'S-safar w dikrayat'),
      opt('health_peace', 'Health, fitness & mental peace', 'Santé et sérénité', 'S-saha w rahat l-bal'),
    ],
  }),
  q(8, 12, 'predict_partner', 'future', 'What kind of pet (if any) would I most likely convince us to adopt in the future?', 'Quel animal de compagnie serais-je le plus susceptible de vouloir adopter ?', 'Achmn hayawan momkin nqna3ek nrabiwh f dar?', {
    hasPrediction: true,
    choices: [
      opt('cat', 'A fluffy, slightly spoiled cat', 'Un chat doux et un peu gâté', 'Qat zwin w mfallach'),
      opt('dog', 'A loyal, playful dog', 'Un chien joueur et fidèle', 'Kalb wafi'),
      opt('plants_only', 'Honestly, let’s start with houseplants!', 'Commençons déjà par des plantes !', 'Nabdo b l-nabatat lwel!'),
      opt('birds_fish', 'Birds or a calm aquarium', 'Des oiseaux ou un aquarium zen', 'Tyour wla hout'),
    ],
  }),
  q(8, 13, 'predict_partner', 'future', 'In our future home, which room will I care about designing the most?', 'Dans notre future maison, quelle pièce voudrai-je aménager avec le plus de soin ?', 'F darna l-mostaqbaliya, ina blasa ghadi nhtamm biha ktar?', {
    hasPrediction: true,
    choices: [
      opt('living_room', 'The cozy living room for hosting & movie nights', 'Le salon chaleureux', 'S-salon l-dafi'),
      opt('kitchen', 'The kitchen & dining table', 'La cuisine et la table', 'L-kozina w tabla d l-makla'),
      opt('office_library', 'A calm home office / reading corner', 'Le bureau / coin lecture', 'L-maktab wla blasa d l-qraya'),
      opt('balcony_terrace', 'A sunlit balcony or garden terrace', 'Le balcon ou la terrasse', 'L-balcon wla s-stah'),
    ],
  }),
  q(8, 14, 'whos_more_likely', 'future', 'Who will be the one excitedly saving interior-design inspiration photos?', 'Qui enregistrera le plus d’idées déco pour notre futur chez-nous ?', 'Chkon li ghadi ybqa yjma3 tsawer d t-tathith d dar?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(8, 15, 'whos_more_likely', 'future', 'Who will insist on starting a family photo album or yearly scrapbook?', 'Qui tiendra absolument à faire un album photo de chaque année ?', 'Chkon li ghadi ydir album d tsawer dyal kol 3am?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(8, 16, 'scenario', 'future', 'An amazing career opportunity opens up for one of us in another city for 2 years. How should we approach it?', 'Une superbe opportunité pro s’ouvre dans une autre ville pour 2 ans. Comment l’aborder ?', 'Jat forsa dyal khdma zwina f mdina khra l moddat 3amayn. Kifach ntasrfo?', {
    choices: [
      opt('go_together', 'Plan together so we make the move as a team', 'S’organiser pour y aller en équipe', 'Ntfahmo w nmchiw m3a ba3diyatna'),
      opt('weigh_impact', 'Evaluate career + quality of life side by side calmly', 'Peser carrière et qualité de vie calmement', 'Nhasbo l-ijabiyat w s-salbiyat b hodo2'),
      opt('short_distance', 'Support it temporarily with frequent visits if needed', 'Soutenir temporairement avec visites régulières', 'Nwaqfo m3a ba3diyatna b ziyarat dima'),
      opt('prioritize_together', 'Seek solutions where neither feels left behind', 'Chercher une solution où personne n’est laissé de côté', 'Nlqaw hall li yradiyna bjouj'),
    ],
  }),
  q(8, 17, 'emoji_reaction', 'future', 'When you picture us 10 years from today, what emotion hits first?', 'En nous imaginant dans 10 ans, quelle émotion te vient en premier ?', 'Mli katkhaylna mn ba3d 10 snin, chno awel ihsas?', {
    choices: [
      opt('peaceful_pride', 'Deep pride & gratitude', 'Fierté et gratitude', 'Fakhr w chokr', '🥹'),
      opt('excited', 'Excited for all the adventures', 'Excité par nos aventures', 'Hamas l-mostaqbal', '🚀'),
      opt('cozy_safe', 'Warm, anchored & peaceful', 'Chaleur et sérénité', 'Aman w raha', '🏡'),
      opt('love_deeper', 'Still deeply in love like day one', 'Toujours aussi amoureux', 'Hob akbar mn l-awel', '❤️'),
    ],
  }),
  q(8, 18, 'fill_blank', 'future', 'Complete this vision:', 'Complète cette vision :', 'Kammel had r-ro2ya:', {
    blankPrefix: { en: 'Five years from now, I hope a regular Saturday morning for us looks like', fr: 'Dans cinq ans, j’espère qu’un samedi matin normal pour nous ressemblera à', darija: 'Mn hna l 5 snin, kantmanna nhar s-sabt f s-sbah dyalna ykon bhal' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(8, 19, 'fill_blank', 'future', 'Complete this goal:', 'Complète cet objectif :', 'Kammel had l-hadaf:', {
    blankPrefix: { en: 'One dream I definitely want to cheer you on to achieve is', fr: 'Un rêve que je veux absolument t’aider à réaliser est', darija: 'Wahd l-hlam li bghit nchaj3ek hta t-haqqo howa' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(8, 20, 'multiple_choice', 'future', 'How should we celebrate our anniversaries in the years ahead?', 'Comment aimerais-tu fêter nos anniversaires de couple ?', 'Kifach bghitina nhtaflo b dikra dyalna kol 3am?', {
    choices: [
      opt('new_city', 'A weekend trip to a new city or seaside spot', 'Un week-end dans un nouvel endroit', 'Safar sghir l blasa jdida'),
      opt('letters_dinner', 'Exchanging letters over an intimate candlelit dinner', 'Échanger des lettres lors d’un dîner intime', 'Nktbo briyat w ndiro 3cha romansi'),
      opt('recreate_first', 'Revisiting a favorite spot & taking a yearly photo', 'Refaire une photo souvenir au même endroit', 'Nakhdo taswira sanawiya'),
      opt('surprise_turns', 'Taking turns surprising each other every year', 'Se surprendre à tour de rôle chaque année', 'Kol 3am wahed yfaja2 l-akhor'),
    ],
  }),
  q(8, 21, 'true_false', 'future', 'True or False: I want us to check in on our dreams and goals together once a year.', 'Vrai ou Faux : Je veux qu’on fasse le point sur nos rêves ensemble une fois par an.', 'Sah wla Ghalat: Zwin nraj3o ahlamna m3a ba3diyatna kol 3am.', { choices: TRUE_FALSE_OPTIONS }),
  q(8, 22, 'rating_scale', 'future', 'From 1 to 10, how optimistic do you feel about the future we can build together?', 'De 1 à 10, à quel point es-tu optimiste pour notre avenir à deux ?', 'Mn 1 l 10, ch7al mtf2al b l-mostaqbal dyalna?', {
    minLabel: { en: 'Cautious', fr: 'Prudent', darija: 'Hadir' },
    maxLabel: { en: 'Overflowing with hope', fr: 'Plein d’espoir', darija: 'Mtf2al bzzaf!' },
  }),
  q(8, 23, 'anonymous_guess', 'future', 'Write one personal dream for our future that you haven’t talked about much yet:', 'Écris un rêve pour notre avenir dont tu n’as pas encore beaucoup parlé :', 'Kteb wahd l-hlam d l-mostaqbal mazal ma hdartich 3lih bzzaf:', null),
  q(8, 24, 'open_ended', 'future', 'What kind of partner do you hope to be for the other person five years from now?', 'Quel genre de partenaire espères-tu être pour l’autre dans cinq ans ?', 'Kifach katmanna tkoun m3a charik dyalk mn ba3d 5 snin?', null),
  q(8, 25, 'open_ended', 'future', 'What is one fear about the future that feels much smaller when we face it as a team?', 'Quelle inquiétude face à l’avenir te semble beaucoup plus petite quand on est en équipe ?', 'Chno wahd l-khawf mn l-mostaqbal kayssghar mli kankono yedd f yedd?', null, false),
  q(8, 26, 'multiple_choice', 'future', 'When we retire one day, what is our vibe?', 'Quand nous serons plus âgés, quel sera notre style de couple ?', 'Mli nkbro m3a ba3diyatna, kifach ghanbano?', {
    choices: [
      opt('travel_grandparents', 'Stylish globe-trotting couple sipping tea in cafés', 'Couple élégant qui voyage et prend le thé en terrasse', 'Kansafro w ncharbo atay f l-qahawi'),
      opt('garden_cooks', 'Tending a sunny garden and spoiling everyone with good food', 'Jardin ensoleillé et grands repas conviviaux', 'Jarda w makla bnina l-3a2ila'),
      opt('teasing_always', 'Still cracking inside jokes like teenagers', 'Toujours en train de rire comme à 20 ans', 'Baqi kandahko bhal ch-chabab'),
      opt('peaceful_readers', 'Peaceful home library by the sea', 'Maison paisible près de la mer', 'Dar had2a hda l-bhar'),
    ],
  }),

  // ==================== CHAPTER 9: DIFFICULT SITUATIONS (26 questions) ====================
  q(9, 1, 'scenario', 'communication', 'We have a misunderstanding over text because tone got misread. What is your ideal next step?', 'Un malentendu éclate par message à cause du ton mal interprété. Quelle est ta réaction idéale ?', 'Tra chi so2 tafahom f l-misajat hit l-osloba ma tfhemch. Chno ahsen hall?', {
    choices: [
      opt('call_immediately', 'Switch to a calm 2-minute phone call right away', 'Passer à un appel calme de 2 minutes', 'N3ayto f tilifon w nfahmo b hodo2'),
      opt('clarify_kindly', 'Say “I think we misread each other, I care about you”', 'Dire gentiment qu’on s’est mal compris', 'Nwadho b l-latafa anna ghir ma tfahmnach'),
      opt('breathe_first', 'Take 10 minutes to breathe so nothing sharp is typed', 'Respirer 10 minutes pour éviter les mots durs', 'Nhedno 10 dqayeq bach ma ngoloch klam qaseh'),
      opt('meet_in_person', 'Save serious talks for when we can see each other', 'Garder les vraies discussions en face à face', 'Nhdro fihom mli ntlaqaw'),
    ],
  }),
  q(9, 2, 'scenario', 'emotional', 'One of us is exhausted and snappy after an awful workday. What helps most?', 'L’un de nous est épuisé et irritable après une journée difficile. Qu’est-ce qui aide le plus ?', 'Wahed fina 3yan w mtwatar mn ba3d nhar s3ib. Chno kay3awen?', {
    choices: [
      opt('gentle_grace', 'Don’t take it personally; offer tea, food & calm space', 'Ne pas le prendre personnellement et offrir du calme', 'Ma nakhdhach b hassasiya w na3tiw raha'),
      opt('quiet_hug', 'Ask “Do you want to vent, be distracted, or rest?”', 'Demander : « Tu veux parler, rire ou te reposer ? »', 'Nswelo: bghiti tahki wla trtah?'),
      opt('fix_chores', 'Quietly handle dinner or logistics for the evening', 'Gérer le dîner ou les tâches du soir sans bruit', 'Ntkallaf b l-3cha bla sda3'),
      opt('revisit_later', 'Agree to talk calmly tomorrow if anything hurt feelings', 'En reparler doucement le lendemain si besoin', 'Nhdro ghadda b hodo2 ila bqa chi haja'),
    ],
  }),
  q(9, 3, 'scenario', 'communication', 'During a disagreement, what habit makes you shut down or feel unheard?', 'Pendant un désaccord, qu’est-ce qui te braque ou te donne l’impression de ne pas être écouté ?', 'Waqt l-khilaf, chno l-haja li katkhalik tskot wla thass rassek ma msmou3ch?', {
    choices: [
      opt('interrupting', 'Being interrupted before finishing my thought', 'Être coupé avant de finir ma phrase', 'T-tqati3 f l-hadra'),
      opt('silent_wall', 'Cold silence or walking away without saying when we’ll talk', 'Le silence froid sans explication', 'S-sakout l-bared bla wa3d b l-hiwar'),
      opt('raising_voice', 'Raised voices or harsh sarcasm', 'Hausser le ton ou l’ironie blessante', 'R-raf3 d s-sawt'),
      opt('bringing_past', 'Bringing up unrelated past mistakes', 'Ressortir d’anciennes erreurs hors sujet', 'Tjbad l-madi'),
    ],
  }),
  q(9, 4, 'scenario', 'values', 'We strongly disagree on an important decision (travel timing, budget, or family event). How do we resolve it?', 'On n’est pas d’accord sur une décision importante. Comment trouver l’issue ?', 'Ma ttafaqnach 3la chi qarar muhimm. Kifach nhalloh?', {
    choices: [
      opt('compromise_both', 'Find a middle path where both feel respected', 'Trouver un compromis juste pour les deux', 'Nlqaw hall wassat yradiyna bjouj'),
      opt('who_cares_more', 'See who feels most strongly about this specific one', 'Voir pour qui c’est le plus important cette fois', 'Chkon li kat3ni lih had l-haja ktar'),
      opt('sleep_on_it', 'Sleep on it and revisit with fresh minds', 'Dormir dessus et en reparler à tête reposée', 'N3sso w n3awdo nhdro ghadda'),
      opt('write_pros', 'List both perspectives calmly side by side', 'Comparer nos deux points de vue calmement', 'Nktbo l-ijabiyat w s-salbiyat b hodo2'),
    ],
  }),
  q(9, 5, 'this_or_that', 'communication', 'Prefer resolving tension before sleeping or taking the night to cool off and talk kindly in the morning?', 'Régler un conflit avant de dormir ou dormir dessus pour parler sereinement le matin ?', 'Nhallo l-mochkil qbel n-n3as wla htal s-sbah b hodo2?', {
    choices: [opt('before_sleep', 'At least make peace before sleep', 'S’apaiser avant de dormir', 'Ntasalho qbel n-n3as'), opt('morning_fresh', 'Sleep and talk calmly at breakfast', 'Reposer les esprits et parler le matin', 'N3sso w nhdro f s-sbah')],
  }),
  q(9, 6, 'this_or_that', 'emotional', 'When you make a mistake, is it harder to admit it quickly or easier to apologize right away?', 'Quand tu fais une erreur, tu t’excuses vite ou ça te demande du recul ?', 'Mli kadir ghalat, sahal t3taref dghya wla khasak waqt?', {
    choices: [opt('quick_sorry', 'Own it quickly & apologize', 'Reconnaître et m’excuser vite', 'Kan3taref dghya'), opt('need_moment', 'Need a moment to swallow pride', 'Besoin d’un petit moment de recul', 'Khasni chwiya d l-waqt')],
  }),
  q(9, 7, 'true_false', 'communication', 'True or False: Even when I’m upset, knowing my partner is on my team (not against me) calms me down fast.', 'Vrai ou Faux : Même fâché, sentir que mon partenaire est dans mon équipe m’apaise vite.', 'Sah wla Ghalat: Hta mli kankon mqallaq, mli kanhass annak m3aya machi daddi kanhda dghya.', { choices: TRUE_FALSE_OPTIONS }),
  q(9, 8, 'true_false', 'emotional', 'True or False: Sometimes I just need reassurance (“we’re okay”) before we even solve the details.', 'Vrai ou Faux : Parfois j’ai juste besoin d’être rassuré (« on va bien ») avant de résoudre les détails.', 'Sah wla Ghalat: Chi marrat kanhtaj ghir t-tam2ina ("hna mzyanin") qbel ma nhallo t-tafasil.', { choices: TRUE_FALSE_OPTIONS }),
  q(9, 9, 'true_false', 'communication', 'True or False: Both of us can have valid feelings at the exact same time, even when we see a situation differently.', 'Vrai ou Faux : On peut tous les deux avoir des ressentis valides en même temps, même avec des avis différents.', 'Sah wla Ghalat: Bjouj bina nqadro nkono 3la haqq f ihsasna wakha ikhtalfo ara2na.', { choices: TRUE_FALSE_OPTIONS }),
  q(9, 10, 'rating_scale', 'communication', 'From 1 to 10, how calm do you stay during tough conversations?', 'De 1 à 10, quel est ton niveau de calme dans les conversations difficiles ?', 'Mn 1 l 10, ch7al katbqa hada2 f l-hiwarat s-s3iba?', {
    minLabel: { en: 'Emotions run high', fr: 'Émotions intenses', darija: 'L-ihsas kayghlab' },
    maxLabel: { en: 'Calm & grounded', fr: 'Calme et posé', darija: 'Hada2 w razin' },
  }),
  q(9, 11, 'rating_scale', 'emotional', 'When life gets overwhelmingly busy for 2 weeks straight, how easily do you stay connected?', 'Pendant deux semaines très chargées, arrives-tu facilement à garder le lien ?', 'F jouj simanat 3amrin b l-khdma, ch7al sahal tbqa mtwassel?', {
    minLabel: { en: 'I accidentally tunnel-vision', fr: 'Je m’enferme dans le travail', darija: 'Kanrakkaz ghir 3la l-khdma' },
    maxLabel: { en: 'Still send daily warmth', fr: 'Je garde le lien chaque jour', darija: 'Dima kanbqa mtwassel' },
  }),
  q(9, 12, 'multi_select', 'communication', 'Pick the "fight-fair" rules you want us to always honor:', 'Choisis les règles d’or à toujours respecter lors d’un désaccord :', 'Khtar l-qawa3id li khasna dima nhtarmohom waqt l-khilaf:', {
    choices: [
      opt('no_insults', 'Zero name-calling or hurtful labels', 'Zéro insulte ou mot blessant', 'La sban la klam jareh'),
      opt('pause_ok', 'Either person can ask for a 15-min pause with a promise to return', 'Droit à une pause de 15 min avant de reprendre', 'Haqq f istiraha d 15 dqiqa'),
      opt('us_vs_problem', 'It’s Idriss & Imane vs. the problem, never vs. each other', 'Nous deux contre le problème, jamais l’un contre l’autre', 'Hna bjouj dadd l-mochkil machi dadd ba3diyatna'),
      opt('listen_repeat', 'Listen to understand, not just to reply', 'Écouter pour comprendre, pas juste pour répondre', 'Nsma3o bach nfahmo machi bach nrado'),
      opt('hug_after', 'End with reassurance and affection', 'Terminer par un geste d’apaisement', 'Nkhatmo b t-tam2ina w l-hanan'),
    ],
  }),
  q(9, 13, 'predict_partner', 'communication', 'When I go quiet during a tense moment, what am I usually doing inside?', 'Quand je deviens silencieux dans un moment tendu, que se passe-t-il en moi ?', 'Mli kanskot f chi lahda s3iba, chno kaykoun f dakhli?', {
    hasPrediction: true,
    choices: [
      opt('processing', 'Processing my thoughts so I don’t say something unfair', 'Je réfléchis pour ne rien dire de blessant', 'Kanrakkaz bach ma ngolch chi haja khayba'),
      opt('overwhelmed', 'Feeling overwhelmed and needing a moment to breathe', 'Je me sens submergé et j’ai besoin d’air', 'Kanhass b daght w khasni nartah'),
      opt('hoping_hug', 'Secretly hoping for a gentle hand or reassurance', 'J’espère secrètement un geste doux', 'Kantsenna chi kalma hanina'),
      opt('analyzing', 'Trying to look at both sides calmly', 'J’essaie de voir les deux côtés', 'Kanchouf mn jihtek w mn jihti'),
    ],
  }),
  q(9, 14, 'predict_partner', 'emotional', 'What is the fastest way for my partner to melt my frustration away?', 'Quelle est la façon la plus rapide de dissiper ma frustration ?', 'Chno hiya asra3 tariqa bach yzoul l-qalaq dyali?', {
    hasPrediction: true,
    choices: [
      opt('sincere_ack', 'Simply saying “I understand why you felt that way”', 'Dire simplement « je comprends ton ressenti »', 'Tgol "fhamtek 3lach hassiti hakka"'),
      opt('soft_humor', 'A gentle, affectionate smile that breaks the tension', 'Un sourire tendre qui détend l’atmosphère', 'Ibtisama hanina katbadal l-jaw'),
      opt('warm_hug', 'Reaching out for a hug or holding my hand', 'Me prendre la main ou dans les bras', 'Tchedd liya f yeddi'),
      opt('clear_plan', 'Agreeing on one simple fix together', 'Se mettre d’accord sur une solution simple', 'Ntfahmo 3la hall basit'),
    ],
  }),
  q(9, 15, 'whos_more_likely', 'communication', 'Who is better at breaking tension with gentle humor after a small tiff?', 'Qui réussit le mieux à détendre l’atmosphère après une petite dispute ?', 'Chkon li kayعرف ylattif l-jaw mn ba3d chi khilaf sghir?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(9, 16, 'whos_more_likely', 'emotional', 'Who worries more when the other person takes a little longer to reply?', 'Qui s’inquiète le plus quand l’autre met du temps à répondre ?', 'Chkon li kaykhaf ktar ila t3atal l-akhor f l-jawab?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(9, 17, 'multiple_choice', 'communication', 'If you realize you hurt your partner’s feelings unintentionally, what makes an apology feel real to you?', 'Quand on blesse l’autre sans le vouloir, qu’est-ce qui rend des excuses vraiment sincères ?', 'Ila jrahti charik dyalk bla qasd, chno li kaykhali l-i3tidar sadiq?', {
    choices: [
      opt('no_buts', 'No “but you also…” — just owning my part', 'Sans « mais toi aussi… », juste reconnaître sa part', 'Bla "walakin hta nta..." — ghir l-i3tiraf'),
      opt('show_understand', 'Explaining what I understand hurt them', 'Montrer qu’on a compris ce qui a blessé', 'Nbayyan anna fhamt chno darrek'),
      opt('action_change', 'Consistent small change afterward', 'Un vrai changement dans l’action ensuite', 'T-taghyir f l-af3al mn ba3d'),
      opt('warmth', 'Warm eye contact and reassurance', 'Un regard sincère et de la tendresse', 'Choufa sadiqa w hanan'),
    ],
  }),
  q(9, 18, 'ranking', 'communication', 'Rank what matters most to you during stressful seasons (exams, work deadlines, family stress):', 'Classe ce qui compte le plus en période de stress intense :', 'Ratteb chno muhimm ktar f waqt daght w l-mas2oliyat:', {
    choices: [
      opt('patience', 'Extra patience & fewer expectations', 'Plus de patience et de souplesse', 'S-sber w t-tafhom'),
      opt('short_checkins', 'Short loving check-ins even when busy', 'Des petits messages doux malgré le rush', 'Misajat qssira fihom l-hob'),
      opt('team_errands', 'Sharing practical errands', 'Se répartir les petites tâches', 'Ntaqasmo l-mas2oliyat'),
      opt('celebrate_end', 'Planning a reward treat once the storm passes', 'Prévoir une petite fête après la tempête', 'Nwa3do ba3diyatna b kharja mn ba3d'),
    ],
  }),
  q(9, 19, 'fill_blank', 'communication', 'Complete this boundary with care:', 'Complète cette phrase avec bienveillance :', 'Kammel had l-jomla b lutf:', {
    blankPrefix: { en: 'When I am overwhelmed, please remember that I am not upset at you; I just need', fr: 'Quand je suis débordé, rappelle-toi que je ne suis pas fâché contre toi ; j’ai juste besoin de', darija: 'Mli kankoun mtwatar, tfakkar anna ma mqallaqch mnnek, khasni ghir' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(9, 20, 'fill_blank', 'emotional', 'Complete this reassurance:', 'Complète cette assurance :', 'Kammel had t-tam2ina:', {
    blankPrefix: { en: 'Even on our hardest days, I will never stop', fr: 'Même dans nos jours les plus difficiles, je n’arrêterai jamais de', darija: 'Hta f as3ab l-ayyam dyalna, 3amri ma nwaqqaf' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(9, 21, 'emoji_reaction', 'communication', 'Which button would be most helpful to have in real life during a tense talk?', 'Quel bouton magique serait le plus utile lors d’une discussion tendue ?', 'Achmn botton sihri ynf3na waqt chi niqach mtwatar?', {
    choices: [
      opt('pause_tea', '5-minute tea & hug reset', 'Pause thé & câlin de 5 min', 'Istiraha d atay w t3niqa', '🍵'),
      opt('rewind', 'Rewind last sentence', 'Rembobiner la dernière phrase', 'Nraja3 akher jomla', '⏪'),
      opt('subtitle_heart', 'Show what my heart actually meant', 'Afficher ce que mon cœur voulait dire', 'Bayyan chno f qalbi b sah', '💬'),
      opt('hug_shield', 'Instant perspective & calm', 'Calme et recul instantané', 'Hodo2 f l-lahda', '🕊️'),
    ],
  }),
  q(9, 22, 'true_false', 'values', 'True or False: Disagreements are normal in strong couples—what matters is how gently we repair afterward.', 'Vrai ou Faux : Les désaccords sont normaux — l’essentiel est la douceur avec laquelle on répare.', 'Sah wla Ghalat: L-khilaf tabi3i, l-mohim howa kifach kanrja3o l-ba3diyatna.', { choices: TRUE_FALSE_OPTIONS }),
  q(9, 23, 'scenario', 'communication', 'Someone outside our relationship makes an insensitive remark about one of us. How should we handle it?', 'Une personne extérieure fait une remarque déplacée sur l’un de nous. Comment réagir ?', 'Chi wahed berrani gal chi hadra naqsa 3la wahed fina. Chno ndiro?', {
    choices: [
      opt('united_front', 'Defend each other warmly in public & debrief privately', 'Faire front uni puis en parler en privé', 'Ndaf3o 3la ba3diyatna dima'),
      opt('calm_boundary', 'Set a polite, firm boundary right away', 'Poser une limite calme et ferme', 'Nhatto hadd b adab'),
      opt('check_partner', 'Check in privately to make sure my partner feels supported', 'Vérifier ensuite que mon partenaire va bien', 'Ntma2an 3la charik dyali'),
      opt('brush_off', 'Don’t let outside noise enter our safe space', 'Ne pas laisser les bruits extérieurs nous atteindre', 'Ma nkhalich klam n-nas ydakhel binatna'),
    ],
  }),
  q(9, 24, 'anonymous_guess', 'communication', 'Share one small thing you wish we did differently when one of us feels stressed:', 'Partage une petite chose que tu aimerais qu’on améliore quand l’un de nous est stressé :', 'Kteb haja bssita bghitina nhessnoha mli ykon wahed fina mtwatar:', null),
  q(9, 25, 'open_ended', 'emotional', 'What helps you feel emotionally safe enough to admit when you’re wrong or scared?', 'Qu’est-ce qui te met assez en confiance pour avouer tes torts ou tes peurs ?', 'Chno li kaykhalik thass b l-aman bach t3taref b ghalat wla khawf?', null),
  q(9, 26, 'open_ended', 'communication', 'Write a short reminder to future-us for the next time we have a silly disagreement.', 'Écris un petit rappel pour notre « nous du futur » lors du prochain petit accroc.', 'Kteb rassala lina mli ntkhasmo chi marra jaya.', null, false),

  // ==================== CHAPTER 10: DEEP CONVERSATIONS (26 questions) ====================
  q(10, 1, 'multiple_choice', 'emotional', 'What does “true happiness” feel like to you in this season of life?', 'À quoi ressemble le « vrai bonheur » pour toi en ce moment ?', 'Chno hiya s-sa3ada l-haqiqiya f nadarek daba?', {
    choices: [
      opt('peace_mind', 'Peace of mind and sleeping without heavy worries', 'La paix de l’esprit et la sérénité', 'Rahat l-bal w n-n3as l-mrih'),
      opt('loved_connected', 'Feeling deeply loved and sharing life with my person', 'Me sentir aimé et partager ma vie avec toi', 'N3ich l-hob m3a l-insan li khtaro qalbi'),
      opt('purpose_growth', 'Growing toward meaningful goals & helping others', 'Évoluer vers des objectifs qui ont du sens', 'Najah w l-khir l n-nas'),
      opt('simple_joys', 'Slow mornings, good health & laughter with loved ones', 'Matins doux, santé et rires en famille', 'S-saha w da7k m3a l-ahbab'),
    ],
  }),
  q(10, 2, 'multiple_choice', 'values', 'How do you define a truly successful life when looking back at age 80?', 'À 80 ans, comment définiras-tu une vie vraiment réussie ?', 'Mli nwaslo l 80 3am, chno howa n-najah l-haqiqi f l-hayat?', {
    choices: [
      opt('how_loved', 'How deeply I loved and made people feel valued', 'À quel point j’ai aimé et pris soin des miens', 'Ch7al habbit w farraht n-nas'),
      opt('lived_true', 'Staying true to my values without losing my soul', 'Être resté fidèle à mes valeurs', 'Bqaat 3la mabadi2i'),
      opt('no_regrets', 'Having tried boldly rather than hiding in fear', 'Avoir osé vivre sans regrets', 'Jarrabt w ma ndemtch'),
      opt('family_legacy', 'Leaving a warm, kind legacy for family', 'Laisser un bel héritage humain et familial', 'Khalit 3a2ila saliha w dikra tayiba'),
    ],
  }),
  q(10, 3, 'rating_scale', 'emotional', 'From 1 to 10, how comfortable are you being completely vulnerable with me?', 'De 1 à 10, à quel point te sens-tu à l’aise d’être vulnérable avec moi ?', 'Mn 1 l 10, ch7al katrtah tahdar m3aya 3la do3fak w ahassisek?', {
    minLabel: { en: 'Still opening up', fr: 'J’apprends à m’ouvrir', darija: 'Chwiya b chwiya' },
    maxLabel: { en: '100% safe & open', fr: '100% en sécurité', darija: 'Mrtah 100%' },
  }),
  q(10, 4, 'rating_scale', 'emotional', 'How much has our relationship helped you grow as an individual?', 'À quel point notre relation t’a aidé à grandir personnellement ?', 'Ch7al 3awnatek had l-3alaqa t-tatawar f chakhsiytek?', {
    minLabel: { en: 'A gentle start', fr: 'Un doux début', darija: 'Bidaya zwina' },
    maxLabel: { en: 'Transformed me for the better', fr: 'Énormément grandi', darija: 'Baddlatni l-ahsen bzzaf!' },
  }),
  q(10, 5, 'this_or_that', 'emotional', 'Be deeply understood by one person or casually admired by a thousand?', 'Être profondément compris par une personne ou admiré de loin par mille ?', 'Yfehmek wahed b 3omq wla y3ajbo bik alf?', {
    choices: [opt('understood_one', 'Deeply understood by one', 'Compris par une seule', 'Yfehmek wahed mn qalbo'), opt('admired_many', 'Admired by many', 'Admiré par beaucoup', 'Y3ajbo bik bzzaf')],
  }),
  q(10, 6, 'this_or_that', 'values', 'Cherish wisdom from past mistakes or wish you could erase past detours?', 'Chérir les leçons du passé ou effacer les détours difficiles ?', 'T3allam mn akhta2 l-madi wla tmhihom?', {
    choices: [opt('keep_lessons', 'Every detour led me here', 'Chaque détour m’a mené ici', 'Kolchi wassalni l hna'), opt('erase_detours', 'Erase a few painful detours', 'Effacer quelques détours', 'Nmsa7 chi fatrat s3iba')],
  }),
  q(10, 7, 'true_false', 'emotional', 'True or False: Love is less about finding perfection and more about choosing each other with patience every day.', 'Vrai ou Faux : L’amour, ce n’est pas la perfection, c’est se choisir avec patience chaque jour.', 'Sah wla Ghalat: L-hob machi l-kamal, howa tkhtar ba3diyatkom kol nhar b sber.', { choices: TRUE_FALSE_OPTIONS }),
  q(10, 8, 'true_false', 'emotional', 'True or False: I sometimes hide my worries so I don’t burden the people I love.', 'Vrai ou Faux : Je cache parfois mes inquiétudes pour ne pas inquiéter ceux que j’aime.', 'Sah wla Ghalat: Chi marrat kankhbi hmomi bach ma nchghalch bali 3lik.', { choices: TRUE_FALSE_OPTIONS }),
  q(10, 9, 'true_false', 'values', 'True or False: I believe we should never stop being curious about how the other person is changing and growing.', 'Vrai ou Faux : On ne devrait jamais cesser d’apprendre à redécouvrir l’autre au fil des années.', 'Sah wla Ghalat: Khasna dima nbqaw nktachfo ba3diyatna hit n-nas kaytbadlo w kaykbro.', { choices: TRUE_FALSE_OPTIONS }),
  q(10, 10, 'multi_select', 'emotional', 'What emotional needs feel most vital to you right now?', 'Quels besoins émotionnels sont les plus essentiels pour toi en ce moment ?', 'Chno homa l-ihtiyajat l-3atifiya l-muhimma 3andek daba?', {
    choices: [
      opt('safety', 'Emotional safety & gentle listening', 'Sécurité émotionnelle et écoute', 'L-aman w s-sma3'),
      opt('playfulness', 'Lighthearted play & laughter', 'Légèreté et rire', 'Da7k w l-farah'),
      opt('encouragement', 'Belief in my dreams', 'Confiance en mes rêves', 'T-tachji3 f ahalami'),
      opt('presence', 'Undivided presence together', 'Présence sincère sans distraction', 'L-hodour l-haqiqi'),
      opt('gratitude', 'Feeling genuinely appreciated', 'Me sentir vraiment apprécié', 'T-taqdir'),
    ],
  }),
  q(10, 11, 'ranking', 'values', 'Rank what creates the deepest sense of intimacy in a relationship:', 'Classe ce qui crée la plus belle complicité dans un couple :', 'Ratteb chno li kayqawi l-qorb bin z-zawjayn ktar:', {
    choices: [
      opt('honesty', 'Radical, kind honesty', 'Honnêteté douce et totale', 'S-saraha b lutf'),
      opt('shared_dreams', 'Dreaming & planning together', 'Rêver et construire ensemble', 'L-ahlam l-mochtaraka'),
      opt('weathering_storms', 'Standing strong through hard weeks', 'Traverser les tempêtes ensemble', 'Nwaqfo m3a ba3diyatna f ch-chadda'),
      opt('daily_kindness', 'Tiny daily kindnesses', 'Petites tendresses du quotidien', 'L-hanan l-yawmi'),
    ],
  }),
  q(10, 12, 'scenario', 'emotional', 'If you feel yourself slowly drifting into burnout or sadness, what early sign should your partner look for?', 'Si tu sens la fatigue morale ou la tristesse approcher, quel petit signe ton partenaire doit-il repérer ?', 'Ila bditi kathass b l-i3ya2 n-nafsi, chno l-3alama li khas charik dyalk ylahedha?', {
    choices: [
      opt('quiet_replies', 'Shorter replies and withdrawing into silence', 'Des réponses plus courtes et du silence', 'S-sakout w l-ajwiba l-qssira'),
      opt('overworking', 'Throwing myself into nonstop work/distractions', 'Me noyer dans le travail ou les écrans', 'Nghraq f l-khdma'),
      opt('irritable', 'Getting unusually impatient over tiny things', 'M’agacer plus vite pour des détails', 'Ntwatar dghya 3la hajat bsita'),
      opt('sleep_shift', 'Sleeping way too much or barely sleeping', 'Dormir beaucoup trop ou presque pas', 'Taghyir f n-n3as'),
    ],
  }),
  q(10, 13, 'predict_partner', 'emotional', 'What is a quiet fear I rarely talk about, even though it motivates me?', 'Quelle peur discrète me motive souvent même si j’en parle rarement ?', 'Chno wahd l-khawf s-sakt li kayhafazni?', {
    hasPrediction: true,
    choices: [
      opt('not_enough', 'Disappointing the people I love most', 'Décevoir ceux que j’aime le plus', 'Nkhayyab d-dhan d li kanbghi'),
      opt('wasted_time', 'Wasting time and not reaching my potential', 'Ne pas réaliser mon plein potentiel', 'Ndayya3 l-waqt bla ma nwsal'),
      opt('losing_peace', 'Losing stability or peace of mind', 'Perdre ma sérénité ou stabilité', 'Nafqad l-istiqrar'),
      opt('being_misunderstood', 'Not being truly understood for who I am', 'Ne pas être compris tel que je suis', 'Ma yfahmonich n-nas'),
    ],
  }),
  q(10, 14, 'predict_partner', 'values', 'Right now, what am I secretly most grateful for in my life?', 'En ce moment, de quoi suis-je le plus reconnaissant dans ma vie ?', 'Daba, 3la ach kanchkor Allah ktar f hyati?', {
    hasPrediction: true,
    choices: [
      opt('health_family', 'My family’s health and warmth', 'La santé et l’amour de ma famille', 'Sahat l-3a2ila'),
      opt('our_bond', 'Having found each other and our bond', 'Nous avoir trouvés et notre lien', 'Anni lqitek f hyati'),
      opt('personal_growth', 'How much I’ve grown through challenges', 'Tout ce que j’ai surmonté et appris', 'N-nodj dyali'),
      opt('peace_opportunities', 'The opportunities ahead of me', 'Les belles opportunités devant moi', 'L-foras li qoddami'),
    ],
  }),
  q(10, 15, 'whos_more_likely', 'emotional', 'Who is more likely to start a 1:00 AM conversation about the meaning of life?', 'Qui lance le plus souvent des discussions philosophiques à 1h du matin ?', 'Chkon li kaybda hadra 3amiqa 3la l-hayat m3a 1 d l-lil?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(10, 16, 'whos_more_likely', 'values', 'Who holds onto regrets longer instead of forgiving themselves?', 'Qui garde ses regrets plus longtemps au lieu de se pardonner ?', 'Chkon li kaybqa yloum rasso ktar?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(10, 17, 'emoji_reaction', 'emotional', 'What does “home” feel like to you right now?', 'À quoi ressemble le sentiment de « chez-soi » pour toi ?', 'Chno kat3ni lik kalmat "dar" w "l-aman" daba?', {
    choices: [
      opt('warm_light', 'Warm golden lantern light', 'Lumière dorée et douce', 'Dfa w nour', '🏮'),
      opt('calm_sea', 'Calm ocean horizon', 'Horizon paisible', 'Bhar hada2', '🌊'),
      opt('embrace', 'Being in your partner’s arms', 'Dans les bras de l’autre', 'F hodn charik dyali', '🫶'),
      opt('blooming', 'A garden steadily blooming', 'Un jardin qui fleurit', 'Jarda katnawer', '🌸'),
    ],
  }),
  q(10, 18, 'fill_blank', 'emotional', 'Complete this heartfelt truth:', 'Complète cette vérité du cœur :', 'Kammel had l-haqiqa:', {
    blankPrefix: { en: 'Love, to me, means', fr: 'Pour moi, l’amour signifie', darija: 'L-hob b nissba liya kay3ni' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(10, 19, 'fill_blank', 'values', 'Complete this gratitude note:', 'Complète ce mot de gratitude :', 'Kammel had ch-chokr:', {
    blankPrefix: { en: 'Thank you for teaching me that', fr: 'Merci de m’avoir appris que', darija: 'Chokran hit 3allamtini anna' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(10, 20, 'multiple_choice', 'emotional', 'Which tough season in your past taught you the most about who you are?', 'Quelle étape exigeante du passé t’a le plus appris sur toi-même ?', 'Chno l-marhala s-s3iba li 3allamtek ktar 3la rassek?', {
    choices: [
      opt('academic_career', 'Pushing through intense academic or career pressure', 'Surmonter une grosse pression d’études ou travail', 'Daght d l-qraya wla l-khdma'),
      opt('independence', 'Learning to stand on my own and trust myself', 'Apprendre l’indépendance et la confiance en soi', 'Ta3allomt n3tamad 3la rassi'),
      opt('letting_go', 'Letting go of people or expectations that weren’t right', 'Lâcher prise sur ce qui ne me correspondait pas', 'Tkhallit 3la hajat ma kanouch lina'),
      opt('family_care', 'Being strong for family when they needed me', 'Être un pilier pour ma famille', 'Waqaſt m3a l-3a2ila'),
    ],
  }),
  q(10, 21, 'anonymous_guess', 'emotional', 'Share one quiet compliment you’ve thought about your partner recently but haven’t said aloud yet:', 'Écris un compliment sincère que tu as pensé récemment sans encore le dire à voix haute :', 'Kteb chi kalma zwina fakkarti fiha 3la charik dyalk w mazal ma qoltihach:', null),
  q(10, 22, 'open_ended', 'emotional', 'What part of yourself do you feel has softened or healed since we met?', 'Quelle part de toi s’est adoucie ou apaisée depuis notre rencontre ?', 'Chno t-tahassan wla r-raha li dakhlat l hyatek mn nhar t3arrafna?', null),
  q(10, 23, 'open_ended', 'emotional', 'What is a fear you would love to conquer together over the next few years?', 'Quelle peur aimerais-tu qu’on surmonte ensemble dans les prochaines années ?', 'Chno wahd l-khawf li bghitina ntaghalbo 3lih m3a ba3diyatna?', null),
  q(10, 24, 'open_ended', 'values', 'If you could freeze one ordinary moment with me forever, which kind of moment would it be?', 'Si tu pouvais figer un moment ordinaire avec moi pour toujours, lequel choisirais-tu ?', 'Ila qdarti thabbas wahd l-lahda 3adiya m3aya l l-abad, achmn lahda tkhtar?', null),
  q(10, 25, 'open_ended', 'emotional', 'What does your heart need most from me right now?', 'De quoi ton cœur a-t-il le plus besoin de ma part en ce moment ?', 'Chno kayhtaj qalbek mnni f had l-fatra?', null, false),
  q(10, 26, 'true_false', 'emotional', 'True or False: Even on quiet, imperfect days, I feel deeply grateful that we are walking this path together.', 'Vrai ou Faux : Même les jours ordinaires ou imparfaits, je suis reconnaissant qu’on avance ensemble.', 'Sah wla Ghalat: Hta f l-ayyam l-3adiya, kanhmed Allah hit m3aya f had t-triq.', { choices: TRUE_FALSE_OPTIONS }),
];
