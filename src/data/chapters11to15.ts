import type { QuestionSeed } from '../types/quiz.ts';
import { opt, q, TRUE_FALSE_OPTIONS, WHOS_MORE_LIKELY_OPTIONS } from './chapters1to5.ts';

export const CHAPTERS_11_TO_15: QuestionSeed[] = [
  // ==================== CHAPTER 11: WOULD YOU RATHER? (26 questions) ====================
  q(11, 1, 'this_or_that', 'lifestyle', 'Would you rather wake up to fresh seaside ocean views every weekend or cozy snowy mountain cabin views?', 'Tu préfères te réveiller face à l’océan chaque week-end ou dans un chalet de montagne sous la neige ?', 'Tfiq qoddam l-bhar kol weekend wla f chalet f j-jbal?', {
    choices: [opt('ocean', 'Seaside ocean breeze', 'Face à l’océan', 'Qoddam l-bhar', '🌊'), opt('snow_cabin', 'Cozy mountain cabin', 'Chalet en montagne', 'Chalet f j-jbal', '🏔️')],
  }),
  q(11, 2, 'this_or_that', 'emotional', 'Would you rather relive our very first date in slow motion or skip ahead to see one magical day of us 25 years from now?', 'Tu préfères revivre notre premier rendez-vous ou voir une journée magique de nous dans 25 ans ?', 'T3awed t3ich awel khrija dyalna wla tchouf nhar wahd mn hyatna ba3d 25 3am?', {
    choices: [opt('relive_first', 'Relive our beginning', 'Revivre nos débuts', 'N3awed awel nhar', '🎞️'), opt('peek_future', 'Peek 25 years ahead', 'Voir dans 25 ans', 'Nchouf ba3d 25 3am', '🔮')],
  }),
  q(11, 3, 'this_or_that', 'humor', 'Would you rather cook every meal together forever or never have to wash a single dish again?', 'Cuisiner chaque repas ensemble pour toujours ou ne plus jamais faire la vaisselle ?', 'Ntybo dima m3a ba3diyatna wla ma n3amerna nghaslo l-ma3en?', {
    choices: [opt('cook_together', 'Cook together forever', 'Cuisiner à deux toujours', 'Ntybo m3a ba3diyatna', '🍳'), opt('no_dishes', 'Zero dishes ever again', 'Zéro vaisselle à vie', 'Ma nghaslouch l-ma3en', '🫧')],
  }),
  q(11, 4, 'this_or_that', 'emotional', 'Would you rather receive a surprise plane ticket with 2 hours’ notice or plan every detail together for 3 months?', 'Recevoir un billet d’avion surprise 2h avant ou tout planifier ensemble pendant 3 mois ?', 'Takhod biya d tiyara 3la ghafla wla nkhatto 3 chhor qbel?', {
    choices: [opt('surprise_flight', '2-hour surprise takeoff!', 'Départ surprise en 2h !', 'Safar 3la ghafla!', '✈️'), opt('plan_3months', '3 months of joyful planning', '3 mois de préparation complice', 'Takhtit m3a ba3diyatna', '🗺️')],
  }),
  q(11, 5, 'this_or_that', 'humor', 'Would you rather have a personal chef for weekdays or a private chauffeur for every road trip?', 'Avoir un chef privé en semaine ou un chauffeur privé pour chaque voyage ?', 'Tabbakh khass f l-simana wla chifor f s-safar?', {
    choices: [opt('chef', 'Weekday private chef', 'Chef privé en semaine', 'Tabbakh khass', '🍽️'), opt('chauffeur', 'Road-trip chauffeur', 'Chauffeur en voyage', 'Chifor f safar', '🚘')],
  }),
  q(11, 6, 'this_or_that', 'communication', 'Would you rather be able to read each other’s minds for 1 hour a week or pause time together for 1 hour a day?', 'Lire dans nos pensées 1h par semaine ou mettre le monde sur pause 1h par jour ?', 'T3raf afkar l-akhor sa3a f simana wla twaqqaf z-zaman sa3a f nhar?', {
    choices: [opt('read_minds', '1h mind reading / week', 'Lire nos pensées 1h/sem', 'Qira2at l-afkar', '🧠'), opt('pause_time', '1h paused time / day', 'Mettre le temps en pause 1h/jour', 'Twaqqaf z-zaman', '⏳')],
  }),
  q(11, 7, 'this_or_that', 'lifestyle', 'Would you rather have unlimited free flights for life or a dream home fully paid off tomorrow?', 'Vols gratuits illimités à vie ou la maison de nos rêves payée dès demain ?', 'Tiyara fabor toul l-hayat wla dar l-ahlam khalssa ghadda?', {
    choices: [opt('free_flights', 'Unlimited flights for life', 'Vols illimités à vie', 'Safar fabor toul l-3omr', '🛫'), opt('dream_home', 'Dream home paid off', 'Maison de rêve payée', 'Dar l-ahlam', '🏡')],
  }),
  q(11, 8, 'this_or_that', 'humor', 'Would you rather only eat sweet foods for a month or only savory foods for a month?', 'Manger uniquement sucré pendant 1 mois ou uniquement salé pendant 1 mois ?', 'Takol ghir l-hlo chhar kaml wla ghir l-malah chhar kaml?', {
    choices: [opt('only_sweet', 'Sweet for a month', 'Uniquement sucré', 'Ghir l-hlo', '🍓'), opt('only_savory', 'Savory for a month', 'Uniquement salé', 'Ghir l-malah', '🍕')],
  }),
  q(11, 9, 'this_or_that', 'emotional', 'Would you rather write each other a letter every single month or record a 5-minute video diary each year?', 'S’écrire une lettre chaque mois ou filmer un journal vidéo de 5 min chaque année ?', 'Nktbo briya kol chhar wla nssajlo video kol 3am?', {
    choices: [opt('monthly_letter', 'Monthly love letters', 'Lettres chaque mois', 'Briya kol chhar', '✉️'), opt('yearly_video', 'Yearly video capsule', 'Capsule vidéo annuelle', 'Video kol 3am', '🎥')],
  }),
  q(11, 10, 'this_or_that', 'lifestyle', 'Would you rather celebrate New Year’s Eve on a quiet rooftop with lanterns or in a dazzling big city square?', 'Fêter le Nouvel An sur un toit paisible ou au cœur d’une grande place illuminée ?', 'Ra2s l-3am f stah hada2 wla f saha kbira 3amra nass?', {
    choices: [opt('rooftop', 'Quiet lantern rooftop', 'Toit paisible aux lanternes', 'Stah hada2', '🏮'), opt('city_square', 'Fireworks in a bustling square', 'Grande place festive', 'Saha kbira', '🎆')],
  }),
  q(11, 11, 'this_or_that', 'humor', 'Would you rather swap wardrobes for a day or swap phones’ playlists for a week?', 'Échanger nos garde-robes un jour ou nos playlists pendant une semaine ?', 'Nbaddlo l-hwayej nhar wla l-mousiqa simana?', {
    choices: [opt('wardrobes', 'Swap outfits for a day', 'Échanger nos tenues', 'Nbaddlo l-hwayej', '🧥'), opt('playlists', 'Swap playlists for a week', 'Échanger nos playlists', 'Nbaddlo l-aghani', '🎵')],
  }),
  q(11, 12, 'this_or_that', 'future', 'Would you rather learn a brand-new language together or master a sport/craft together (like pottery or tennis)?', 'Apprendre une nouvelle langue ensemble ou maîtriser une activité manuelle/sportive à deux ?', 'Nt3allmo logha jdida wla riyada/fann m3a ba3diyatna?', {
    choices: [opt('language', 'New language together', 'Nouvelle langue à deux', 'Logha jdida', '🗣️'), opt('sport_craft', 'New sport or craft together', 'Sport ou artisanat à deux', 'Riyada wla fann', '🏺')],
  }),
  q(11, 13, 'this_or_that', 'lifestyle', 'Would you rather have a home with an amazing library/cinema room or a home with an outdoor kitchen & garden?', 'Avoir une salle cinéma-bibliothèque ou un grand jardin avec cuisine extérieure ?', 'Bit d l-aflam w l-kotob wla jarda kbira?', {
    choices: [opt('cinema_lib', 'Library & cinema room', 'Bibliothèque & cinéma', 'Cinema w kotob', '🎬'), opt('garden_kitchen', 'Garden & outdoor dining', 'Jardin & cuisine extérieure', 'Jarda w makla f t-tabi3a', '🌳')],
  }),
  q(11, 14, 'this_or_that', 'emotional', 'Would you rather know the exact date we’ll reach our biggest dream or enjoy the surprise as it unfolds?', 'Connaître la date exacte de notre plus grand rêve ou garder la magie de la surprise ?', 'T3raf nhar li ghadi ythaqaq fih akbar hlam wla tkhaliwha mofaja2a?', {
    choices: [opt('know_date', 'Know the exact date', 'Connaître la date', 'N3raf t-tarikh', '📅'), opt('keep_magic', 'Keep the magic surprise', 'Garder la surprise', 'Nbqa mofaja2a', '✨')],
  }),
  q(11, 15, 'this_or_that', 'humor', 'Would you rather accidentally send a cheesy love text to your boss or trip gently in front of a crowded café?', 'Envoyer un message trop mignon à ton patron par erreur ou trébucher devant un café plein ?', 'Tsifet misaj d l-hob l modir b l-ghalat wla t3athar qoddam qahwa 3amra?', {
    choices: [opt('text_boss', 'Cheesy text to boss!', 'Message mignon au boss !', 'Misaj l modir!', '📱'), opt('trip_cafe', 'Graceful trip at the café', 'Petit trébuchement au café', 'N3athar f l-qahwa', '☕')],
  }),
  q(11, 16, 'multiple_choice', 'humor', 'If we won an all-expenses-paid mystery weekend starting tonight, which surprise door would you pick?', 'Si on gagnait un week-end mystère tous frais payés ce soir, quelle porte ouvrirais-tu ?', 'Ila rbahna weekend fabor l-lila, achmn bab tkhtar?', {
    choices: [
      opt('desert_stars', 'Desert camp under a million stars', 'Bivouac dans le désert sous les étoiles', 'S-sahra taht n-njom'),
      opt('coastal_riad', 'Historic coastal riad with sea breeze', 'Riad historique face à l’océan', 'Riyad hda l-bhar'),
      opt('european_art', 'Cozy European city with cafés & museums', 'Escapade européenne cafés et musées', 'Mdina oroppiya zwina'),
      opt('mountain_spa', 'Mountain retreat with warm tea & fireplace', 'Refuge en montagne avec cheminée', 'J-jbal w l-3afya dafya'),
    ],
  }),
  q(11, 17, 'true_false', 'humor', 'True or False: In a high-stakes trivia game about each other, we would crush every other couple in the room.', 'Vrai ou Faux : Dans un quiz sur notre couple, on écraserait tous les autres duos de la salle.', 'Sah wla Ghalat: F chi mosabaqa 3la ba3diyatna ghanrebho kolchi.', { choices: TRUE_FALSE_OPTIONS }),
  q(11, 18, 'true_false', 'emotional', 'True or False: Even on a tiny budget, we could turn a grocery-store picnic into an unforgettable date.', 'Vrai ou Faux : Même avec un tout petit budget, on transformerait un simple pique-nique en date inoubliable.', 'Sah wla Ghalat: Hta b mizaniya bssita nqadro ndiro ahsen kharja.', { choices: TRUE_FALSE_OPTIONS }),
  q(11, 19, 'predict_partner', 'lifestyle', 'Would my partner rather spend 3 hours wandering an ancient medina/market or 3 hours relaxing by a quiet pool?', 'Ton partenaire préférerait flâner 3h dans une médina/marché ou se détendre 3h au bord d’une piscine ?', 'Chno yfeddel charik dyalk: 3 swaya f l-mdina l-qdima wla 3 swaya d raha hda la piscine?', {
    hasPrediction: true,
    choices: [
      opt('medina', 'Wandering markets & hidden alleys', 'Flâner dans la médina et ruelles', 'Tassarya f l-mdina l-qdima'),
      opt('pool', 'Relaxing peacefully by the pool/sea', 'Se détendre paisiblement au calme', 'Raha hda l-ma'),
    ],
  }),
  q(11, 20, 'predict_partner', 'humor', 'Would my partner rather give up coffee/tea for a month or give up social media for a month?', 'Ton partenaire préférerait arrêter le thé/café 1 mois ou les réseaux sociaux 1 mois ?', 'Chno ashal l charik dyalk: yhbas atay/qahwa chhar wla social media chhar?', {
    hasPrediction: true,
    choices: [
      opt('giveup_drinks', 'Give up coffee/tea for a month', 'Arrêter café/thé 1 mois', 'Yhbas qahwa/atay'),
      opt('giveup_social', 'Give up social media for a month', 'Arrêter les réseaux 1 mois', 'Yhbas social media'),
    ],
  }),
  q(11, 21, 'whos_more_likely', 'humor', 'Who would say “yes” first to a totally spontaneous midnight snack run?', 'Qui dirait « oui » en premier pour aller chercher un snack à minuit ?', 'Chkon li ghadi ywafq lwel 3la khrija l l-makla f nass l-lil?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(11, 22, 'rating_scale', 'humor', 'How decisive are you when facing tough "Would You Rather" questions (1 to 10)?', 'De 1 à 10, à quel point tranches-tu vite dans les dilemmes « Tu préfères » ?', 'Mn 1 l 10, ch7al dghya katakhtar f had l-as2ila?', {
    minLabel: { en: 'I want both!', fr: 'Je veux les deux !', darija: 'Bghithom bjouj!' },
    maxLabel: { en: 'Instant instinct', fr: 'Choix instantané', darija: 'Kanfakar f thaniya' },
  }),
  q(11, 23, 'fill_blank', 'humor', 'Complete this fun dilemma:', 'Complète ce dilemme amusant :', 'Kammel had s-so2al l-modhik:', {
    blankPrefix: { en: 'I would trade almost anything to avoid ever having to', fr: 'Je donnerais presque tout pour éviter d’avoir à', darija: 'N3ti kolchi ghir bach ma ndirch' },
    blankSuffix: { en: 'with you.', fr: 'avec toi.', darija: 'm3ak.' },
  }),
  q(11, 24, 'multi_select', 'lifestyle', 'Pick every spontaneous adventure you’d say YES to this month:', 'Coche toutes les aventures spontanées auxquelles tu dirais OUI ce mois-ci :', 'Khtar kol l-moghamarat li tgol lihom AH had ch-chhar:', {
    choices: [
      opt('sunrise_walk', '5:30 AM sunrise walk & bakery stop', 'Balade au lever du soleil + boulangerie', 'Khrija m3a choroq chams'),
      opt('cook_blind', 'Cooking a recipe from a country neither of us visited', 'Cuisiner une recette d’un pays inconnu', 'Ntybo akla mn blad jdida'),
      opt('no_phone_day', '24-hour phone-free weekend day together', '24h sans téléphone à deux', 'Nhar bla tilifonat'),
      opt('sunset_picnic', 'Improvised trunk/beach picnic at dusk', 'Pique-nique improvisé au coucher du soleil', 'Piknik 3la ghafla f l-maghrib'),
    ],
  }),
  q(11, 25, 'anonymous_guess', 'humor', 'Create a hilarious "Would You Rather" question specifically for your partner:', 'Invente une question « Tu préfères » drôle pour ton partenaire :', 'Kteb so2al modhik d "Wach Tfeddel" khass b charik dyalk:', null),
  q(11, 26, 'open_ended', 'emotional', 'If we had a whole day where anything was possible and money didn’t matter, walk me through morning to night.', 'Si on avait une journée entière sans aucune limite de budget, décris-la du matin au soir.', 'Ila kan 3andna nhar kaml bla hodod, ahki liya kifach ndawzoh mn s-sbah htal l-lil.', null, false),

  // ==================== CHAPTER 12: GUESS YOUR PARTNER (26 questions) ====================
  q(12, 1, 'predict_partner', 'personality', 'If my partner wins a free afternoon with zero chores, what do they do first?', 'Si ton partenaire gagne un après-midi libre imprévu, que fait-il en premier ?', 'Ila rbah charik dyalk 3chiya khawya, chno ghadi ydir lwel?', {
    hasPrediction: true,
    choices: [
      opt('nap_scroll', 'Cozy rest, nap or favorite series', 'Sieste douce ou série préférée', 'Raha w n3issa wla mosalsal'),
      opt('cafe_outing', 'Go grab a good coffee & walk around', 'Sortir prendre un bon café et marcher', 'Qahwa w tamchiya'),
      opt('hobby_learn', 'Dive into a hobby or creative idea', 'Se plonger dans une passion', 'Hiwaya wla fikra jdida'),
      opt('call_friends', 'Plan something fun with us or close friends', 'Prévoir une sortie avec nous ou ses proches', 'Ykhroj m3ana wla m3a s-shab'),
    ],
  }),
  q(12, 2, 'predict_partner', 'humor', 'If our waiter brings the wrong dish at a restaurant, what does my partner do?', 'Si le serveur apporte le mauvais plat au restaurant, comment réagit ton partenaire ?', 'Ila jab l-garçon makla ghalta f l-mat3am, kifach ghadi ytsarraf?', {
    hasPrediction: true,
    choices: [
      opt('polite_swap', 'Politely ask to swap it with a warm smile', 'Demander poliment de changer avec le sourire', 'Yatlab b adab ybaddalha'),
      opt('eat_anyway', '“It’s totally fine, this looks good too!” and eat it', '« Pas grave, ça a l’air bon aussi ! » et le manger', 'Yakolha w ygol ma kayn mochkil'),
      opt('ask_partner_switch', 'Ask me to handle the polite conversation', 'Me demander gentiment de gérer avec le serveur', 'Ygol liya hdar nta m3ah'),
      opt('share_laugh', 'Joke about it and split whatever looks tastier', 'En rire et partager les assiettes', 'Ydhak w ntaqasmo'),
    ],
  }),
  q(12, 3, 'predict_partner', 'emotional', 'When my partner receives heartfelt praise in front of others, how do they react?', 'Quand ton partenaire reçoit un grand compliment devant des gens, comment réagit-il ?', 'Mli chi wahed kaymdah charik dyalk qoddam n-nas, kifach kaytsarraf?', {
    hasPrediction: true,
    choices: [
      opt('blush_deflect', 'Blush slightly and deflect modestly', 'Rougir un peu et minimiser modestement', 'Kayhcham w ygol ghir chwiya'),
      opt('warm_thank', 'Smile warmly and say a gracious “thank you”', 'Sourire chaleureusement et remercier simplement', 'Kaybtasam w ychkor b tawado3'),
      opt('credit_team', 'Share credit immediately with the team/family', 'Partager le mérite avec les autres', 'Kaychkor li 3awnoh'),
      opt('secret_glow', 'Stay cool outside, glow happily inside all day', 'Rester posé dehors, rayonner dedans toute la journée', 'Kayfrah b s-ser f qalbo'),
    ],
  }),
  q(12, 4, 'predict_partner', 'lifestyle', 'At a bakery with 30 pastries, how long does my partner take to choose?', 'Dans une pâtisserie avec 30 choix, combien de temps met ton partenaire à choisir ?', 'F patisserie fiha 30 chkel, kifach kaykhtar?', {
    hasPrediction: true,
    choices: [
      opt('instant_classic', '2 seconds — picks their all-time favorite immediately', '2 secondes — prend son classique préféré', 'F jouj tawani, dima nafs l-ikhtiyar'),
      opt('studying_menu', 'Studies every single shelf like an art museum', 'Observe chaque vitrine comme un musée', 'Kaychouf kolchi b t-tafsil'),
      opt('get_two', 'Asks “Should we get two and split both?”', 'Demande : « On en prend deux et on partage ? »', 'Kaygol nakhdo jouj w nqasmohom'),
      opt('asks_recommendation', 'Asks the baker or me to decide', 'Demande au vendeur ou à moi de choisir', 'Kaysswel chno ahsen haja'),
    ],
  }),
  q(12, 5, 'predict_partner', 'personality', 'When assembling flat-pack furniture, what is my partner’s role?', 'Pour monter un meuble en kit, quel est le rôle de ton partenaire ?', 'F tarkib chi meuble jdid f dar, chno kaydir?', {
    hasPrediction: true,
    choices: [
      opt('reads_manual', 'Reads every step of the instruction booklet carefully', 'Lit attentivement chaque page de la notice', 'Kayqra l-ktiyyab khotwa b khotwa'),
      opt('dives_in', 'Tosses the manual aside and figures it out by instinct', 'Pose la notice et monte à l’instinct', 'Kaybda yrakab nichan'),
      opt('organizes_screws', 'Sorts all screws & parts neatly by size', 'Trie toutes les vis par taille', 'Kayfarraq l-visat b nizam'),
      opt('moral_support', 'Brings snacks, music & enthusiastic cheering', 'Apporte musique, thé et encouragements', 'Kayjib atay w t-tachji3'),
    ],
  }),
  q(12, 6, 'predict_partner', 'communication', 'If my partner sees a stray cat while walking together, they will:', 'Si ton partenaire croise un chaton dans la rue, il va :', 'Ila chaf chi qat f z-zanqa, chno kaydir?', {
    hasPrediction: true,
    choices: [
      opt('pspsps', 'Stop immediately with “pspsps” and baby voice', 'S’arrêter direct avec « pspsps »', 'Kaywaqqaf dghya w yla3bo'),
      opt('photo_snap', 'Take 5 photos and show them to everyone later', 'Prendre 5 photos souvenirs', 'Kaysawro 5 d l-marrat'),
      opt('smile_keep_walking', 'Smile softly and comment how cute it is', 'Sourire doucement en continuant à marcher', 'Kaybtasam w ykammel'),
      opt('want_adopt', 'Joke about sneaking it home in a tote bag', 'Plaisanter sur le fait de l’adopter', 'Kaygol naddiwah l dar!'),
    ],
  }),
  q(12, 7, 'predict_partner', 'lifestyle', 'When packing for a 4-day trip, when does my partner pack their suitcase?', 'Pour un voyage de 4 jours, quand ton partenaire fait-il sa valise ?', 'L-safar d 4 yam, imta kaywajjad l-valiza?', {
    hasPrediction: true,
    choices: [
      opt('days_ahead', '3 days early with a neat checklist', '3 jours avant avec une liste carrée', 'Qbel b 3 yam b list mnadma'),
      opt('night_before', 'The night before at 10 PM', 'La veille au soir vers 22h', 'L-lila li qbel'),
      opt('morning_of', 'Two hours before leaving, somehow calmly', 'Deux heures avant le départ, tranquille', 'Qbel b sa3tayn!'),
      opt('overpacks', 'Packs 14 outfits “just in case”', 'Prend 14 tenues « au cas où »', 'Kayhaz l-placard kaml احتياط'),
    ],
  }),
  q(12, 8, 'predict_partner', 'humor', 'If my partner finds 200 MAD / $20 in an old winter coat pocket, what happens?', 'Si ton partenaire trouve un billet oublié dans une vieille veste, que fait-il ?', 'Ila lqa flous f chi jieb d manteau qdim, chno kaydir bihom?', {
    hasPrediction: true,
    choices: [
      opt('treat_us', '“Let’s go get ice cream or coffee right now!”', '« Viens on va prendre un café ou une glace ! »', 'Yalla naklo chi haja biha daba!'),
      opt('save_pocket', 'Puts it neatly straight into wallet/savings', 'Le range sagement dans son portefeuille', 'Kaykhabbihom'),
      opt('celebrate_dance', 'Does a tiny victory celebration first', 'Petite danse de la victoire d’abord', 'Kayfrah bhal la rbah loto'),
      opt('buy_gift', 'Buys a random little surprise for the other', 'Achète une petite surprise pour l’autre', 'Kaychri lik chi hadiya sghira'),
    ],
  }),
  q(12, 9, 'predict_partner', 'emotional', 'If my partner is secretly super excited about something, how can you tell?', 'Comment voit-on que ton partenaire est secrètement surexcité par une nouvelle ?', 'Kifach kat3raf charik dyalk farhan bzzaf b chi khabar?', {
    hasPrediction: true,
    choices: [
      opt('talks_fast', 'Starts talking twice as fast with big hand gestures', 'Parle deux fois plus vite avec les mains', 'Kaybda yahdar b zerba w yharrek yeddoh'),
      opt('cant_hide_smile', 'Tries to play it cool but a huge grin keeps escaping', 'Essaie de rester calme mais un sourire le trahit', 'Ibtisama ma katghibch'),
      opt('tells_details', 'Shares 100 tiny details back to back', 'Raconte 100 détails d’un coup', 'Kay3awad kol t-tafasil'),
      opt('jumps_hugs', 'Instant celebratory hug', 'Câlin de victoire immédiat', 'Kay3annaqek f l-blasa'),
    ],
  }),
  q(12, 10, 'predict_partner', 'lifestyle', 'On a road trip, what is my partner’s natural seat & role?', 'En road-trip, quel est le rôle naturel de ton partenaire ?', 'F safar b tomobil, chno dawr charik dyalk?', {
    hasPrediction: true,
    choices: [
      opt('dj_snacks', 'Head DJ & Official Snack Distributor', 'DJ en chef & distributeur de snacks', 'Mol l-mousiqa w l-makla'),
      opt('focused_driver', 'Smooth driver enjoying the open road', 'Conducteur concentré et serein', 'S-sayeq l-maher'),
      opt('navigator_chat', 'Co-pilot chatting nonstop & spotting views', 'Co-pilote bavard qui admire le paysage', 'L-mossa3id w l-hadra l-zwina'),
      opt('scenic_napper', 'Falls peacefully asleep 25 minutes into the highway', 'S’endort paisiblement après 25 min de route', 'Kayn3as mn ba3d 25 dqiqa!'),
    ],
  }),
  q(12, 11, 'predict_partner', 'financial', 'Before buying an online item worth ~$80, what does my partner do?', 'Avant d’acheter un article en ligne à ~80 €, que fait ton partenaire ?', 'Qbel ma yachri chi haja b 800 dh f internet, chno kaydir?', {
    hasPrediction: true,
    choices: [
      opt('reads_50_reviews', 'Reads 50 reviews and compares 4 stores first', 'Lit 50 avis et compare 4 sites', 'Kayqra 50 ta3liq w yqaren'),
      opt('cart_wait', 'Leaves it in the cart for 3 days to think', 'Le laisse dans le panier 3 jours pour réfléchir', 'Kaykhalih f panier 3 yam'),
      opt('asks_opinion', 'Sends a screenshot asking “Worth it?”', 'M’envoie une capture : « Ça vaut le coup ? »', 'Kaysifet lik tsawira ychawrek'),
      opt('clicks_buy', 'If they love it, orders it cleanly on the spot', 'Si coup de cœur, commande direct', 'Kaykomandih f l-hin'),
    ],
  }),
  q(12, 12, 'predict_partner', 'communication', 'When my partner says “We should watch something light tonight,” what do they actually pick?', 'Quand ton partenaire dit « regardons un truc léger ce soir », que choisit-il ?', 'Mli kaygol "ntfarjo f chi haja khfifa", chno kaykhtar?', {
    hasPrediction: true,
    choices: [
      opt('comfort_sitcom', 'A comfort sitcom we’ve already watched twice', 'Une série réconfortante déjà vue', 'Mosalsal komidi'),
      opt('travel_food', 'A cozy travel or cooking show', 'Une émission voyage ou cuisine', 'Barnamaj safar wla tyab'),
      opt('romcom', 'A sweet romantic comedy', 'Une comédie romantique', 'Film romansi modhik'),
      opt('mystery_ended', 'Somehow ends up picking a 3-hour gripping thriller', 'Finit quand même par choisir un thriller de 3h', 'Film d t-tachwiq f l-akher!'),
    ],
  }),
  q(12, 13, 'predict_partner', 'values', 'If a friend asks my partner for a last-minute favor on a busy day, what do they do?', 'Si un ami demande un service de dernière minute un jour chargé, que fait ton partenaire ?', 'Ila tlab mnno sahbo mo3awana f akher lahda f nhar 3amer, chno kaydir?', {
    hasPrediction: true,
    choices: [
      opt('helps_anyway', 'Bends over backward to help anyway', 'Se plie en quatre pour aider quand même', 'Kay3awno wakha machghol'),
      opt('finds_window', 'Finds a realistic time slot that still works', 'Propose un créneau réaliste qui fonctionne', 'Kaylqa waqt monasib'),
      opt('honest_no', 'Politely explains their schedule if impossible', 'Explique poliment qu’il ne peut pas aujourd’hui', 'Kay3tader b adab'),
      opt('connects_solution', 'Offers an alternative solution so the friend isn’t stuck', 'Trouve une autre solution utile', 'Kay3ti hall badil'),
    ],
  }),
  q(12, 14, 'predict_partner', 'humor', 'If my partner accidentally waves at a mirror thinking it’s someone else, they:', 'Si ton partenaire croise son propre reflet et s’excuse en pensant que c’est quelqu’un :', 'Ila tzadma m3a mraya w gal smah liya, chno kaydir?', {
    hasPrediction: true,
    choices: [
      opt('laugh_tell_me', 'Immediately texts me the whole story laughing', 'Me raconte l’anecdote en riant aussitôt', 'Kay3awdha liya f l-hin b da7k'),
      opt('pretend_hair', 'Smooths their hair like nothing happened', 'Ajuste ses cheveux comme si de rien n’était', 'Kayqadd cha3ro bhal ma tra walo'),
      opt('cringes_cute', 'Blushes and walks faster', 'Rougit et accélère le pas', 'Kayhcham w yzrab'),
      opt('laughs_loud', 'Laughs out loud right there in the store', 'Éclate de rire sur place', 'Kaydhak b sawt 3ali'),
    ],
  }),
  q(12, 15, 'predict_partner', 'emotional', 'After a wonderful day together, what lingers in my partner’s mind most?', 'Après une belle journée ensemble, qu’est-ce qui reste le plus dans sa tête ?', 'Mn ba3d nhar zwin m3a ba3diyatna, chno kaybqa f balo ktar?', {
    hasPrediction: true,
    choices: [
      opt('small_laugh', 'A random 5-second laugh we shared', 'Un fou rire spontané de 5 secondes', 'Wahd da7ka d 5 tawani'),
      opt('way_looked', 'A sweet look or compliment from the day', 'Un regard tendre ou un mot doux', 'Wahd ch-choufa wla kalma zwina'),
      opt('peace_felt', 'How calm and happy they felt the whole time', 'La paix et le bonheur ressentis tout du long', 'R-raha li hass biha nhar kaml'),
      opt('next_plan', 'Already dreaming up when we’ll do it again', 'L’envie de planifier la prochaine fois', 'Imta n3awdo bhal had n-nhar'),
    ],
  }),
  q(12, 16, 'predict_partner', 'lifestyle', 'When it’s freezing cold outside, what is my partner’s cozy evening uniform?', 'Quand il fait froid dehors, quelle est la tenue cocooning de ton partenaire ?', 'F l-berd, chno kaylbas f dar?', {
    hasPrediction: true,
    choices: [
      opt('oversized_hoodie', 'Giant cozy hoodie & thick socks', 'Gros sweat confortable et chaussettes chaudes', 'Hoodie kbir w tqacher skhan'),
      opt('matching_pajamas', 'Cute matching pajama set', 'Joli ensemble pyjama assorti', 'Pyjama mrattaq'),
      opt('blanket_burrito', 'Wrapped inside a blanket like a burrito', 'Enroulé dans un plaid tel un burrito', 'Mghatti b l-bataniya kamla'),
      opt('layered_sweater', 'Soft knit sweater with tea in hand', 'Pull doux avec une tasse chaude', 'Triko dafi w kas d atay'),
    ],
  }),
  q(12, 17, 'true_false', 'emotional', 'True or False: I can usually guess what my partner is about to order on a restaurant menu before they say it.', 'Vrai ou Faux : Je devine presque toujours ce que mon partenaire va commander au restaurant.', 'Sah wla Ghalat: Kan3raf chno ghadi ytlab charik dyali f l-mat3am qbel ma yahdar.', { choices: TRUE_FALSE_OPTIONS }),
  q(12, 18, 'true_false', 'communication', 'True or False: I can tell within 3 seconds of hearing my partner’s voice on the phone if something is on their mind.', 'Vrai ou Faux : En 3 secondes au téléphone, je sais à sa voix s’il y a quelque chose qui le tracasse.', 'Sah wla Ghalat: Mn 3 tawani f tilifon kan3raf mn sawtek wach kayn chi haja chaghla balek.', { choices: TRUE_FALSE_OPTIONS }),
  q(12, 19, 'rating_scale', 'emotional', 'From 1 to 10, how predictable do you think YOUR own reactions are to your partner?', 'De 1 à 10, à quel point penses-tu être prévisible pour ton partenaire ?', 'Mn 1 l 10, ch7al sahal 3la charik dyalk y3raf raddat fi3lek?', {
    minLabel: { en: 'Full of surprises', fr: 'Plein de surprises', darija: 'Dima kanfaja2!' },
    maxLabel: { en: 'Open book to them', fr: 'Livre ouvert pour lui/elle', darija: 'Hafezni 100%!' },
  }),
  q(12, 20, 'multiple_choice', 'humor', 'What is one tiny detail your partner always notices about places you visit together?', 'Quel petit détail ton partenaire remarque-t-il toujours dans les endroits que vous visitez ?', 'Chno t-tafsil s-sghir li dima kaylahedo charik dyalk?', {
    choices: [
      opt('lighting_vibe', 'The lighting, music & aesthetic atmosphere', 'La lumière, la musique et l’ambiance', 'L-idha2a w l-ajwa2'),
      opt('food_quality', 'The scent and presentation of the food', 'L’odeur et la qualité des plats', 'R-riha w n-naqawa d l-makla'),
      opt('people_stories', 'Cute moments or funny people nearby', 'Les petites scènes drôles autour', 'N-nas w l-mawaqif'),
      opt('hidden_details', 'Clever design or cozy seating corners', 'Les coins cosy et les détails déco', 'D-decor w l-blays l-zwina'),
    ],
  }),
  q(12, 21, 'fill_blank', 'emotional', 'Guess and complete:', 'Devine et complète :', 'Tawaqa3 w kammel:', {
    blankPrefix: { en: 'I bet my partner thinks my funniest facial expression happens when', fr: 'Je parie que mon partenaire trouve ma tête la plus drôle quand', darija: 'Kandhan charik dyali kaydhak 3la wajhi mli' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(12, 22, 'fill_blank', 'emotional', 'Complete this prediction:', 'Complète cette prédiction :', 'Kammel had t-tawaqo3:', {
    blankPrefix: { en: 'If my partner could teleport us anywhere for tonight’s dinner, they would pick', fr: 'Si mon partenaire pouvait nous téléporter quelque part pour dîner ce soir, il choisirait', darija: 'Ila qdar charik dyali ydina l ay blasa nta3chaw l-lila, ghadi ykhtar' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(12, 23, 'anonymous_guess', 'humor', 'Write a prediction of what your partner will say is your cutest habit:', 'Écris ce que tu penses que ton partenaire va citer comme ton habitude la plus mignonne :', 'Kteb chno katdhan charik dyalk ghadi ygol 3la azwin 3ada fik:', null),
  q(12, 24, 'multi_select', 'personality', 'Pick the situations where your partner knows your exact reaction without even looking:', 'Choisis les situations où ton partenaire connaît ta réaction les yeux fermés :', 'Khtar l-mawaqif li charik dyalk 3araf raddat fi3lek fihom:', {
    choices: [
      opt('good_food', 'First bite of amazing food', 'La première bouchée d’un plat délicieux', 'Awel loqma d makla bnina'),
      opt('cute_animal', 'Seeing a tiny kitten', 'Voir un tout petit chaton', 'Chouf qat sghir'),
      opt('bad_traffic', 'Getting stuck in pointless traffic', 'Rester bloqué dans les bouchons', 'Z-zham f t-triq'),
      opt('getting_gift', 'Unwrapping a thoughtful surprise', 'Ouvrir une belle surprise', 'Fath hadiya'),
    ],
  }),
  q(12, 25, 'open_ended', 'emotional', 'Describe one reaction of your partner’s that you find irresistibly endearing.', 'Décris une réaction de ton partenaire que tu trouves irrésistiblement attachante.', 'Wssaf wahd raddat fi3l dyal charik dyalk li kat3jabek bzzaf.', null),
  q(12, 26, 'open_ended', 'emotional', 'What is something new you discovered about your partner just by playing this chapter?', 'Qu’as-tu réalisé de nouveau sur ton partenaire en faisant ce chapitre ?', 'Chno hssiti wla ktachafti jdid f had l-fassl?', null, false),

  // ==================== CHAPTER 13: RELATIONSHIP EXPECTATIONS (26 questions) ====================
  q(13, 1, 'multiple_choice', 'communication', 'What feels like the happiest daily messaging rhythm when we are apart during the day?', 'Quel rythme de messages te rend le plus heureux quand on est séparés la journée ?', 'Kifach katbghi ykon t-tawasol binatna f n-nhar mli kankono b3ad?', {
    choices: [
      opt('morning_evening', 'Sweet morning/night check-ins + updates when free', 'Bonjour/bonsoir doux + nouvelles dès qu’on peut', 'Sbah/l-khir w akhbar mli nkono khawyin'),
      opt('frequent_pings', 'Frequent playful updates & little photos throughout the day', 'Petits messages et photos tout au long de la journée', 'Misajat w tsawer toul n-nhar'),
      opt('one_call', 'Light texts during work, then one real evening call', 'Textes légers le jour, puis un vrai appel le soir', 'Chwiya f n-nhar w appel zwin b lil'),
      opt('organic', 'No pressure—reply warmly whenever we catch a breath', 'Sans pression — on répond avec joie dès qu’on peut', 'Bla daght, kol wahed yjawb mli yssali'),
    ],
  }),
  q(13, 2, 'rating_scale', 'communication', 'From 1 to 10, how important is a quick "I got busy, text you soon!" when plans shift?', 'De 1 à 10, à quel point un petit « je suis pris, je t’écris vite » est-il important ?', 'Mn 1 l 10, ch7al muhimm misaj sghir d "rani machghol, nhdar m3ak mn ba3d"?', {
    minLabel: { en: 'No stress at all', fr: 'Pas grave du tout', darija: '3adi ma kayn mochkil' },
    maxLabel: { en: 'Super reassuring', fr: 'Vraiment rassurant', darija: 'Kayrayah l-bal bzzaf' },
  }),
  q(13, 3, 'rating_scale', 'values', 'From 1 to 10, how important is personal solo recharge time (hobbies, solo quiet hours) alongside couple time?', 'De 1 à 10, quelle importance a le temps personnel seul en parallèle du temps à deux ?', 'Mn 1 l 10, ch7al muhimm ykoun 3and kol wahed waqto l-khass hta m3a l-3alaqa?', {
    minLabel: { en: 'Always together is great', fr: 'Tout le temps ensemble', darija: 'Dima m3a ba3diyatna' },
    maxLabel: { en: 'Healthy solo time keeps us fresh', fr: 'L’équilibre perso nous nourrit', darija: 'T-tawazon muhimm l bjouj' },
  }),
  q(13, 4, 'this_or_that', 'communication', 'Goodnight call or goodnight voice note/text before sleeping?', 'Appel du soir ou message/vocal de bonne nuit avant de dormir ?', 'Appel qbel n-n3as wla vocal/misaj?', {
    choices: [opt('night_call', 'Quick warm call', 'Petit appel tendre', 'Appel qssir'), opt('night_text', 'Sweet voice note / text', 'Vocal ou doux message', 'Vocal wla misaj')],
  }),
  q(13, 5, 'this_or_that', 'values', 'Keep relationship milestones mostly private between us or happily share highlights with friends/family?', 'Garder notre relation plutôt privée ou partager nos moments forts avec nos proches ?', 'Nkhaliw l-3alaqa dyalna khassa wla ncharko l-farha m3a n-nas?', {
    choices: [opt('mostly_private', 'Mostly private & protected', 'Plutôt privée et préservée', 'Khassa w mahmiya'), opt('share_highlights', 'Share joyful highlights', 'Partager les beaux moments', 'Ncharko l-farha')],
  }),
  q(13, 6, 'true_false', 'values', 'True or False: Trust means feeling calm and secure even when we’re in different places with our own friends.', 'Vrai ou Faux : La confiance, c’est se sentir serein même quand chacun passe du temps avec ses amis.', 'Sah wla Ghalat: T-tiqa hiya thass b l-aman hta mli kol wahed ykhroj m3a shabo.', { choices: TRUE_FALSE_OPTIONS }),
  q(13, 7, 'true_false', 'communication', 'True or False: I prefer my partner to tell me honestly if something small bothered them rather than holding it in for weeks.', 'Vrai ou Faux : Je préfère qu’on me dise tout de suite si un petit détail a gêné plutôt que de le garder.', 'Sah wla Ghalat: Kanfaddal tgol liya b saraha ila qallaqtek chi haja f blastha bla ma tkhabbiha.', { choices: TRUE_FALSE_OPTIONS }),
  q(13, 8, 'true_false', 'emotional', 'True or False: Supporting each other’s friendships and hobbies makes us happier partners.', 'Vrai ou Faux : Soutenir les amitiés et passions de l’autre nous rend encore plus heureux ensemble.', 'Sah wla Ghalat: Mli kanchej3o hiwayat w s-sadaqat d ba3diyatna, l-3alaqa katqwa.', { choices: TRUE_FALSE_OPTIONS }),
  q(13, 9, 'multiple_choice', 'emotional', 'How often do we ideally need intentional "just us" date time (no work, no chores)?', 'À quelle fréquence avons-nous besoin d’un vrai moment « juste nous deux » ?', 'Ch7al mn marra f simana wla chhar khasna waqt khass ghir lina bjouj?', {
    choices: [
      opt('weekly_date', 'At least once every single week', 'Au moins une fois par semaine', 'Marra kol simana 3la l-aqal'),
      opt('biweekly_plus', 'Every couple weeks + mini daily check-ins', 'Toutes les deux semaines + moments quotidiens', 'Kol jouj simanat + waqt qssir kol nhar'),
      opt('small_daily', '20–30 focused minutes every evening beats one big event', '30 min dédiées chaque soir valent tout l’or', '30 dqiqa kol lila hsen mn kolchi'),
      opt('spontaneous_often', 'Whenever we miss each other—keep it alive spontaneously', 'Dès qu’on ressent l’envie, spontanément', 'Kol ma twahechna ba3diyatna'),
    ],
  }),
  q(13, 10, 'scenario', 'values', 'One partner wants a quiet solo evening to read or game, while the other is free. How do we handle it?', 'L’un a besoin d’une soirée calme en solo pour se ressourcer. Comment le vivre ?', 'Wahed fina bgha yglas bohdo wahd l-lila yrtah wla yqra. Kifach ntfahmo?', {
    choices: [
      opt('cheerful_space', 'Say “Enjoy your recharge night, text me later!” happily', 'Dire avec le sourire : « Profite bien, on s’écrit après ! »', 'B kol farah: rtah l-lila w nhdro mn ba3d!'),
      opt('quick_hello', 'Do a 10-min hug/call first, then enjoy solo hours', '10 min de câlin/appel avant, puis soirée libre', '10 dqayeq d hadra w mn ba3d kol wahed yrtah'),
      opt('same_room', 'Parallel play—same couch, own activities, cozy together', 'Même canapé, chacun son activité au calme', 'F nafs l-blasa w kol wahed f chghlo'),
      opt('plan_tomorrow', 'Give space tonight and schedule a date for tomorrow', 'Espace ce soir et joli rendez-vous demain', 'Raha l-lila w kharja ghadda'),
    ],
  }),
  q(13, 11, 'scenario', 'communication', 'Social media boundaries: what feels most respectful to you as a couple?', 'Réseaux sociaux : qu’est-ce qui te semble le plus sain et respectueux pour notre couple ?', 'F social media, chno li kayban lik mohtaram l l-3alaqa dyalna?', {
    choices: [
      opt('privacy_first', 'Keep our deepest moments offline, share only joyful snapshots if both agree', 'Garder l’intime hors ligne, partager seulement d’un commun accord', 'L-hajat l-khassa tbqa binatna'),
      opt('mutual_comfort', 'Always ask before posting photos of the other person', 'Toujours demander avant de poster une photo de l’autre', 'Dima nchawro qbel ma npostiw taswira'),
      opt('respectful_online', 'Respectful interactions online just like in person', 'Même respect en ligne que dans la vraie vie', 'Nafs l-ihtiram f internet bhal l-waqi3'),
      opt('less_scrolling', 'Put phones face-down when we are together', 'Poser les téléphones quand on est ensemble', 'Nba3do tilifonat mli nkono m3a ba3diyatna'),
    ],
  }),
  q(13, 12, 'multi_select', 'values', 'Select every pillar that defines emotional safety for you:', 'Coche tout ce qui construit la sécurité émotionnelle pour toi :', 'Khtar kol l-hajat li katbni l-aman f l-3alaqa:', {
    choices: [
      opt('no_snooping', 'Mutual privacy & trust without checking phones', 'Confiance mutuelle sans fouiller les téléphones', 'T-tiqa bla t-taftich'),
      opt('consistency', 'Keeping small promises consistently', 'Tenir les petites promesses du quotidien', 'L-wafa2 b l-wo3od s-sghira'),
      opt('no_comparison', 'Never comparing our relationship to others', 'Ne jamais nous comparer aux autres couples', 'Ma nqarno rasna b hta wahed'),
      opt('safe_mistakes', 'Room to be imperfect and learn together', 'Le droit à l’erreur pour grandir ensemble', 'Nt3almo mn ba3diyatna b lutf'),
      opt('protect_honor', 'Always speaking kindly about each other to others', 'Toujours parler en bien de l’autre en public', 'Dima nahdro b l-khir 3la ba3diyatna'),
    ],
  }),
  q(13, 13, 'ranking', 'values', 'Rank these relationship foundations from 1st to 4th:', 'Classe ces piliers du couple du plus fondamental au 4e :', 'Ratteb had l-asasat dyal l-3alaqa:', {
    choices: [
      opt('trust', 'Unshakeable trust & honesty', 'Confiance et honnêteté', 'T-tiqa w s-sidq'),
      opt('respect', 'Deep mutual respect', 'Respect mutuel', 'L-ihtiram'),
      opt('communication', 'Open, gentle communication', 'Communication ouverte et douce', 'T-tawasol l-hadif'),
      opt('friendship', 'Being genuine best friends', 'Être de vrais meilleurs amis', 'S-sadaqa l-haqiqiya'),
    ],
  }),
  q(13, 14, 'predict_partner', 'communication', 'What expectation matters MOST to me in how we communicate every week?', 'Quelle attente compte le PLUS pour moi dans notre communication chaque semaine ?', 'Chno aham haja kantlobha f t-tawasol dyalna kol simana?', {
    hasPrediction: true,
    choices: [
      opt('warmth', 'Consistent warmth—never feeling cold or distant without explanation', 'Une chaleur constante sans distance inexpliquée', 'Dfa d-da2im bla broda'),
      opt('listening', 'Real attention without scrolling on a phone while talking', 'Une vraie écoute sans téléphone', 'Tasma3 liya b qalbek'),
      opt('honesty_early', 'Speaking up early before small things pile up', 'Parler tôt avant que les petits trucs s’accumulent', 'Nhdro bakri qbel ma ykbar chi haja'),
      opt('playful_notes', 'Keeping humor & lightheartedness alive even when busy', 'Garder l’humour même les semaines chargées', 'Nbqaw ndahko wakha l-khdma'),
    ],
  }),
  q(13, 15, 'predict_partner', 'values', 'How do I feel about surprise visits vs. giving a heads-up beforehand?', 'Comment je réagis face aux visites surprises par rapport au fait de prévenir ?', 'Kifach katjini ziyara 3la ghafla moqabala b t-ta3lam qbel?', {
    hasPrediction: true,
    choices: [
      opt('love_surprises', 'Love sweet surprise drop-ins!', 'J’adore les visites surprises !', 'Kanbghi l-mofaja2at!'),
      opt('short_headsup', 'Love surprises—just give me a 30-min heads-up!', 'J’aime bien mais préviens 30 min avant !', '3lamni b 30 dqiqa qbel!'),
      opt('planned_better', 'Prefer planned meetups so I’m fully free & ready', 'Je préfère planifier pour être 100% disponible', 'Kanfaddal ntfahmo qbel'),
      opt('depends_day', 'Depends if it’s a workday or weekend', 'Ça dépend si c’est en semaine ou week-end', '3la hasab n-nhar'),
    ],
  }),
  q(13, 16, 'whos_more_likely', 'communication', 'Who needs a little more reassurance when a week gets hectic?', 'Qui a besoin d’un peu plus d’être rassuré quand la semaine est intense ?', 'Chkon li kayhtaj t-tam2ina ktar f simana 3amra?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(13, 17, 'whos_more_likely', 'values', 'Who is better at keeping healthy boundaries with work hours?', 'Qui gère le mieux les limites entre travail et vie privée ?', 'Chkon li kay3raf yfaressal bin l-khdma w l-hayat ch-chakhsiya?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(13, 18, 'emoji_reaction', 'communication', 'What does great communication between us feel like?', 'À quoi ressemble une belle communication entre nous ?', 'Kifach kayban lik t-tawasol l-mzyan binatna?', {
    choices: [
      opt('clear_water', 'Clear, gentle & effortless', 'Clair, doux et fluide', 'Safi w sahal', '💧'),
      opt('safe_harbor', 'A safe harbor where anything can be said', 'Un port sûr où tout peut se dire', 'Marsa d l-aman', '⚓'),
      opt('spark_banter', 'Witty banter + deep honesty', 'Complicité drôle et sincérité', 'Da7k w saraha', '⚡'),
      opt('warm_tea', 'Warm and comforting like mint tea', 'Chaleureux comme un bon thé', 'Dafi bhal atay', '🫖'),
    ],
  }),
  q(13, 19, 'fill_blank', 'communication', 'Complete this boundary/expectation:', 'Complète cette attente :', 'Kammel had t-tawaqo3:', {
    blankPrefix: { en: 'I feel most respected as your partner when you', fr: 'Je me sens le plus respecté(e) par toi quand tu', darija: 'Kanhass b l-ihtiram dyalk ktar mli kat' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(13, 20, 'fill_blank', 'values', 'Complete this golden rule:', 'Complète cette règle d’or :', 'Kammel had l-qa3ida:', {
    blankPrefix: { en: 'One non-negotiable standard I always want in our relationship is', fr: 'Une règle d’or non négociable pour notre couple est', darija: 'Haja wahda daroriya dima f 3alaqatna hiya' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(13, 21, 'multiple_choice', 'values', 'How should we handle household / life responsibilities when we share a home?', 'Comment répartir les responsabilités du quotidien quand on vivra ensemble ?', 'Kifach nqassmo ch-chghol w l-mas2oliyat f darna?', {
    choices: [
      opt('play_strengths', 'Split by who enjoys/is faster at each task (e.g., one cooks, one tidies)', 'Selon les forces de chacun (l’un cuisine, l’autre range)', 'Kol wahed ydir li kayrtah fih'),
      opt('50_50_team', 'Do chores together with music on so it’s done in 30 minutes', 'Tout faire ensemble en musique en 30 minutes', 'Ndiro kolchi m3a ba3diyatna b l-mousiqa'),
      opt('flexible_cover', 'Whoever has a lighter week steps up more seamlessly', 'Celui qui a une semaine plus légère soutient l’autre', 'Li 3ando waqt ktar y3awen l-akhor'),
      opt('clear_routine', 'A clear weekly rhythm so nobody keeps score', 'Un rythme clair pour ne jamais compter les points', 'Nizam wadeh bla hsab'),
    ],
  }),
  q(13, 22, 'true_false', 'values', 'True or False: Independence and togetherness don’t compete—both make our bond healthier.', 'Vrai ou Faux : Indépendance et proximité ne s’opposent pas — les deux rendent notre lien plus fort.', 'Sah wla Ghalat: L-istiqlaliya ch-chakhsiya w l-qorb kayqammlo ba3diyatna.', { choices: TRUE_FALSE_OPTIONS }),
  q(13, 23, 'rating_scale', 'communication', 'From 1 to 10, how satisfied are you right now with how openly we talk about expectations?', 'De 1 à 10, es-tu satisfait de notre liberté à parler de nos attentes ?', 'Mn 1 l 10, ch7al marta7 mn tariqat l-hiwar dyalna 3la chno kantsennaw?', {
    minLabel: { en: 'Can open up more', fr: 'On peut s’ouvrir encore plus', darija: 'Nqadro nhdro ktar' },
    maxLabel: { en: 'Super clear & safe', fr: 'Très clair et sain', darija: 'Wadeh w mzyan bzzaf' },
  }),
  q(13, 24, 'anonymous_guess', 'communication', 'Write one gentle wish for our communication habits this year:', 'Écris un souhait doux pour notre communication cette année :', 'Kteb wahd l-omniya zwin l t-tawasol dyalna had l-3am:', null),
  q(13, 25, 'open_ended', 'values', 'What does “loyalty” look like in small everyday moments when your partner isn’t in the room?', 'À quoi ressemble la « loyauté » dans les petits moments quand l’autre n’est pas là ?', 'Kifach katban l-wafa2 f t-tafasil s-sghira mli charik dyalk ma kaynch hdaak?', null),
  q(13, 26, 'open_ended', 'communication', 'Is there any small expectation you’ve carried quietly that you’d love to share warmly today?', 'Y a-t-il une petite attente que tu gardais pour toi et que tu aimerais partager aujourd’hui ?', 'Wach kayna chi haja sghira konti katsennaha w bghiti tgoulha l-youm b lutf?', null, false),

  // ==================== CHAPTER 14: MONEY AND LIFESTYLE (26 questions) ====================
  q(14, 1, 'multiple_choice', 'financial', 'How would you describe your natural money mindset?', 'Comment décrirais-tu ton rapport naturel à l’argent ?', 'Kifach t-ta3amol dyalk m3a l-flous?', {
    choices: [
      opt('planner_saver', 'Calm planner: automate savings first, enjoy the rest guilt-free', 'Planificateur : épargne d’abord, plaisir serein ensuite', 'Kankhabbi lwel w n3ich b l-baqi mrtah'),
      opt('balanced_enjoyer', 'Balanced: track big goals while enjoying little daily treats', 'Équilibré : grands objectifs + petits plaisirs', 'Tawazon bin t-tawfir w l-hayat'),
      opt('experience_investor', 'Experiences & memories over material things', 'Expériences et souvenirs avant le matériel', 'L-khrijat w dikrayat aham mn l-achya2'),
      opt('security_buffer', 'Safety-first: love having a strong emergency cushion', 'Sécurité avant tout : un bon matelas de secours', 'L-aman l-mali howa lwel'),
    ],
  }),
  q(14, 2, 'this_or_that', 'financial', 'Invest in travel & experiences or invest in a cozy, upgraded home space?', 'Investir dans les voyages ou dans l’aménagement d’un foyer confortable ?', 'Tastathmar f s-safar wla f darkom l-moriha?', {
    choices: [opt('travel_exp', 'Travel & memories', 'Voyages et souvenirs', 'S-safar'), opt('home_upgrade', 'Dream home comfort', 'Confort du foyer', 'Dar moriha')],
  }),
  q(14, 3, 'this_or_that', 'financial', 'Buy fewer high-quality timeless pieces or enjoy refreshing affordable styles often?', 'Acheter moins mais de grande qualité, ou renouveler souvent à petit prix ?', 'Tachri hajat qlal b jawda 3aliya wla bzzaf b taman monasib?', {
    choices: [opt('fewer_quality', 'Fewer timeless quality items', 'Moins mais durable', 'Jawda 3aliya'), opt('refresh_often', 'Variety & fun refreshes', 'Varier souvent', 'Tanwi3 b taman khfif')],
  }),
  q(14, 4, 'this_or_that', 'financial', 'Celebrate milestones with fancy restaurants or thoughtful homemade surprises + gifts?', 'Fêter les grandes étapes au resto chic ou avec une surprise maison + cadeau ?', 'Nhtaflo f mat3am ghali wla mofaja2a f dar w hadiya?', {
    choices: [opt('fancy_dining', 'Special night out', 'Soirée au restaurant', 'Mat3am zwin'), opt('homemade_gift', 'Thoughtful handmade surprise', 'Surprise maison', 'Mofaja2a f dar')],
  }),
  q(14, 5, 'rating_scale', 'financial', 'From 1 (spontaneous spender) to 10 (careful saver), where are you naturally?', 'De 1 (dépensier spontané) à 10 (épargnant prudent), où te situes-tu ?', 'Mn 1 (kanassraf dghya) l 10 (kanwaffar bzzaf), fin nta/nti?', {
    minLabel: { en: 'Treat yourself today', fr: 'Plaisir spontané', darija: 'L-flous katmchi dghya' },
    maxLabel: { en: 'Dedicated saver', fr: 'Épargnant méthodique', darija: 'Mqtassid w mnaddam' },
  }),
  q(14, 6, 'rating_scale', 'financial', 'How comfortable are you talking openly about budgets, salaries, and financial goals as a team?', 'À quel point es-tu à l’aise pour parler ouvertement budget et objectifs financiers ensemble ?', 'Ch7al katrtah tahdar b saraha 3la l-mizaniya w l-ahdaf l-maliya?', {
    minLabel: { en: 'Feels a bit awkward', fr: 'Un peu délicat', darija: 'Chwiya s3iba' },
    maxLabel: { en: 'Totally transparent team', fr: 'Transparence totale', darija: 'Saraha kamla bhal fariq' },
  }),
  q(14, 7, 'true_false', 'financial', 'True or False: I believe shared financial transparency builds trust and removes hidden stress.', 'Vrai ou Faux : La transparence financière renforce la confiance et enlève le stress caché.', 'Sah wla Ghalat: Ch-chafafiya f l-flous katqawi t-tiqa w kathayyad t-tawattor.', { choices: TRUE_FALSE_OPTIONS }),
  q(14, 8, 'true_false', 'financial', 'True or False: Generosity toward family and people in need is a joyful priority in my budget.', 'Vrai ou Faux : La générosité envers la famille et les autres est une priorité joyeuse dans mon budget.', 'Sah wla Ghalat: L-karam m3a l-3a2ila w s-sadaqa haja muhimma f l-masrof dyali.', { choices: TRUE_FALSE_OPTIONS }),
  q(14, 9, 'true_false', 'lifestyle', 'True or False: A great lifestyle is mostly about peace, health, and free time—not flashy luxury.', 'Vrai ou Faux : Une belle qualité de vie, c’est d’abord la paix, la santé et le temps libre — pas le luxe ostentatoire.', 'Sah wla Ghalat: L-hayat z-zwina hiya rahat l-bal w s-saha w l-waqt machi l-madahir.', { choices: TRUE_FALSE_OPTIONS }),
  q(14, 10, 'multiple_choice', 'financial', 'When it comes to managing finances as a married/life-partner couple, which system makes most sense to you?', 'Pour gérer les finances d’un couple dans la durée, quel modèle te parle le plus ?', 'Kifach katcheuf t-tadbir l-mali bin z-zawjayn?', {
    choices: [
      opt('yours_mine_ours', 'Shared pot for home/goals + personal guilt-free spending accounts', 'Compte commun pour les projets + budgets perso libres', 'Hisab mochtarak l dar w hisab khass l kol wahed'),
      opt('fully_merged', 'One unified team pool with open communication on big purchases', 'Tout en commun avec accord sur les gros achats', 'Kolchi mochtarak b ch-chawr'),
      opt('proportional', 'Proportional contributions based on income toward shared life', 'Contribution proportionnelle aux revenus', 'Kol wahed yssaham 3la qaddo'),
      opt('flexible_review', 'Review together quarterly and adapt to each season of life', 'Faire le point tous les 3 mois et ajuster', 'Ntfahmo w nbadlo 3la hasab d-dorof'),
    ],
  }),
  q(14, 11, 'scenario', 'financial', 'One of us sees a dream weekend deal that wasn’t in this month’s budget. What do we do?', 'L’un repère une super promo de week-end qui n’était pas au budget du mois. On fait quoi ?', 'Lqina chi forsa d safar zwina walakin ma kanatch f l-mizaniya d had ch-chhar. Chno ndiro?', {
    choices: [
      opt('trim_other', 'Pause dining out for two weeks so we can go guilt-free!', 'Réduire les restos 2 semaines pour y aller sereinement !', 'Nnaqso mn l-makla berra bach nssafro'),
      opt('save_next', 'Save it in our wishlist and book next month comfortably', 'La garder en favori et réserver le mois prochain', 'Nkhatiwha l ch-chhar j-jay'),
      opt('split_fun', 'Use a small slice of our "spontaneous fun" fund', 'Utiliser notre petite cagnotte imprévus', 'Nsta3mlo sandouq l-mofaja2at'),
      opt('evaluate_joy', 'Check our savings goals first—if safe, say yes!', 'Vérifier nos objectifs — si c’est ok, on fonce !', 'Nchoufo l-ahdaf dyalna, ila mzyan yalla!'),
    ],
  }),
  q(14, 12, 'scenario', 'financial', 'What makes you feel most proud when spending money?', 'Qu’est-ce qui te rend le plus heureux quand tu dépenses de l’argent ?', 'Chno li kayfarrahk ktar mli katkhassar l-flous?', {
    choices: [
      opt('surprise_loved', 'Surprising my partner or family with something they needed', 'Offrir une belle surprise à ma moitié ou ma famille', 'Nfarrah charik dyali wla l-3a2ila'),
      opt('quality_health', 'Investing in health, learning, or peace of mind', 'Investir dans la santé, l’apprentissage ou le confort', 'S-saha w t-ta3alom'),
      opt('shared_trip', 'Funding an unforgettable shared trip', 'Financer un voyage inoubliable à deux', 'Safar m3a ba3diyatna'),
      opt('charity_help', 'Quietly helping someone out when they’re in a pinch', 'Aider discrètement quelqu’un dans le besoin', 'L-mo3awana w l-khir'),
    ],
  }),
  q(14, 13, 'predict_partner', 'financial', 'Which small everyday expense does my partner never regret spending on?', 'Quelle petite dépense quotidienne ton partenaire ne regrette-t-il jamais ?', 'Achmn masrof sghir 3ammar charik dyalk ma kayndam 3lih?', {
    hasPrediction: true,
    choices: [
      opt('good_coffee_food', 'Great coffee, pastries, or delicious food', 'Un bon café ou un bon repas', 'Qahwa zwin wla makla bnina'),
      opt('books_tech', 'Books, courses, or helpful gadgets', 'Livres, formations ou gadgets utiles', 'Kotob wla chi haja naf3a'),
      opt('skincare_style', 'Self-care, fragrance, or a sharp outfit', 'Bien-être, parfum ou jolie tenue', 'Riha zwin wla anaqa'),
      opt('gifts_others', 'Little treats and gifts for loved ones', 'Petits cadeaux pour les gens qu’il aime', 'Hadaya l l-ahbab'),
    ],
  }),
  q(14, 14, 'predict_partner', 'financial', 'If we received an unexpected $5,000 bonus tomorrow, how would my partner split it?', 'Si on recevait 5 000 € bonus demain, comment ton partenaire les répartirait ?', 'Ila rbahna 50,000 dh 3la ghafla, kifach ghadi yqassamha?', {
    hasPrediction: true,
    choices: [
      opt('save_80', 'Save/invest 80% + 20% fun celebration dinner/trip', '80% épargne/investissement + 20% fête', '80% tawfir w 20% farha'),
      opt('50_50', '50% savings + 50% dream vacation', '50% épargne + 50% voyage de rêve', 'Nass tawfir w nass safar'),
      opt('debt_goal_first', 'Clear a major goal/project first, then celebrate', 'Boucler un objectif majeur puis fêter ça', 'Nkemlo hadaf kbir lwel'),
      opt('charity_family_save', 'Gift family, give charity, and invest the rest', 'Gâter la famille, donner et investir le reste', 'L-khir l l-3a2ila w t-tawfir'),
    ],
  }),
  q(14, 15, 'whos_more_likely', 'financial', 'Who hunts for promo codes and compares prices before clicking “Checkout”?', 'Qui cherche toujours un code promo et compare les prix avant de payer ?', 'Chkon li kayqallab 3la code promo qbel ma ykhallas?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(14, 16, 'whos_more_likely', 'financial', 'Who insists on paying the bill stealthily while the other isn’t looking?', 'Qui essaie discrètement de payer l’addition quand l’autre ne regarde pas ?', 'Chkon li kaykhallas b s-ser qbel ma ychouf l-akhor?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(14, 17, 'ranking', 'financial', 'Rank where you’d love our extra money to go first over the next 5 years:', 'Classe tes priorités pour notre épargne sur les 5 prochaines années :', 'Ratteb fin bghiti flousna ymchiw lwel f 5 snin l-jaya:', {
    choices: [
      opt('home_fund', 'Dream home / living space fund', 'Fonds pour notre futur chez-nous', 'Dar l-ahlam'),
      opt('travel_fund', 'Couple travel & adventure fund', 'Cagnotte voyages ensemble', 'Sandouq s-safar'),
      opt('investments', 'Long-term investments & entrepreneurship', 'Investissements et projets', 'L-istithmar w l-machari3'),
      opt('emergency_peace', 'Rock-solid emergency peace fund', 'Fonds de sécurité solide', 'Sandouq l-aman'),
    ],
  }),
  q(14, 18, 'multi_select', 'lifestyle', 'Pick the lifestyle luxuries that actually matter to you (no hype, just real joy):', 'Choisis les petits luxes du quotidien qui comptent vraiment pour toi :', 'Khtar l-hajat l-zwina li katfarrahk b sah f l-hyat:', {
    choices: [
      opt('good_mattress', 'Amazing sleep quality & cozy bedding', 'Une literie ultra confortable', 'N3as mrih'),
      opt('fresh_groceries', 'Fresh, delicious, healthy ingredients', 'Des produits frais et de qualité', 'Makla sahhiya w bnina'),
      opt('time_freedom', 'Short commute & extra free evenings', 'Moins de trajets et plus de temps libre', 'L-waqt l-harr'),
      opt('travel_comfort', 'Stress-free travel logistics', 'Voyager confortablement sans stress', 'Safar mrih'),
    ],
  }),
  q(14, 19, 'emoji_reaction', 'financial', 'How do you feel when checking your savings progress after staying disciplined?', 'Quel sentiment ressens-tu quand tu vois ton épargne grandir ?', 'Chno kathass mli katchouf t-tawfir dyalk kaykbar?', {
    choices: [
      opt('calm_proud', 'Calm, proud & secure', 'Calme, fier et serein', 'Mrtah w fakhor', '🌿'),
      opt('motivated', 'Motivated to dream bigger', 'Motivé à voir plus grand', 'Mhammas l l-ahdaf', '📈'),
      opt('ready_treat', 'Ready for a small victory coffee!', 'Prêt pour un café récompense !', 'Wajed l chi qahwa!', '☕'),
      opt('grateful', 'Grateful for stability', 'Reconnaissant de cette stabilité', 'Hamed Allah', '🙏'),
    ],
  }),
  q(14, 20, 'fill_blank', 'financial', 'Complete this money philosophy:', 'Complète ta philosophie financière :', 'Kammel had l-fikra 3la l-flous:', {
    blankPrefix: { en: 'To me, money is not about showing off; it is a tool for', fr: 'Pour moi, l’argent n’est pas fait pour frimer ; c’est un outil pour', darija: 'L-flous b nissba liya machi l l-manazir, hiya wassila bach' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(14, 21, 'fill_blank', 'lifestyle', 'Complete this lifestyle wish:', 'Complète ce souhait de vie :', 'Kammel had l-omniya:', {
    blankPrefix: { en: 'I would happily spend less on random things so we could have more', fr: 'Je réduirais volontiers les dépenses inutiles pour avoir plus de', darija: 'Nqdar nnaqas mn ch-chrayan z-zayed bach ykoun 3andna ktar' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(14, 22, 'multiple_choice', 'lifestyle', 'On gifts for birthdays & Eid, what budget style feels healthiest?', 'Pour les cadeaux d’anniversaire et fêtes, quel équilibre préfères-tu ?', 'F l-hadaya d l-a3yad, chno tariqa l-mzyana?', {
    choices: [
      opt('meaningful_not_pricey', 'Thoughtful & personal matters 10x more than price', 'L’intention et la touche perso avant le prix', 'L-ma3na aham mn t-taman'),
      opt('wishlist_clues', 'Pick from subtle wishlist hints so it’s always useful & loved', 'S’inspirer d’une liste d’envies discrète', 'Nakhdo dakchi li bgha b sah'),
      opt('experiences_together', 'Spend on shared experiences & memories', 'Privilégier des expériences à vivre à deux', 'Kharija wla safar m3a ba3diyatna'),
      opt('save_big_milestone', 'Keep everyday gifts cute, go big on milestone years', 'Petits cadeaux tendres au quotidien, grand geste aux grandes dates', 'Sghir dima w kbir f l-mounasabat'),
    ],
  }),
  q(14, 23, 'true_false', 'financial', 'True or False: Starting a small side income or creative venture together someday sounds exciting.', 'Vrai ou Faux : Lancer un jour un petit projet complémentaire ensemble me tente vraiment.', 'Sah wla Ghalat: Kat3jabni fikrat ndiro chi machrou3 sghir dyalna bjouj.', { choices: TRUE_FALSE_OPTIONS }),
  q(14, 24, 'anonymous_guess', 'financial', 'Share one small "guilty pleasure" treat you think is always worth every dirham/euro:', 'Partage un petit plaisir que tu trouves toujours rentabilisé à 100% :', 'Kteb chi haja sghira dima katstahl t-taman dyalha:', null),
  q(14, 25, 'open_ended', 'financial', 'What financial lesson did you learn growing up that you want us to carry forward together?', 'Quelle leçon financière as-tu apprise en grandissant et souhaites-tu garder pour nous ?', 'Chno d-dars li t3allamti 3la l-flous w bghitina ntabqoh m3a ba3diyatna?', null),
  q(14, 26, 'open_ended', 'lifestyle', 'What does “living richly” mean to you beyond numbers in a bank account?', 'Que signifie « vivre pleinement et richement » pour toi au-delà des chiffres ?', 'Chno kat3ni lik "l-ghina l-haqiqi" bla hisab d l-bank?', null, false),

  // ==================== CHAPTER 15: TRAVEL TOGETHER (26 questions) ====================
  q(15, 1, 'multiple_choice', 'lifestyle', 'What is our absolute dream international destination together?', 'Quelle est notre destination de rêve absolue à deux ?', 'Chno hiya blad l-ahlam li bghiti nzoro bjouj?', {
    choices: [
      opt('japan_korea', 'Japan or South Korea (neon nights, shrines & street food)', 'Japon ou Corée du Sud', 'L-Yaban wla Korya'),
      opt('italy_amalfi', 'Italy (Amalfi sunsets, Florence & pasta)', 'Italie (Amalfi, Florence, Rome)', 'Italya'),
      opt('bali_maldives', 'Tropical island retreat (Bali, Maldives, Zanzibar)', 'Île paradisiaque (Bali, Maldives, Zanzibar)', 'Jazira istiwa2iya'),
      opt('swiss_scandi', 'Switzerland / Norway (lakes, trains & snowy peaks)', 'Suisse ou Norvège (lacs et sommets)', 'Swisra wla Norvej'),
    ],
  }),
  q(15, 2, 'multiple_choice', 'lifestyle', 'What is our dream Moroccan getaway together?', 'Quelle est notre escapade marocaine idéale ensemble ?', 'Fin bghiti nssafro f l-Maghrib m3a ba3diyatna?', {
    choices: [
      opt('chefchaouen_north', 'Chefchaouen & Tangier sea breeze', 'Chefchaouen et Tanger', 'Chefchaouen w Tanja'),
      opt('marrakech_atlas', 'Marrakech riad & Atlas Mountains sunset', 'Riad à Marrakech et montagnes de l’Atlas', 'Marrakech w l-Atlas'),
      opt('dakhla_south', 'Dakhla lagoon or Merzouga desert dunes', 'Lagune de Dakhla ou dunes de Merzouga', 'Dakhla wla Merzouga'),
      opt('essaouira', 'Essaouira ocean walls & fresh seafood', 'Essaouira face à l’Atlantique', 'Essaouira'),
    ],
  }),
  q(15, 3, 'this_or_that', 'lifestyle', 'Airport habit: arrive 3 hours early with snacks or breeze through security 50 minutes before boarding?', 'À l’aéroport : arriver 3h à l’avance tranquille ou passer la sécurité 50 min avant ?', 'F l-matar: njiw 3 swaya qbel wla f akher waqt?', {
    choices: [opt('3h_early', '3 hours early, coffee in hand', '3h avant, café à la main', '3 swaya qbel'), opt('50m_breeze', 'Smooth quick arrival', 'Arrivée rapide et fluide', 'Qrib l-iqla3')],
  }),
  q(15, 4, 'this_or_that', 'lifestyle', 'Travel pace: pack 6 landmarks a day or pick 1 spot and soak in café vibes?', 'Rythme de voyage : voir 6 monuments par jour ou flâner lentement en terrasse ?', 'F s-safar: nchoufo 6 blays f nhar wla ngalso b chwiya f qahwa?', {
    choices: [opt('6_landmarks', 'Explore every landmark!', 'Explorer un maximum !', 'Nktachfo kolchi!'), opt('slow_vibes', 'Slow cafés & hidden alleys', 'Voyager doucement', 'B chwiya w raha')],
  }),
  q(15, 5, 'this_or_that', 'humor', 'One carry-on backpack like a minimalist or big checked suitcase with outfits for every weather?', 'Un seul bagage cabine minimaliste ou grande valise avec tenues pour chaque météo ?', 'Sac dhar khfif wla valiza kbira?', {
    choices: [opt('carry_on', 'Light carry-on minimalist', 'Léger en cabine', 'Khfif'), opt('big_suitcase', 'Big suitcase, zero regrets', 'Grande valise complète', 'Valiza kbira')],
  }),
  q(15, 6, 'rating_scale', 'lifestyle', 'From 1 to 10, how adventurous are you with trying unfamiliar local street food abroad?', 'De 1 à 10, à quel point oses-tu goûter la street-food locale inconnue en voyage ?', 'Mn 1 l 10, ch7al katjarab makla jdida f bladat n-nas?', {
    minLabel: { en: 'Stick to familiar favorites', fr: 'Valeurs sûres', darija: 'Dakchi li kan3raf' },
    maxLabel: { en: 'Try every local stall!', fr: 'Je goûte absolument tout !', darija: 'Kanjarab kolchi!' },
  }),
  q(15, 7, 'rating_scale', 'lifestyle', 'How much do you love road trips with long playlists vs. high-speed trains/flights?', 'À quel point aimes-tu les road-trips en voiture par rapport aux trains/avions ?', 'Ch7al katbghi s-safar b tomobil w l-mousiqa?', {
    minLabel: { en: 'Fast flights/trains please', fr: 'Avion ou train rapide', darija: 'Tiyara wla train' },
    maxLabel: { en: 'Road-trip obsessed!', fr: 'Fan absolu de road-trips !', darija: 'Road trip howa l-hob!' },
  }),
  q(15, 8, 'true_false', 'humor', 'True or False: Getting mildly lost while walking in a charming foreign neighborhood usually leads to our best food discovery.', 'Vrai ou Faux : Se perdre un peu à pied dans un joli quartier mène souvent au meilleur restaurant.', 'Sah wla Ghalat: Mli kantzalfo f chi mdina jdida, dima kanlqaw ahsen blasa.', { choices: TRUE_FALSE_OPTIONS }),
  q(15, 9, 'true_false', 'lifestyle', 'True or False: I always buy a small souvenir magnet, postcard, or mug from every trip we take.', 'Vrai ou Faux : J’aime rapporter un petit souvenir (aimant, carte postale, mug) de chaque voyage.', 'Sah wla Ghalat: Kanbghi nchri chi tidkar sghir mn kol safar.', { choices: TRUE_FALSE_OPTIONS }),
  q(15, 10, 'multi_select', 'lifestyle', 'Pick every travel activity you love doing together:', 'Coche toutes les activités de voyage que tu adores à deux :', 'Khtar kol l-anchita li katbghi ndiroha f s-safar:', {
    choices: [
      opt('sunrise_view', 'Waking up once for an unforgettable sunrise view', 'Se lever tôt une fois pour un lever de soleil', 'Choroq chams f chi blasa 3aliya'),
      opt('food_tour', 'Trying local bakeries, markets & street food', 'Tester marchés locaux et pâtisseries', 'L-makla l-mahalliya'),
      opt('boat_ride', 'Taking a scenic boat or sunset cruise', 'Balade en bateau au coucher du soleil', 'Falka f l-bhar'),
      opt('photo_session', 'Taking aesthetic couple photos & Polaroids', 'Faire de belles photos souvenirs à deux', 'Tsawer zwinin dyalna'),
      opt('museum_garden', 'Wandering botanical gardens & historic palaces', 'Jardins botaniques et palais historiques', 'L-hada2iq w l-qosor'),
    ],
  }),
  q(15, 11, 'ranking', 'lifestyle', 'Rank what matters most when booking where we stay on holiday:', 'Classe ce qui compte le plus dans le choix de notre hébergement en vacances :', 'Ratteb chno muhimm f l-hotel wla r-riyad f s-safar:', {
    choices: [
      opt('location_walk', 'Walkable central neighborhood', 'Quartier central où tout est à pied', 'Blasa qriba l kolchi'),
      opt('view_balcony', 'Great balcony or scenic view', 'Joli balcon ou belle vue', 'Balcon b manzar zwin'),
      opt('clean_aesthetic', 'Spotless, calm & aesthetic interior', 'Intérieur propre, calme et esthétique', 'Nqi w zwin'),
      opt('breakfast_included', 'Amazing included breakfast', 'Super petit-déjeuner inclus', 'Ftor zwin'),
    ],
  }),
  q(15, 12, 'scenario', 'humor', 'It pours rain on the exact day we planned a full outdoor sightseeing tour. What is our move?', 'Il pleut des cordes le jour prévu pour visiter toute la ville à pied. Quel est notre plan ?', 'Tahat chta bzzaf f nhar li khattatna lih l-tsarya. Chno ndiro?', {
    choices: [
      opt('cozy_cafe', 'Duck into a historic café, order warm drinks & play cards', 'Se réfugier dans un café chaleureux et jouer aux cartes', 'Ndkhlo l chi qahwa dafya w nl3bo carta'),
      opt('museum_swap', 'Swap to a museum, indoor bazaar, or cooking class', 'Visiter un musée, marché couvert ou atelier cuisine', 'Nmchiw l mathaf wla soq mghatti'),
      opt('umbrellas_walk', 'Buy cute umbrellas and walk in the rain anyway!', 'Acheter de jolis parapluies et marcher sous la pluie !', 'Nachriw mdallat w ntmachaw taht chta!'),
      opt('hotel_spa', 'Turn it into a slow cozy afternoon rest & room-service movie', 'Transformer l’après-midi en cocooning détente', 'Nrtaho f l-hotel m3a film'),
    ],
  }),
  q(15, 13, 'predict_partner', 'lifestyle', 'On vacation, what wakes my partner up excited at 8:00 AM?', 'En vacances, qu’est-ce qui réveille ton partenaire plein d’entrain à 8h du matin ?', 'F s-safar, chno li yqdar yfiyeq charik dyalk bakri farhan?', {
    hasPrediction: true,
    choices: [
      opt('hotel_breakfast', 'The promise of a fresh buffet/local breakfast!', 'La promesse d’un super petit-déjeuner !', 'L-ftor d s-sbah!'),
      opt('empty_streets', 'Catching quiet morning streets before crowds arrive', 'Profiter des rues calmes avant la foule', 'Znaqi khawyin qbel zham'),
      opt('excursion_boat', 'An exciting day excursion or boat tour', 'Une excursion ou sortie en bateau', 'Khrija wla markab'),
      opt('nothing_sleep', 'Honestly, nothing—we are sleeping until 10 AM!', 'En vrai rien — on dort jusqu’à 10h !', 'Walo, n-n3as htal 10!'),
    ],
  }),
  q(15, 14, 'predict_partner', 'humor', 'What is my partner guaranteed to overpack or bring “just in case”?', 'Qu’est-ce que ton partenaire emporte toujours « au cas où » dans sa valise ?', 'Chno dima kayhaz charik dyalk f s-safar ihtiyat?', {
    hasPrediction: true,
    choices: [
      opt('extra_shoes', '3 extra pairs of shoes/outfits', '3 paires de chaussures ou tenues en trop', 'Sbabat w hwayej zaydin'),
      opt('mini_pharmacy', 'A full mini-pharmacy & band-aids for every scenario', 'Une mini pharmacie complète', 'Dwa w fasma l kolchi'),
      opt('snacks_chargers', 'Snacks, power banks & 4 charging cables', 'Snacks, batteries externes et câbles', 'Makla w chargorat'),
      opt('camera_sunglasses', 'Multiple sunglasses & camera gear', 'Plusieurs lunettes et appareil photo', 'Naddarat w camera'),
    ],
  }),
  q(15, 15, 'whos_more_likely', 'lifestyle', 'Who saves 40 food & café pins on Google Maps before every trip?', 'Qui enregistre 40 adresses de cafés et restos sur la carte avant chaque voyage ?', 'Chkon li kayssajjel 40 blasa d l-makla f Google Maps qbel s-safar?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(15, 16, 'whos_more_likely', 'humor', 'Who takes 15 minutes picking the exact angle for a couple sunset photo?', 'Qui prend 15 minutes pour trouver l’angle parfait de la photo au coucher du soleil ?', 'Chkon li kaybqa 15 dqiqa yqadd f l-angle d taswira?', { choices: WHOS_MORE_LIKELY_OPTIONS }),
  q(15, 17, 'emoji_reaction', 'lifestyle', 'Pick the travel mood you’re craving most next:', 'Choisis l’ambiance de voyage dont tu as le plus envie prochainement :', 'Achmn naw3 dyal s-safar twahechti?', {
    choices: [
      opt('coastal', 'Sunlit coastal breeze', 'Soleil et brise côtière', 'Chams w bhar', '🏝️'),
      opt('historic', 'Historic alleys & architecture', 'Ruelles historiques et culture', 'Mdina qdima w tarikh', '🕌'),
      opt('alpine', 'Misty peaks & cozy lodges', 'Montagnes et chalets doux', 'J-jbal w d-dfa', '🌲'),
      opt('culinary', 'Street-food & café hopping', 'Tournée gastronomique et cafés', 'Makla w qahawi', '🥐'),
    ],
  }),
  q(15, 18, 'fill_blank', 'lifestyle', 'Complete this travel dream:', 'Complète ce rêve d’évasion :', 'Kammel had l-hlam d s-safar:', {
    blankPrefix: { en: 'Before we turn 35, I want us to watch a sunset together in', fr: 'Avant nos 35 ans, je veux qu’on regarde un coucher de soleil ensemble à', darija: 'Qbel ma nwaslo 35 3am, bghitna nchoufo l-maghrib bjouj f' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(15, 19, 'fill_blank', 'humor', 'Complete this trip rule:', 'Complète cette règle de voyage :', 'Kammel had l-qa3ida d s-safar:', {
    blankPrefix: { en: 'No trip with us is officially complete until we', fr: 'Aucun voyage avec nous n’est complet tant qu’on n’a pas', darija: 'Hta safar ma kaykmal hta n' },
    blankSuffix: { en: '.', fr: '.', darija: '.' },
  }),
  q(15, 20, 'multiple_choice', 'lifestyle', 'What kind of souvenir actually makes our home feel warmer after a trip?', 'Quel type de souvenir rend notre maison plus chaleureuse au retour ?', 'Achmn tidkar kayzayyan dar mli kanraj3o mn s-safar?', {
    choices: [
      opt('ceramics', 'Hand-painted ceramics, bowls, or tea glasses', 'Céramique artisanale ou verres à thé', 'Fekhar wla kisan'),
      opt('photo_print', 'One framed photo print from our favorite moment', 'Une belle photo encadrée du voyage', 'Taswira m3alqa f l-hayt'),
      opt('spices_tea', 'Local spices, honey, or specialty tea/coffee', 'Épices, miel ou thé local', '3atriya wla atay'),
      opt('journal_tickets', 'A travel scrapbook with tickets & pressed flowers', 'Un carnet avec billets et petits mots', 'Daftar d dikrayat'),
    ],
  }),
  q(15, 21, 'true_false', 'emotional', 'True or False: Even a 3-hour train trip to a nearby city feels like a mini-honeymoon when we’re together.', 'Vrai ou Faux : Même un simple trajet de 3h vers une ville voisine ressemble à une mini-lune de miel ensemble.', 'Sah wla Ghalat: Hta khrija qssira l chi mdina qriba katdouz bhal chahr l-3asal m3ak.', { choices: TRUE_FALSE_OPTIONS }),
  q(15, 22, 'rating_scale', 'lifestyle', 'How important is regular travel (near or far) to your happiness as a couple (1 to 10)?', 'De 1 à 10, à quel point voyager ensemble (près ou loin) nourrit-il ton bonheur à deux ?', 'Mn 1 l 10, ch7al muhimm s-safar l sa3adtna?', {
    minLabel: { en: 'Homebodies at heart', fr: 'Très casaniers', darija: 'Kanbghiw d-dar ktar' },
    maxLabel: { en: 'Always planning the next stamp!', fr: 'Toujours prêts à repartir !', darija: 'Dima mchtaqin l s-safar!' },
  }),
  q(15, 23, 'anonymous_guess', 'lifestyle', 'Write down one hidden bucket-list place you’ve never told anyone you want to visit:', 'Écris un lieu secret que tu rêves de visiter un jour :', 'Kteb chi blasa sirriya f khabiytek katmanna tzorha:', null),
  q(15, 24, 'open_ended', 'lifestyle', 'If we booked a spontaneous weekend trip for next month, describe the perfect 3-day itinerary.', 'Si on partait 3 jours le mois prochain, décris l’itinéraire parfait.', 'Ila mchina 3 yam ch-chhar j-jay, wssaf liya ahsen programme.', null),
  q(15, 25, 'open_ended', 'emotional', 'What is your favorite thing about traveling or exploring new places specifically with me?', 'Qu’est-ce que tu préfères dans le fait d’explorer le monde précisément avec moi ?', 'Chno akthar haja kat3jabek f t-tassarya m3aya ana b d-dat?', null, false),
  q(15, 26, 'scenario', 'lifestyle', 'We arrive in a new city with only 4 evening hours left of daylight. What do we do first?', 'On arrive dans une nouvelle ville avec seulement 4h de jour devant nous. On fait quoi en premier ?', 'Wssalna l mdina jdida w bqat 4 swaya qbel l-lil. Chno ndiro?', {
    choices: [
      opt('walk_sunset', 'Drop bags and walk straight toward the best sunset viewpoint', 'Poser les sacs et marcher vers le plus beau point de vue', 'Nhatto s-sakan w namchiw nchoufo l-maghrib'),
      opt('local_dinner', 'Ask a local for the best hidden family restaurant', 'Demander à un habitant la meilleure adresse locale', 'Nsswelo 3la ahsen makla mahalliya'),
      opt('tea_peoplewatch', 'Sit at a street-side café and soak in the city’s rhythm', 'S’installer en terrasse pour sentir le rythme de la ville', 'Nglso f qahwa nchoufo ajwa2 l-mdina'),
      opt('evening_bazaar', 'Stroll through illuminated markets & grab dessert', 'Flâner dans les ruelles illuminées avec un dessert', 'Ntsaraw f l-aswaq w naklo chi haja hlowa'),
    ],
  }),
];
