import type { DimensionKey, QuestionSeed } from '../types/quiz.ts';
import { opt, q, TRUE_FALSE_OPTIONS, WHOS_MORE_LIKELY_OPTIONS } from './chapters1to5.ts';

interface ChapterTopicPack {
  chapter: number;
  dimension: DimensionKey;
  themeEn: string;
  themeFr: string;
  themeDarija: string;
  whosLikely: Array<[string, string, string]>;
  thisOrThat: Array<[string, string, string, string, string, string, string, string]>;
  predictItems: Array<[string, string, string, string[]]>;
  trueFalseItems: Array<[string, string, string]>;
  ratingItems: Array<[string, string, string]>;
  openItems: Array<[string, string, string]>;
  scenarioItems: Array<[string, string, string, string, string]>;
}

export function buildChapterQuestionsFromPack(pack: ChapterTopicPack): QuestionSeed[] {
  const out: QuestionSeed[] = [];
  let idx = 1;

  for (const [en, fr, da] of pack.whosLikely) {
    out.push(
      q(pack.chapter, idx++, 'whos_more_likely', pack.dimension, en, fr, da, {
        choices: WHOS_MORE_LIKELY_OPTIONS,
      })
    );
  }

  for (const [en, fr, da, vA, lAEn, lAFr, vB, lBEn] of pack.thisOrThat) {
    out.push(
      q(pack.chapter, idx++, 'this_or_that', pack.dimension, en, fr, da, {
        choices: [
          opt(vA, lAEn, lAFr, lAEn),
          opt(vB, lBEn, lBEn, lBEn),
        ],
      })
    );
  }

  for (const [en, fr, da, optsList] of pack.predictItems) {
    out.push(
      q(pack.chapter, idx++, 'predict_partner', pack.dimension, en, fr, da, {
        hasPrediction: true,
        choices: optsList.map((label, k) => opt(`p_${pack.chapter}_${k}`, label, label, label)),
      })
    );
  }

  for (const [en, fr, da] of pack.trueFalseItems) {
    out.push(
      q(pack.chapter, idx++, 'true_false', pack.dimension, en, fr, da, {
        choices: TRUE_FALSE_OPTIONS,
      })
    );
  }

  for (const [en, fr, da] of pack.ratingItems) {
    out.push(
      q(pack.chapter, idx++, 'rating_scale', pack.dimension, en, fr, da, {
        minLabel: { en: 'Rarely / Low', fr: 'Rarement', darija: 'Qlil' },
        maxLabel: { en: 'Always / Deeply', fr: 'Toujours', darija: 'Dima / Bzzaf' },
      })
    );
  }

  for (const [en, fr, da] of pack.openItems) {
    out.push(q(pack.chapter, idx++, 'open_ended', pack.dimension, en, fr, da, null));
  }

  for (const [en, fr, da, choiceA, choiceB] of pack.scenarioItems) {
    out.push(
      q(pack.chapter, idx++, 'scenario', pack.dimension, en, fr, da, {
        choices: [
          opt('opt_a', choiceA, choiceA, choiceA),
          opt('opt_b', choiceB, choiceB, choiceB),
          opt('opt_both', 'Talk it through playfully together', 'En discuter ensemble avec douceur', 'Nhdro fiha b da7k w lutf'),
        ],
      })
    );
  }

  // Fill up to 34 questions per chapter using distinct format prompts tailored to the chapter theme
  const extraFormats: Array<() => QuestionSeed> = [
    () =>
      q(
        pack.chapter,
        idx++,
        'emoji_reaction',
        pack.dimension,
        `Pick the emoji that best represents how you feel about ${pack.themeEn}:`,
        `Choisis l'émoji qui résume le mieux « ${pack.themeFr} » :`,
        `Khtar l-emoji li kay3abbar 3la ${pack.themeDarija}:`,
        {
          choices: [
            opt('warm', 'Warm & Cozy', 'Chaleureux', 'Dafi w zwin', '🥰'),
            opt('spark', 'Exciting & Fun', 'Excitant', 'Chayeq', '✨'),
            opt('calm', 'Peaceful & Steady', 'Paisible', 'Hadi2', '🕊️'),
            opt('laugh', 'Pure Laughter', 'Fous rires', 'Da7k', '😂'),
          ],
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'fill_blank',
        pack.dimension,
        `Complete the thought about ${pack.themeEn}: "The best part of sharing this with you is ___"`,
        `Complète cette phrase sur « ${pack.themeFr} » : « Le plus beau avec toi, c’est ___ »`,
        `Kammal had l-jomla 3la ${pack.themeDarija}: "Ahsen haja m3ak f hadchi hia ___"`,
        {
          blankPrefix: { en: 'The best part is', fr: 'Le plus beau est', darija: 'Ahsen haja hia' },
          blankSuffix: { en: 'together', fr: 'ensemble', darija: 'bjouj' },
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'multiple_choice',
        pack.dimension,
        `When it comes to ${pack.themeEn}, what strengthens Idriss & Imane the most?`,
        `Pour « ${pack.themeFr} », qu’est-ce qui renforce le plus votre duo ?`,
        `F ${pack.themeDarija}, chno li kayqawi l-3alaqa bin Idriss w Imane ktar?`,
        {
          choices: [
            opt('ritual', 'Turning small routines into shared rituals', 'Transformer le quotidien en rituels', '3adat yawmiya zwina'),
            opt('listening', 'Being patient & curious about each other', 'Rester patient et curieux de l’autre', 'S-sber w l-isgha2'),
            opt('humor', 'Keeping humor alive on busy days', 'Garder le sens de l’humour', 'Da7k wakha l-waqt s3ib'),
            opt('planning', 'Setting gentle intentions together', 'Poser des intentions claires ensemble', 'Takhtit b hodo2'),
          ],
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'multi_select',
        pack.dimension,
        `Select every detail you enjoy during ${pack.themeEn}:`,
        `Sélectionne tout ce que tu apprécies dans « ${pack.themeFr} » :`,
        `Khtar ga3 t-tafassil li kat3ajbek f ${pack.themeDarija}:`,
        {
          choices: [
            opt('tea', 'Warm mint tea or coffee nearby', 'Un thé ou café chaud tout près', 'Atay skhon wla qahwa'),
            opt('music', 'Soft background music', 'Une musique douce en fond', 'Mousiqa had2a'),
            opt('talk', 'Unrushed honest conversation', 'Une vraie discussion sans pression', 'Hadra b hodo2'),
            opt('photos', 'Saving one memory or photo afterward', 'Garder une photo souvenir', 'Tswira l-dikra'),
          ],
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'ranking',
        pack.dimension,
        `Rank what matters most to you in ${pack.themeEn} (1st to 4th):`,
        `Classe ce qui compte le plus dans « ${pack.themeFr} » (1er au 4e) :`,
        `Ratteb chno muhimm ktar f ${pack.themeDarija} mn 1 l 4:`,
        {
          choices: [
            opt('r_calm', 'Calmness & emotional safety', 'Calme et sécurité émotionnelle', 'R-raha w l-aman'),
            opt('r_fun', 'Playfulness & laughter', 'Complicité et rires', 'Da7k w l-marah'),
            opt('r_trust', 'Mutual reliability', 'Fiabilité mutuelle', 'T-tiqa'),
            opt('r_growth', 'Learning together', 'Apprendre ensemble', 'Nta3almo bjouj'),
          ],
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'anonymous_guess',
        pack.dimension,
        `Blind card for ${pack.themeEn}: Which word immediately comes to mind first?`,
        `Carte secrète « ${pack.themeFr} » : quel mot te vient en premier ?`,
        `Karta sirriya l ${pack.themeDarija}: achmn kalma jat f balek lwla?`,
        {
          choices: [
            opt('comfort', 'Comfort', 'Réconfort', 'Raha'),
            opt('adventure', 'Adventure', 'Aventure', 'Moghamara'),
            opt('tenderness', 'Tenderness', 'Tendresse', 'Hanan'),
            opt('joy', 'Joy', 'Joie', 'Farah'),
          ],
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'emoji_reaction',
        pack.dimension,
        `Pick the emoji that captures your wish for Idriss & Imane in ${pack.themeEn}:`,
        `Choisis l'émoji de ton souhait pour nous deux dans « ${pack.themeFr} » :`,
        `Khtar emoji l-omnia dyalk f ${pack.themeDarija}:`,
        {
          choices: [
            opt('blessing', 'Baraka & Grace', 'Bénédiction', 'L-Baraka', '🤲'),
            opt('sparkle', 'Everyday Magic', 'Magie douce', 'S-Sihr l-hadi2', '🌟'),
            opt('anchor', 'Steady Anchor', 'Ancrage solide', 'T-Tabat', '⚓'),
            opt('bloom', 'Growing Together', 'Grandir à deux', 'Nomo bjouj', '🌿'),
          ],
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'fill_blank',
        pack.dimension,
        `Finish this reassurance about ${pack.themeEn}: "Whenever life gets busy around this, I promise to ___"`,
        `Complète cette promesse sur « ${pack.themeFr} » : « Quand tout s’accélère, je promets de ___ »`,
        `Kammal had l-wa3d f ${pack.themeDarija}: "Mli tkon d-donia 3amra, kanwa3dek b ___"`,
        {
          blankPrefix: { en: 'I promise to', fr: 'Je promets de', darija: 'Kanwa3dek' },
          blankSuffix: { en: 'with gentleness', fr: 'avec douceur', darija: 'b kol lutf' },
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'multiple_choice',
        pack.dimension,
        `If we celebrate a milestone in ${pack.themeEn}, which mini-reward fits us best?`,
        `Pour célébrer une étape dans « ${pack.themeFr} », quelle petite récompense nous ressemble ?`,
        `Ila htafalna b chi injaz f ${pack.themeDarija}, chno l-mokafa2a l-monasiba?`,
        {
          choices: [
            opt('tea_walk', 'Sunset walk + fresh mint tea', 'Balade au coucher du soleil + thé', 'Khorja f l-ghorob + atay'),
            opt('photo_page', 'Add a keepsake photo & date caption', 'Ajouter une photo souvenir datée', 'Tswira w ta3liq f l-album'),
            opt('cook_treat', 'Cook or bake our favorite treat', 'Cuisiner notre douceur préférée', 'Ntiybo chi chhiwa'),
            opt('voice_letter', 'Record a heartfelt 1-minute voice note', 'Enregistrer un vocal sincère', 'Vocal mn l-qalb'),
          ],
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'multi_select',
        pack.dimension,
        `Check every gentle boundary or habit that keeps ${pack.themeEn} healthy:`,
        `Coche les habitudes qui gardent « ${pack.themeFr} » sain et joyeux :`,
        `Khtar l-3adat li katkhalli ${pack.themeDarija} dima mziana:`,
        {
          choices: [
            opt('patience', 'Giving each other grace on tired days', 'Rester indulgent les jours de fatigue', 'T-tasamoh mli nkono 3ayyanin'),
            opt('clarity', 'Saying what we need kindly instead of guessing', 'Exprimer ses besoins avec douceur', 'L-wodooh b lutf'),
            opt('no_score', 'Never keeping score of small favors', 'Ne jamais compter les petits efforts', 'Ma nhsbouch 3la ba3diyatna'),
            opt('humor_reset', 'Using a soft laugh to break tiny tension', 'Détendre l’atmosphère avec un sourire', 'Dahka khfifa tfi t-tawator'),
          ],
        }
      ),
    () =>
      q(
        pack.chapter,
        idx++,
        'ranking',
        pack.dimension,
        `Order your favorite ways Idriss & Imane stay connected around ${pack.themeEn}:`,
        `Classe vos façons préférées de rester connectés sur « ${pack.themeFr} » :`,
        `Ratteb tariqtek l-mofaddala f ${pack.themeDarija}:`,
        {
          choices: [
            opt('c_voice', 'Warm voice messages', 'Notes vocales chaleureuses', 'Murasalat sawtiya'),
            opt('c_plan', 'Shared calendar & checklists', 'Agenda et listes partagées', 'Takhtit mochtarak'),
            opt('c_prayer', 'Quiet dua / good wishes', 'Doua et pensées bienveillantes', 'D-do3a2 b l-khair'),
            opt('c_gift', 'Tiny thoughtful surprises', 'Petites surprises du quotidien', 'Mofaja2at sghira'),
          ],
        }
      ),
  ];

  let extraCursor = 0;
  while (out.length < 34) {
    out.push(extraFormats[extraCursor % extraFormats.length]());
    extraCursor++;
  }
  return out;
}

const PACKS_21_TO_35: ChapterTopicPack[] = [
  {
    chapter: 21,
    dimension: 'lifestyle',
    themeEn: 'Everyday Routines',
    themeFr: 'Routines du Quotidien',
    themeDarija: 'L-Hyat L-Yawmiya',
    whosLikely: [
      ['Who hits the snooze button more times in the morning?', 'Qui appuie le plus sur snooze le matin ?', 'Chkon li kayzid l-monabbih ktar f s-sbah?'],
      ['Who makes coffee or mint tea faster and better?', 'Qui prépare le café ou le thé plus vite ?', 'Chkon li kaywajjad atay wla qahwa hsen?'],
      ['Who always forgets where they left their keys?', 'Qui oublie le plus souvent où sont ses clés ?', 'Chkon li dima kaynsa fin hat s-sarout?'],
      ['Who stays up reading or scrolling past bedtime?', 'Qui reste réveillé tard le soir ?', 'Chkon li kayshor f l-lil ktar?'],
    ],
    thisOrThat: [
      ['Early 7 AM quiet walks or cozy 11 AM weekend brunches?', 'Balades à 7h ou brunch à 11h ?', 'Mchi b s-sbah bakri wla ftor m3attal?', 'early_walk', '7 AM quiet walk', 'Balade matinale', 'brunch', 'Cozy 11 AM brunch'],
      ['Tidy kitchen before sleep or clean first thing tomorrow?', 'Cuisine rangée avant de dormir ou le lendemain ?', 'Kozina mrattba qbel n3as wla ghedda?', 'tidy_night', 'Tidy before bed', 'Ranger le soir', 'morning_clean', 'Fresh morning reset'],
      ['Paper to-do list or digital calendar checklist?', 'Liste papier ou application partagée ?', 'Warqa w stilo wla tatbiq?', 'paper_list', 'Paper checklist', 'Liste papier', 'app_list', 'Shared app list'],
      ['Hot breakfast or sweet pastry & tea?', 'Petit-déjeuner salé ou sucré & thé ?', 'Ftor maleh wla halwa w atay?', 'savory', 'Savory breakfast', 'Salé', 'sweet_tea', 'Pastry & mint tea'],
    ],
    predictItems: [
      ['What is the first thing your partner checks right after waking up?', 'Quelle est la première chose que ton partenaire vérifie au réveil ?', 'Chno awel haja kaydirha charik dyalk mli kayfiq?', ['Your morning message', 'Time & schedule', 'Coffee / water', 'Stretching quietly']],
      ['How long does your partner realistically take to get ready to go out?', 'Combien de temps lui faut-il pour se préparer ?', 'Ch7al d l-waqt kayakhod bach ywajjad rasso?', ['Under 15 minutes', '25–40 minutes', 'Close to an hour', 'Depends on the outfit mood']],
      ['What instantly ruins your partner’s morning flow?', 'Qu’est-ce qui gâche vite sa matinée ?', 'Chno li kaykhsar lih s-sbah?', ['Rushing out the door', 'Cold tea/coffee', 'Missing an alarm', 'Loud noise too early']],
    ],
    trueFalseItems: [
      ['True or False: Five peaceful minutes talking before starting the day changes my whole mood.', 'Vrai ou Faux : Cinq minutes calmes ensemble changent toute ma journée.', 'Sah wla Ghalat: Khamsa dqayeq d hadra zwina f s-sbah katbaddal nhar kaml.'],
      ['True or False: I secretly enjoy running errands when we turn it into a two-person hangout.', 'Vrai ou Faux : Faire les courses devient amusant quand on y va ensemble.', 'Sah wla Ghalat: T-taqdiya katwli zwina mli kankono bjouj.'],
      ['True or False: Keeping Sunday evening calm helps me enter Monday peacefully.', 'Vrai ou Faux : Un dimanche soir calme prépare bien la semaine.', 'Sah wla Ghalat: L-had f l-3chiya b hado2 kay3ti taqa l simana.'],
    ],
    ratingItems: [
      ['From 1 to 10, how structured is your ideal daily schedule?', 'De 1 à 10, à quel point aimes-tu avoir une routine structurée ?', 'Mn 1 l 10, ch7al katbghi n-nizam f nharek?'],
      ['From 1 to 10, how refreshed do you feel when waking up naturally without an alarm?', 'De 1 à 10, comment te sens-tu sans réveil ?', 'Mn 1 l 10, ch7al kathes b r-raha mli katfiq bla monabbih?'],
      ['From 1 to 10, how much do little good-morning texts brighten your day?', 'De 1 à 10, à quel point un message du matin illumine ta journée ?', 'Mn 1 l 10, ch7al kayfarrahak message s-sbah?'],
    ],
    openItems: [
      ['Describe your ideal ordinary Tuesday from sunrise to bedtime when we live together:', 'Décris un mardi ordinaire idéal ensemble :', 'Wssaf nhar t-tlat 3adi w zwin mli nkono f dar wahda:'],
      ['What tiny evening habit would you love us to keep forever?', 'Quel petit rituel du soir aimerais-tu garder pour toujours ?', 'Chno l-3ada l-zwina d l-lil li bghiti nbqaw ndiroha dima?'],
      ['What household task do you genuinely not mind doing while chatting?', 'Quelle tâche ménagère ne te dérange pas du tout ?', 'Achmn chghol f dar ma kaydiqakch tdiro?'],
    ],
    scenarioItems: [
      ['One of us wakes up way earlier on a Saturday while the other wants one extra hour of sleep. What happens?', 'L’un se réveille tôt le samedi pendant que l’autre dort encore. Que fais-tu ?', 'Wahed faq bakri nhar sebt w l-akhor baqi na3as. Chno kaydir?', 'Quietly prepare warm tea/breakfast & let them rest', 'Tiqto b qobla khfifa mli yqarrab yfiq'],
      ['Both of us finished exhausting work/study days and neither wants to cook. What is Plan B?', 'Journée épuisante pour tous les deux, personne n’a envie de cuisiner :', 'Nharkom kan tqil bjouj w hta wahed ma qader ytiyeb:', 'Order favorite comfort food & watch something cozy', 'Make simple eggs, olives & atay in 10 minutes'],
      ['We notice we only have 20 free minutes together before evening plans. How do we use them?', 'Seulement 20 minutes libres ensemble ce soir :', '3andkom ghir 20 dqiqa fargha bjouj l-youm:', 'Put phones face-down and catch up properly', 'Take a quick walk together around the block'],
    ],
  },
  {
    chapter: 22,
    dimension: 'lifestyle',
    themeEn: 'Food, Atay & Kitchen Vibes',
    themeFr: 'Cuisine, Atay & Saveurs',
    themeDarija: 'L-Makla w Atay',
    whosLikely: [
      ['Who steals a bite straight from the cooking pan before dinner is served?', 'Qui goûte directement dans la casserole avant de servir ?', 'Chkon li kaydoq mn t-tanjra qbel ma tthatt l-makla?'],
      ['Who adds extra spices, lemon, or harissa to everything?', 'Qui ajoute toujours plus d’épices ou de citron ?', 'Chkon li kayzid l-har wla l-hamed f kolchi?'],
      ['Who can survive happily on tea, bread, olive oil, and cheese?', 'Qui peut vivre heureux avec du pain, huile d’olive et thé ?', 'Chkon li kayqna3 b khobz, zit l-3oud w atay?'],
      ['Who takes the best food photo before eating?', 'Qui prend toujours la photo du plat avant de manger ?', 'Chkon li kayssawar t-tabsil qbel ma yakol?'],
    ],
    thisOrThat: [
      ['Sweet atay with extra mint or rich espresso / café crême?', 'Thé à la menthe ou café crème ?', 'Atay b na3na3 wla qahwa hlib?', 'mint_tea', 'Moroccan Mint Tea', 'Thé à la menthe', 'coffee', 'Rich Café Crème'],
      ['Crispy pastilla or slow-cooked Friday couscous?', 'Pastilla croustillante ou couscous du vendredi ?', 'Bastila m9armcha wla kasksou d l-jom3a?', 'pastilla', 'Crispy Pastilla', 'Pastilla', 'couscous', 'Friday Couscous'],
      ['Midnight sweet waffles or savory cheese sandwich?', 'Douceur sucrée ou sandwich salé à minuit ?', 'Chhiwa hlwa wla malha f nos l-lil?', 'sweet_midnight', 'Sweet waffles/crepes', 'Crêpe sucrée', 'savory_midnight', 'Savory grilled sandwich'],
      ['One cook + one DJ/sous-chef or cooking completely side by side?', 'Un chef + un DJ ou cuisiner à quatre mains ?', 'Wahed ytiyeb w lakhor y3awen wla bjouj?', 'chef_dj', 'Head chef + Sous-chef DJ', 'Chef + DJ', 'side_by_side', 'Cook everything together'],
    ],
    predictItems: [
      ['Which Moroccan dish feels like pure comfort food to your partner?', 'Quel plat marocain lui réchauffe immédiatement le cœur ?', 'Achmn akla maghribiya katfarah charik dyalk?', ['Msemen & honey', 'Chicken & olive tagine', 'Warm Harira soup', 'Seafood or chicken pastilla']],
      ['How does your partner take their tea or coffee?', 'Comment préfère-t-il son thé ou café ?', 'Kifach kaychrob atay wla qahwa?', ['Sweet & fragrant', 'Lightly sweet', 'Zero sugar / pure', 'Milky & creamy']],
      ['If we order dessert tonight, what is your partner choosing first?', 'Quel dessert choisit-il en premier ce soir ?', 'Ila talabto dessert had l-lila chno ykhtar?', ['Tiramisu / Chocolate fondant', 'Moroccan almond pastries', 'Crêpes / Gelato', 'Fresh fruit bowl']],
    ],
    trueFalseItems: [
      ['True or False: Cooking together with music playing is one of the best free date nights.', 'Vrai ou Faux : Cuisiner en musique est un des meilleurs rendez-vous.', 'Sah wla Ghalat: T-tyab m3a l-mousiqa mn ahsen l-awqat.'],
      ['True or False: I secretly judge restaurants by how warm their hospitality and bread are.', 'Vrai ou Faux : Je juge un resto à la qualité de son accueil et du pain.', 'Sah wla Ghalat: L-istiqbal w l-khobz kaybayno qimat l-mat3am.'],
      ['True or False: I always leave room in my stomach for dessert if it is homemade.', 'Vrai ou Faux : Il reste toujours de la place pour un dessert maison.', 'Sah wla Ghalat: Dima kayna blasa l l-halwa d dar.'],
    ],
    ratingItems: [
      ['From 1 to 10, how adventurous are you about trying unfamiliar international dishes?', 'De 1 à 10, es-tu curieux(se) de goûter de nouvelles cuisines ?', 'Mn 1 l 10, ch7al katbghi tjarreb maklat jdad?'],
      ['From 1 to 10, how important is eating dinner together without screens?', 'De 1 à 10, quelle importance accordes-tu au dîner sans écrans ?', 'Mn 1 l 10, ch7al muhimm taklo bla tilifonat?'],
      ['From 1 to 10, how confident are you making your signature dish?', 'De 1 à 10, es-tu confiant(e) sur ton plat signature ?', 'Mn 1 l 10, ch7al wateq f rassek f akla kat3raf ttiyebha?'],
    ],
    openItems: [
      ['What is your absolute comfort meal that instantly fixes a tired day?', 'Quel plat réconfortant répare ta journée ?', 'Chno hia l-akla li katansik f t-ta3ab d nhar kaml?'],
      ['What recipe from your family do you want to master and pass on together?', 'Quelle recette familiale veux-tu maîtriser ensemble ?', 'Achmn wassfa d l-3a2ila bghiti t3allmoha bjouj?'],
      ['Design our ultimate Moroccan Friday lunch table:', 'Décris notre déjeuner du vendredi idéal :', 'Wssaf t-tabla d l-ghda dyal nhar l-jom3a m3a ba3diyatna:'],
    ],
    scenarioItems: [
      ['We try baking a new dessert from scratch and the cake comes out slightly lopsided—but smells amazing. Verdict?', 'Le gâteau maison est un peu de travers mais sent divinement bon :', 'L-halwa jat m3awja chwiya walakin rihtha zwina:', 'Call it artisan rustic & eat it warm with tea!', 'Cover it playfully in extra chocolate/fruit & laugh'],
      ['Both of us are craving totally opposite cuisines on Friday night. How do we resolve it?', 'Envies opposées ce vendredi soir :', 'Kol wahed bgha makla mkhtalfa nhar jom3a:', 'Split starters/mains or flip a fun coin with a promise for next week', 'Go to a street-food market where both choices exist'],
      ['You surprise your partner with breakfast in bed—what 3 items are on the tray?', 'Tu prépares un plateau petit-déjeuner surprise :', 'Baghi tfaja2 charik dyalk b ftor f s-sbah:', 'Warm msemen, fresh juice, mint tea & a tiny note', 'Croissants, fruit bowl, espresso & a flower'],
    ],
  },
  ...Array.from({ length: 13 }, (_, offset): ChapterTopicPack => {
    const ch = 23 + offset;
    const topics: Array<[DimensionKey, string, string, string]> = [
      ['emotional', 'Music, Cinema & Stories', 'Musique, Cinéma & Récits', 'L-Mousiqa w L-Aflam'],
      ['communication', 'Distance & Staying Close', 'Distance & Proximité', 'L-Bo3d w L-Qorb'],
      ['personality', 'Friends, Crowds & Social Battery', 'Amis & Batterie Sociale', 'S-Shab w L-Jma3a'],
      ['values', 'Ramadan, Eid & Seasons', 'Ramadan, Aïd & Saisons', 'Ramadan, L-3id w L-Fosoul'],
      ['lifestyle', 'Moroccan Cities & Roads', 'Villes & Routes du Maroc', 'Moudon L-Maghrib'],
      ['communication', 'Apologies, Healing & Peace', 'Pardon, Apaisement & Paix', 'S-Smaha w S-Solh'],
      ['lifestyle', 'Phones, Texts & Wi-Fi Habits', 'Messages, Écrans & Habitudes', 'T-Tilifon w L-Misajat'],
      ['emotional', 'Health, Rest & Gentle Care', 'Santé, Repos & Douceur', 'R-Raha w S-Saha'],
      ['future', 'Work, Study & Ambition', 'Travail, Études & Ambition', 'L-Khdma w T-Tomoh'],
      ['values', 'Family & Hospitality', 'Famille & Hospitalité', 'L-3a2ila w D-Diafa'],
      ['humor', 'Curious What-If Worlds', 'Et Si ? Mondes Imaginaires', 'Takhayolat 3ajiba'],
      ['emotional', 'Gifts, Notes & Thoughtful Gestures', 'Cadeaux & Attentions', 'L-Hadaya w L-Mofaja2at'],
      ['future', 'Designing Our Cozy Sanctuary', 'Décorer Notre Cocon', 'Dikor Darna'],
    ];
    const [dim, tEn, tFr, tDa] = topics[offset];
    return {
      chapter: ch,
      dimension: dim,
      themeEn: tEn,
      themeFr: tFr,
      themeDarija: tDa,
      whosLikely: [
        [`In ${tEn}, who brings the spontaneous spark first?`, `Dans « ${tFr} », qui apporte l’étincelle spontanée ?`, `F ${tDa}, chkon li kaybda l-mubadara lwel?`],
        [`Who remembers the tiny funny details of ${tEn}?`, `Qui se souvient des petits détails dans « ${tFr} » ?`, `Chkon li kay3qal 3la t-tafassil f ${tDa}?`],
        [`Who cares more about keeping ${tEn} peaceful and organized?`, `Qui veille à garder « ${tFr} » organisé et serein ?`, `Chkon li kayhtam b n-nizam f ${tDa}?`],
        [`Who turns ${tEn} into an inside joke faster?`, `Qui transforme « ${tFr} » en blague complice ?`, `Chkon li kaydihak l-akhor f ${tDa}?`],
      ],
      thisOrThat: [
        [`For ${tEn}: Slow cozy rhythm or energetic spontaneous energy?`, `Pour « ${tFr} » : rythme doux ou énergie spontanée ?`, `F ${tDa}: b chwiya wla b hamaas?`, `cozy_${ch}`, 'Cozy slow rhythm', 'Rythme doux', `spark_${ch}`, 'Energetic spark'],
        [`${tEn} preference: Familiar timeless tradition or brand-new twist?`, `Pour « ${tFr} » : classique intemporel ou touche originale ?`, `F ${tDa}: taqlid qdim wla chi haja jdida?`, `classic_${ch}`, 'Timeless classic', 'Classique', `novel_${ch}`, 'Fresh creative twist'],
        [`Sharing ${tEn}: Quietly just the two of us or with close loved ones?`, `Partager « ${tFr} » : juste à deux ou avec nos proches ?`, `Tcharak ${tDa}: ghir bjouj wla m3a l-ahbab?`, `duo_${ch}`, 'Just the two of us', 'Juste nous deux', `circle_${ch}`, 'Warm family/friends circle'],
        [`Timing for ${tEn}: Sunny afternoon or peaceful night vibe?`, `Moment idéal pour « ${tFr} » : après-midi ou soirée paisible ?`, `Waqt zwin l ${tDa}: l-3chiya wla l-lil?`, `day_${ch}`, 'Golden afternoon', 'Après-midi', `night_${ch}`, 'Calm lantern night'],
      ],
      predictItems: [
        [`What is your partner’s secret favorite part of ${tEn}?`, `Quel aspect de « ${tFr} » préfère-t-il en secret ?`, `Chno akthar haja kat3jeb charik dyalk f ${tDa}?`, ['Quiet warmth together', 'Playful laughter', 'Meaningful discovery', 'Creating memories']],
        [`How does your partner recharge after a busy stretch around ${tEn}?`, `Comment se ressource-t-il après « ${tFr} » ?`, `Kifach kayrtah charik dyalk mn ba3d ${tDa}?`, ['Calm call or tea', 'Solo quiet time', 'Long evening walk', 'Music & comfort snack']],
        [`What small surprise linked to ${tEn} would brighten your partner’s week?`, `Quelle petite attention liée à « ${tFr} » illuminerait sa semaine ?`, `Achmn mofaja2a sghira f ${tDa} ghadi tfarhoh?`, ['Handwritten sticky note', 'Favorite treat/drink', 'Thoughtful voice note', 'Planned mini-outing']],
      ],
      trueFalseItems: [
        [`True or False: ${tEn} feels twice as meaningful when we approach it with patience.`, `Vrai ou Faux : « ${tFr} » prend tout son sens avec patience.`, `Sah wla Ghalat: ${tDa} katwli ahla b s-sber w l-mawadda.`],
        [`True or False: Small thoughtful check-ins matter more to me than big occasional gestures around ${tEn}.`, `Vrai ou Faux : Les petites attentions régulières priment dans « ${tFr} ».`, `Sah wla Ghalat: L-ihtimam l-yawmi aham f ${tDa}.`],
        [`True or False: Our different perspectives on ${tEn} actually help us balance each other.`, `Vrai ou Faux : Nos différences dans « ${tFr} » nous équilibrent.`, `Sah wla Ghalat: Ikhtilafna f ${tDa} kaykammal ba3diyatna.`],
      ],
      ratingItems: [
        [`From 1 to 10, how energized do you feel when talking about ${tEn}?`, `De 1 à 10, quel enthousiasme ressens-tu pour « ${tFr} » ?`, `Mn 1 l 10, ch7al katstamt3 b ${tDa}?`],
        [`From 1 to 10, how aligned do you think Idriss & Imane already are on ${tEn}?`, `De 1 à 10, à quel point êtes-vous alignés sur « ${tFr} » ?`, `Mn 1 l 10, ch7al mtafqin bjouj f ${tDa}?`],
        [`From 1 to 10, how much calm does ${tEn} bring to your heart when done right?`, `De 1 à 10, combien de sérénité apporte « ${tFr} » ?`, `Mn 1 l 10, ch7al d r-raha katjib ${tDa}?`],
      ],
      openItems: [
        [`Share one honest wish or vision you have for Idriss & Imane regarding ${tEn}:`, `Partage un souhait sincère pour nous deux à propos de « ${tFr} » :`, `Charek chi omnia zwina l Idriss w Imane f ${tDa}:`],
        [`Tell a short story or memory connected to ${tEn} that shaped you:`, `Raconte un court souvenir lié à « ${tFr} » :`, `Hki chi dikra sghira 3andha 3alaqa b ${tDa}:`],
        [`What is one tiny promise we can keep around ${tEn}?`, `Quelle petite promesse pouvons-nous tenir sur « ${tFr} » ?`, `Chno wahd l-wa3d sghir nqadro nhafdo 3lih f ${tDa}?`],
      ],
      scenarioItems: [
        [`A sudden schedule change disrupts our plan around ${tEn}. What is our healthiest reaction?`, `Un imprévu bouleverse nos plans pour « ${tFr} » :`, `Tbadal l-barnamaj d ${tDa} 3la ghafla. Kifach ntasarfo?`, 'Pivot calmly together & invent Plan B', 'Turn the delay into a laugh & cozy snack'],
        [`One partner is shy about sharing an idea for ${tEn}. How should the other respond?`, `L’un hésite à proposer une idée pour « ${tFr} » :`, `Wahed fina hachman yqtareh fikra f ${tDa}:`, 'Listen warmly & cheer the creativity', 'Ask gentle questions to explore it together'],
        [`Looking back a year from now on ${tEn}, what moment would make you proudest?`, `Dans un an, quel moment lié à « ${tFr} » vous rendra le plus fier ?`, `Mn daba 3am, chno l-haja li ghadi tfarrahkom f ${tDa}?`, 'Knowing we stayed kind and consistent', 'Remembering a joyful shared milestone'],
      ],
    };
  }),
];

export const CHAPTERS_21_TO_35: QuestionSeed[] = PACKS_21_TO_35.flatMap(buildChapterQuestionsFromPack);
