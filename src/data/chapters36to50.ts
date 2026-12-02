import type { DimensionKey, QuestionSeed } from '../types/quiz.ts';
import { buildChapterQuestionsFromPack } from './chapters21to35.ts';

const PACKS_36_TO_50: Array<{
  chapter: number;
  dimension: DimensionKey;
  themeEn: string;
  themeFr: string;
  themeDarija: string;
}> = [
  { chapter: 36, dimension: 'lifestyle', themeEn: 'Pets, Plants & Nature', themeFr: 'Animaux, Plantes & Nature', themeDarija: 'T-Tabi3a w L-Hayawanat' },
  { chapter: 37, dimension: 'emotional', themeEn: 'Celebrating Little & Big Wins', themeFr: 'Célébrer Nos Victoires', themeDarija: 'Nfarho B Njahatna' },
  { chapter: 38, dimension: 'personality', themeEn: 'Spontaneity vs. Spreadsheets', themeFr: 'Improvisation ou Planification', themeDarija: 'L-Mofaja2a w T-Takhtit' },
  { chapter: 39, dimension: 'values', themeEn: 'Trust, Honesty & Safe Spaces', themeFr: 'Confiance & Sécurité', themeDarija: 'T-Tiqa w L-Aman' },
  { chapter: 40, dimension: 'communication', themeEn: 'Partner Trivia Spotlight', themeFr: 'Pleins Feux sur Toi', themeDarija: 'Ch7al Kat3rafni (2)' },
  { chapter: 41, dimension: 'humor', themeEn: 'Playful Couple Debates', themeFr: 'Débats Drôles à Deux', themeDarija: 'Niqachat Modhika' },
  { chapter: 42, dimension: 'lifestyle', themeEn: 'Memories Still to Capture', themeFr: 'Souvenirs à Créer', themeDarija: 'Dikrayat Jdida' },
  { chapter: 43, dimension: 'communication', themeEn: 'Patience & Soft Listening', themeFr: 'Patience & Écoute Douce', themeDarija: 'S-Sber w L-Isgha2' },
  { chapter: 44, dimension: 'personality', themeEn: 'Hobbies, Crafts & Hidden Skills', themeFr: 'Passions & Talents Cachés', themeDarija: 'L-Hiwayat w L-Ibda3' },
  { chapter: 45, dimension: 'values', themeEn: 'Generosity & Giving Back', themeFr: 'Générosité & Partage', themeDarija: 'L-Khair w L-Ihsan' },
  { chapter: 46, dimension: 'future', themeEn: 'Five, Ten & Twenty Years Ahead', themeFr: 'Dans 5, 10 et 20 Ans', themeDarija: 'Ba3d 5 w 10 Snin' },
  { chapter: 47, dimension: 'emotional', themeEn: 'Late-Night Balcony Talks', themeFr: 'Discussions du Soir', themeDarija: 'Hadrat L-Lil' },
  { chapter: 48, dimension: 'communication', themeEn: 'Teamwork in Real Life', themeFr: 'Esprit d’Équipe', themeDarija: 'Yed F Yed' },
  { chapter: 49, dimension: 'emotional', themeEn: 'Gratitude & Counting Blessings', themeFr: 'Gratitude & Reconnaissance', themeDarija: 'L-Hamd w Ch-Chokr' },
  { chapter: 50, dimension: 'future', themeEn: 'Our Continuing Universe', themeFr: 'Notre Univers Infini', themeDarija: 'Qissatna Li Ma Katsalich' },
];

export const CHAPTERS_36_TO_50: QuestionSeed[] = PACKS_36_TO_50.flatMap((cfg) =>
  buildChapterQuestionsFromPack({
    chapter: cfg.chapter,
    dimension: cfg.dimension,
    themeEn: cfg.themeEn,
    themeFr: cfg.themeFr,
    themeDarija: cfg.themeDarija,
    whosLikely: [
      [`In ${cfg.themeEn}, who notices the subtle beauty first?`, `Dans « ${cfg.themeFr} », qui remarque les détails subtils en premier ?`, `F ${cfg.themeDarija}, chkon li kaylahad l-jamal s-sghir lwel?`],
      [`Who laughs hardest when something unexpected happens during ${cfg.themeEn}?`, `Qui rit le plus fort pendant « ${cfg.themeFr} » ?`, `Chkon li kaydhak bzzaf f ${cfg.themeDarija}?`],
      [`Who keeps a soft reminder or photo from ${cfg.themeEn}?`, `Qui garde précieusement un souvenir de « ${cfg.themeFr} » ?`, `Chkon li kayhtafed b dikra mn ${cfg.themeDarija}?`],
      [`Who takes the calm steady lead in ${cfg.themeEn}?`, `Qui garde le cap avec calme dans « ${cfg.themeFr} » ?`, `Chkon li kaykoun hadii f ${cfg.themeDarija}?`],
    ],
    thisOrThat: [
      [`For ${cfg.themeEn}: Gentle quiet moment or lively celebration?`, `Pour « ${cfg.themeFr} » : instant calme ou grande fête ?`, `F ${cfg.themeDarija}: lahda had2a wla farha kbira?`, `calm_${cfg.chapter}`, 'Gentle quiet moment', 'Instant calme', `joy_${cfg.chapter}`, 'Lively celebration'],
      [`${cfg.themeEn} style: Handmade heart or curated surprise?`, `Style « ${cfg.themeFr} » : fait main ou surprise préparée ?`, `Tariqat ${cfg.themeDarija}: msaweb b l-yed wla mofaja2a?`, `craft_${cfg.chapter}`, 'Handmade from the heart', 'Fait main', `curate_${cfg.chapter}`, 'Thoughtful curated plan'],
      [`Sharing ${cfg.themeEn}: Spoken voice note or written keepsake note?`, `Partager « ${cfg.themeFr} » : note vocale ou mot écrit ?`, `Tcharak ${cfg.themeDarija}: vocal wla briya?`, `voice_${cfg.chapter}`, 'Warm voice note', 'Note vocale', `note_${cfg.chapter}`, 'Written keepsake note'],
      [`Looking ahead on ${cfg.themeEn}: Big bold dream or steady daily steps?`, `Vision « ${cfg.themeFr} » : grand rêve ou petits pas quotidiens ?`, `Mostaqbal ${cfg.themeDarija}: holm kbir wla khatawat yawmiya?`, `dream_${cfg.chapter}`, 'Big bold dream', 'Grand rêve', `steps_${cfg.chapter}`, 'Steady daily steps'],
    ],
    predictItems: [
      [`What would make your partner smile instantly around ${cfg.themeEn}?`, `Qu’est-ce qui le ferait sourire immédiatement à propos de « ${cfg.themeFr} » ?`, `Chno li kaydahhak charik dyalk f ${cfg.themeDarija}?`, ['A heartfelt note', 'Mint tea together', 'Inside joke callback', 'Uninterrupted time']],
      [`What kind of support feels best to your partner during ${cfg.themeEn}?`, `Quel soutien apprécie-t-il le plus dans « ${tOr(cfg.themeFr)} » ?`, `Achmn mosanada kat3jeb charik dyalk f ${cfg.themeDarija}?`, ['Warm reassurance', 'Quiet company', 'Practical teamwork', 'Playful distraction']],
      [`Which memory or vibe fits your partner’s ideal ${cfg.themeEn}?`, `Quelle ambiance correspond le mieux à son « ${cfg.themeFr} » idéal ?`, `Achmn jaww kaynasab ${cfg.themeDarija} dyal charik dyalk?`, ['Golden sunset calm', 'Rainy afternoon indoors', 'Road-trip playlist energy', 'Warm family gathering']],
    ],
    trueFalseItems: [
      [`True or False: ${cfg.themeEn} becomes richer every year we intentionally nurture it.`, `Vrai ou Faux : « ${cfg.themeFr} » grandit chaque année quand on en prend soin.`, `Sah wla Ghalat: ${cfg.themeDarija} katakbar kol 3am mli kanahtamo biha.`],
      [`True or False: Even when busy, 10 honest minutes together protect the warmth of ${cfg.themeEn}.`, `Vrai ou Faux : Même pressés, 10 minutes sincères suffisent à nourrir « ${cfg.themeFr} ».`, `Sah wla Ghalat: 10 dqayeq b sidq katqawi ${cfg.themeDarija}.`],
      [`True or False: Respecting each other’s pace is key to enjoying ${cfg.themeEn}.`, `Vrai ou Faux : Respecter le rythme de l’autre est essentiel pour « ${cfg.themeFr} ».`, `Sah wla Ghalat: Ihtiram waqt kol wahed asas f ${cfg.themeDarija}.`],
    ],
    ratingItems: [
      [`From 1 to 10, how deeply does ${cfg.themeEn} reflect who you are today?`, `De 1 à 10, à quel point « ${cfg.themeFr} » te ressemble aujourd’hui ?`, `Mn 1 l 10, ch7al ${cfg.themeDarija} kat3abbar 3lik l-youm?`],
      [`From 1 to 10, how excited are you to grow together in ${cfg.themeEn}?`, `De 1 à 10, à quel point as-tu hâte d’explorer « ${cfg.themeFr} » ensemble ?`, `Mn 1 l 10, ch7al farhan bach t3icho ${cfg.themeDarija} bjouj?`],
      [`From 1 to 10, how safe and seen do you feel sharing ${cfg.themeEn} with your partner?`, `De 1 à 10, te sens-tu compris(e) sur « ${cfg.themeFr} » ?`, `Mn 1 l 10, ch7al kathes b l-aman f ${cfg.themeDarija}?`],
    ],
    openItems: [
      [`Write one sentence of gratitude or hope connected to ${cfg.themeEn}:`, `Écris une phrase d’espoir ou de gratitude liée à « ${cfg.themeFr} » :`, `Kteb jomla d chokr wla amal 3la ${cfg.themeDarija}:`],
      [`What subtle thing does your partner do in ${cfg.themeEn} that deserves applause?`, `Quelle belle chose fait ton partenaire dans « ${cfg.themeFr} » ?`, `Chno wahd l-haja zwina kaydirha charik dyalk f ${cfg.themeDarija}?`],
      [`How would you title our chapter on ${cfg.themeEn} ten years from now?`, `Quel titre donnerais-tu à « ${cfg.themeFr} » dans dix ans ?`, `Chno tsammi had l-fassl d ${cfg.themeDarija} ba3d 10 snin?`],
    ],
    scenarioItems: [
      [`We have an unexpected free afternoon dedicated completely to ${cfg.themeEn}. How do we spend it?`, `Un après-midi libre rien que pour « ${cfg.themeFr} » :`, `3andkom 3chiya kamla fargha l ${cfg.themeDarija}. Chno diro?`, 'Keep it simple, warm & unplugged', 'Document one favorite photo & laugh together'],
      [`One of us feels low-energy while the other is excited about ${cfg.themeEn}. What feels kindest?`, `L’un est fatigué pendant que l’autre est plein d’entrain sur « ${cfg.themeFr} » :`, `Wahed 3ayyan w lakhor nachat f ${cfg.themeDarija}:`, 'Adapt softly to comfort & low-pressure joy', 'Save the energetic part for tomorrow & cuddle up with tea'],
      [`When future Idriss & Imane re-read your answers in ${cfg.themeEn}, what reminder do you leave them?`, `Quel rappel laissez-vous au couple du futur sur « ${cfg.themeFr} » ?`, `Chno l-kalma li tkhalliwha l Idriss w Imane d l-mostaqbal f ${cfg.themeDarija}?`, 'Never stop choosing patience, mercy & humor', 'Always celebrate how far we have come together'],
    ],
  })
);

function tOr(s: string): string {
  return s;
}
