import type { PartnerUsername } from './journeyLogic.ts';
import type { GameType, MultiplayerGameSession } from './i2Types.ts';

const HANGMAN_POOL = [
  'CASABLANCA',
  'CHEFCHAOUEN',
  'LANTERN',
  'STARLIGHT',
  'TAGINE',
  'SUNSET',
  'MEMORIES',
  'OCEAN',
  'ATAY',
  'SAHARA',
];

const DRAW_WORDS = [
  'Mint Tea',
  'Crescent Moon',
  'Beach Sunset',
  'Hot Air Balloon',
  'Palm Tree',
  'Camper Van',
  'Heart Envelope',
  'Mountain Cabin',
];

const FINISH_SENTENCE_PROMPTS = [
  'The very first place I want to drink mint tea with you next month is...',
  'One tiny everyday habit of yours that secretly makes me smile is...',
  'If we had an unplanned free Saturday tomorrow morning, I would whisk you away to...',
  'Ten years from now, our Sunday mornings will look like...',
];

const MIND_READING_PROMPTS = [
  {
    prompt: 'Pick the ideal shared evening right now:',
    options: ['Mint Tea & Stargazing', 'Homemade Tagine & Movie', 'Corniche Sunset Walk', 'Board Games Marathon'],
  },
  {
    prompt: 'Where would we teleport together for 48 hours?',
    options: ['Chefchaouen Blue Alleys', 'Essaouira Ocean Breeze', 'Ifrane Cozy Cabin', 'Merzouga Desert Camp'],
  },
];

const COOKING_BASKETS = [
  ['Preserved Lemon', 'Fresh Mint', 'Almonds', 'Cinnamon', 'Honey'],
  ['Tomatoes', 'Cumin', 'Olive Oil', 'Caramelized Onions', 'Saffron'],
  ['Oranges', 'Orange Blossom Water', 'Dates', 'Walnuts', 'Cardamom'],
];

const SUDOKU_PUZZLES: Array<{ grid: Array<Array<number | null>>; fixed: boolean[][] }> = [
  {
    grid: [
      [1, null, null, 4],
      [null, 4, 1, null],
      [null, 1, 4, null],
      [4, null, null, 1],
    ],
    fixed: [
      [true, false, false, true],
      [false, true, true, false],
      [false, true, true, false],
      [true, false, false, true],
    ],
  },
  {
    grid: [
      [null, 2, null, 4],
      [4, null, 2, null],
      [null, 4, null, 2],
      [2, null, 4, null],
    ],
    fixed: [
      [false, true, false, true],
      [true, false, true, false],
      [false, true, false, true],
      [true, false, true, false],
    ],
  },
];

function createChessBoard(): Array<Array<string | null>> {
  return [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    Array<string | null>(8).fill(null),
    Array<string | null>(8).fill(null),
    Array<string | null>(8).fill(null),
    Array<string | null>(8).fill(null),
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
  ];
}

function createCheckersBoard(): Array<Array<string | null>> {
  const board = Array.from({ length: 8 }, () => Array<string | null>(8).fill(null));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) board[r][c] = 'm'; // imane top
    }
  }
  for (let r = 5; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) board[r][c] = 'i'; // idriss bottom
    }
  }
  return board;
}

function generateShipCells(seedOffset: number): string[] {
  const coords: string[] = [];
  let s = (Date.now() + seedOffset * 7919) % 100000;
  while (coords.length < 4) {
    s = (s * 9301 + 49297) % 233280;
    const r = s % 6;
    const c = Math.floor(s / 6) % 6;
    const key = `${r},${c}`;
    if (!coords.includes(key)) coords.push(key);
  }
  return coords;
}

export function createInitialGameState(
  gameType: GameType,
  creator: PartnerUsername,
  extra?: {
    statements?: [string, string, string];
    lieIndex?: number;
    secretWord?: string;
    prompt?: string;
  }
): Record<string, unknown> {
  switch (gameType) {
    case 'tic_tac_toe':
      return {
        board: Array<string | null>(9).fill(null),
        symbols: { idriss: 'X', imane: 'O' },
      };
    case 'connect_four':
      return {
        board: Array.from({ length: 6 }, () => Array<string | null>(7).fill(null)),
        symbols: { idriss: 'R', imane: 'G' },
      };
    case 'rps':
      return {
        round: 1,
        scores: { idriss: 0, imane: 0 },
        choices: { idriss: null, imane: null },
        lastRoundResult: null,
      };
    case 'memory_match': {
      const icons = ['🍓', '🌙', '☕', '🌸', '✨', '🌊', '🎵', '🦋'];
      const deck = [...icons, ...icons];
      let seed = Date.now() % 100_000;
      for (let i = deck.length - 1; i > 0; i--) {
        seed = (seed * 9301 + 49297) % 233280;
        const j = seed % (i + 1);
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      return {
        deck,
        matched: Array<boolean>(16).fill(false),
        flipped: [] as number[],
        scores: { idriss: 0, imane: 0 },
      };
    }
    case 'two_truths': {
      const hasCustom =
        Array.isArray(extra?.statements) &&
        extra.statements.length === 3 &&
        extra.statements.every((s) => typeof s === 'string' && s.trim().length > 0);
      const statements = hasCustom ? extra!.statements!.map((s) => s.trim().slice(0, 180)) : [];
      const lieIndex =
        hasCustom && typeof extra?.lieIndex === 'number' && extra.lieIndex >= 0 && extra.lieIndex <= 2
          ? extra.lieIndex
          : null;
      return {
        author: creator,
        statements,
        lieIndex,
        guessIndex: null as number | null,
      };
    }
    case 'chess':
      return {
        board: createChessBoard(),
        captured: { idriss: [] as string[], imane: [] as string[] },
        lastMove: null,
      };
    case 'checkers':
      return {
        board: createCheckersBoard(),
        counts: { idriss: 12, imane: 12 },
        lastMove: null,
      };
    case 'hangman': {
      const custom = typeof extra?.secretWord === 'string' ? extra.secretWord.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 16) : '';
      const secretWord = custom.length >= 3
        ? custom
        : HANGMAN_POOL[Date.now() % HANGMAN_POOL.length];
      return {
        author: custom.length >= 3 ? creator : null,
        secretWord,
        guessedLetters: [] as string[],
        wrongLetters: [] as string[],
        maxWrong: 6,
      };
    }
    case 'battleship':
      return {
        ships: {
          idriss: generateShipCells(1),
          imane: generateShipCells(2),
        },
        shots: {
          idriss: [] as Array<{ r: number; c: number; hit: boolean }>,
          imane: [] as Array<{ r: number; c: number; hit: boolean }>,
        },
      };
    case 'dots_and_boxes':
      return {
        hEdges: Array.from({ length: 4 }, () => Array<PartnerUsername | null>(3).fill(null)),
        vEdges: Array.from({ length: 3 }, () => Array<PartnerUsername | null>(4).fill(null)),
        boxes: Array.from({ length: 3 }, () => Array<PartnerUsername | null>(3).fill(null)),
        scores: { idriss: 0, imane: 0 },
      };
    case 'sudoku': {
      const template = SUDOKU_PUZZLES[Date.now() % SUDOKU_PUZZLES.length];
      return {
        grid: template.grid.map((row) => [...row]),
        fixed: template.fixed.map((row) => [...row]),
        contributions: { idriss: 0, imane: 0 },
      };
    }
    case 'draw_and_guess': {
      const custom = typeof extra?.secretWord === 'string' ? extra.secretWord.trim().slice(0, 40) : '';
      const secretWord = custom || DRAW_WORDS[Date.now() % DRAW_WORDS.length];
      return {
        drawer: creator,
        secretWord,
        strokes: [] as Array<{ x: number; y: number; color: string; size: number; isNewStroke: boolean }>,
        guesses: [] as Array<{ by: PartnerUsername; text: string }>,
      };
    }
    case 'finish_sentence': {
      const prompt = typeof extra?.prompt === 'string' && extra.prompt.trim()
        ? extra.prompt.trim().slice(0, 180)
        : FINISH_SENTENCE_PROMPTS[Date.now() % FINISH_SENTENCE_PROMPTS.length];
      return {
        prompt,
        submissions: { idriss: null as string | null, imane: null as string | null },
      };
    }
    case 'mind_reading': {
      const item = MIND_READING_PROMPTS[Date.now() % MIND_READING_PROMPTS.length];
      return {
        prompt: item.prompt,
        options: item.options,
        picks: { idriss: null as string | null, imane: null as string | null },
      };
    }
    case 'build_a_story': {
      const opener = typeof extra?.prompt === 'string' && extra.prompt.trim()
        ? extra.prompt.trim().slice(0, 180)
        : 'Under the warm evening lights of Casablanca, a mysterious wooden box arrived with both our initials...';
      return {
        lines: [{ by: creator, text: opener }],
        maxLines: 6,
      };
    }
    case 'one_word':
      return {
        theme: typeof extra?.prompt === 'string' && extra.prompt.trim()
          ? extra.prompt.trim().slice(0, 80)
          : 'Write a tiny poem one word at a time',
        words: [] as Array<{ by: PartnerUsername; word: string }>,
        maxWords: 10,
      };
    case 'cooking_battle': {
      const basket = COOKING_BASKETS[Date.now() % COOKING_BASKETS.length];
      return {
        basket,
        dishes: {
          idriss: null as { dishName: string; description: string } | null,
          imane: null as { dishName: string; description: string } | null,
        },
      };
    }
  }
}

/**
 * Redacts hidden moves/secrets (RPS unrevealed pick, Two Truths lieIndex, Hangman custom secretWord,
 * Battleship opponent ships, Draw & Guess secretWord, Mind Reading/Cooking/Finish Sentence pending submissions).
 */
export function sanitizeGameForViewer(
  session: MultiplayerGameSession,
  viewer: PartnerUsername
): MultiplayerGameSession {
  const cloned: MultiplayerGameSession = {
    ...session,
    state: { ...session.state },
  };
  const partner: PartnerUsername = viewer === 'idriss' ? 'imane' : 'idriss';

  if (session.gameType === 'rps' && session.status === 'active') {
    const choices = (session.state.choices ?? {}) as Record<PartnerUsername, string | null>;
    const bothPicked = Boolean(choices.idriss && choices.imane);
    cloned.state.choices = {
      [viewer]: choices[viewer],
      [partner]: bothPicked ? choices[partner] : choices[partner] ? 'locked' : null,
    };
  }

  if (session.gameType === 'two_truths' && session.status === 'active') {
    if (session.state.author !== viewer) {
      delete cloned.state.lieIndex;
    }
  }

  if (session.gameType === 'hangman' && session.status === 'active') {
    const secretWord = String(session.state.secretWord ?? '');
    const guessed = (session.state.guessedLetters as string[]) ?? [];
    const maskedWord = secretWord
      .split('')
      .map((ch) => (guessed.includes(ch) ? ch : '_'))
      .join(' ');
    cloned.state.maskedWord = maskedWord;
    if (session.state.author !== viewer) {
      delete cloned.state.secretWord;
    }
  }

  if (session.gameType === 'battleship' && session.status === 'active') {
    const ships = (session.state.ships ?? {}) as Record<PartnerUsername, string[]>;
    cloned.state.ships = {
      [viewer]: ships[viewer] ?? [],
      [partner]: [],
    };
  }

  if (session.gameType === 'draw_and_guess' && session.status === 'active') {
    if (session.state.drawer !== viewer) {
      delete cloned.state.secretWord;
    }
  }

  if (session.gameType === 'mind_reading' && session.status === 'active') {
    const picks = (session.state.picks ?? {}) as Record<PartnerUsername, string | null>;
    cloned.state.picks = {
      [viewer]: picks[viewer],
      [partner]: picks[partner] ? 'locked' : null,
    };
  }

  if (session.gameType === 'finish_sentence' && session.status === 'active') {
    const subs = (session.state.submissions ?? {}) as Record<PartnerUsername, string | null>;
    cloned.state.submissions = {
      [viewer]: subs[viewer],
      [partner]: subs[partner] ? 'Submitted (hidden until both finish)' : null,
    };
  }

  if (session.gameType === 'cooking_battle' && session.status === 'active') {
    const dishes = (session.state.dishes ?? {}) as Record<PartnerUsername, { dishName: string; description: string } | null>;
    cloned.state.dishes = {
      [viewer]: dishes[viewer],
      [partner]: dishes[partner] ? { dishName: 'Locked Secret Dish', description: 'Revealed once both chefs plate!' } : null,
    };
  }

  return cloned;
}

function checkTicTacToeWinner(board: Array<string | null>): string | null {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function checkConnectFourWinner(board: Array<Array<string | null>>): string | null {
  const rows = 6;
  const cols = 7;
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (!cell) continue;
      for (const [dr, dc] of dirs) {
        let count = 1;
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) break;
          if (board[nr][nc] !== cell) break;
          count++;
        }
        if (count === 4) return cell;
      }
    }
  }
  return null;
}

function isWhitePiece(p: string | null): boolean {
  return Boolean(p && p === p.toUpperCase());
}

function isPathClear(board: Array<Array<string | null>>, fr: number, fc: number, tr: number, tc: number): boolean {
  const dr = Math.sign(tr - fr);
  const dc = Math.sign(tc - fc);
  let r = fr + dr;
  let c = fc + dc;
  while (r !== tr || c !== tc) {
    if (board[r][c] !== null) return false;
    r += dr;
    c += dc;
  }
  return true;
}

function validateChessMove(
  board: Array<Array<string | null>>,
  actor: PartnerUsername,
  fr: number,
  fc: number,
  tr: number,
  tc: number
): void {
  if ([fr, fc, tr, tc].some((n) => !Number.isInteger(n) || n < 0 || n > 7)) {
    throw new Error('Square coordinates must be within 0..7.');
  }
  if (fr === tr && fc === tc) throw new Error('Select a destination square.');
  const piece = board[fr][fc];
  if (!piece) throw new Error('No chess piece at source square.');
  const white = isWhitePiece(piece);
  if ((actor === 'idriss' && !white) || (actor === 'imane' && white)) {
    throw new Error('You can only move your own pieces.');
  }
  const target = board[tr][tc];
  if (target && isWhitePiece(target) === white) {
    throw new Error('Cannot capture your own piece.');
  }
  const dr = tr - fr;
  const dc = tc - fc;
  const adr = Math.abs(dr);
  const adc = Math.abs(dc);
  const kind = piece.toLowerCase();

  if (kind === 'p') {
    const dir = white ? -1 : 1;
    const startRow = white ? 6 : 1;
    if (dc === 0 && target === null) {
      if (dr === dir) return;
      if (fr === startRow && dr === dir * 2 && board[fr + dir][fc] === null) return;
    }
    if (adc === 1 && dr === dir && target !== null) return;
    throw new Error('Illegal pawn move.');
  }
  if (kind === 'r') {
    if ((dr === 0 || dc === 0) && isPathClear(board, fr, fc, tr, tc)) return;
    throw new Error('Illegal rook move.');
  }
  if (kind === 'b') {
    if (adr === adc && isPathClear(board, fr, fc, tr, tc)) return;
    throw new Error('Illegal bishop move.');
  }
  if (kind === 'q') {
    if ((dr === 0 || dc === 0 || adr === adc) && isPathClear(board, fr, fc, tr, tc)) return;
    throw new Error('Illegal queen move.');
  }
  if (kind === 'n') {
    if ((adr === 2 && adc === 1) || (adr === 1 && adc === 2)) return;
    throw new Error('Illegal knight move.');
  }
  if (kind === 'k') {
    if (adr <= 1 && adc <= 1) return;
    throw new Error('Illegal king move.');
  }
}

export function applyValidatedMove(
  session: MultiplayerGameSession,
  actor: PartnerUsername,
  payload: Record<string, unknown>
): MultiplayerGameSession {
  if (session.status !== 'active') {
    throw new Error('This game has already finished.');
  }
  const partner: PartnerUsername = actor === 'idriss' ? 'imane' : 'idriss';
  const nowIso = new Date().toISOString();

  if (session.gameType === 'tic_tac_toe') {
    if (session.turn !== actor) throw new Error('Wait for your partner’s turn.');
    const index = Number(payload.index);
    const board = [...((session.state.board as Array<string | null>) ?? [])];
    if (!Number.isInteger(index) || index < 0 || index > 8 || board[index] !== null) {
      throw new Error('Invalid or occupied square.');
    }
    const symbol = actor === 'idriss' ? 'X' : 'O';
    board[index] = symbol;
    const winSym = checkTicTacToeWinner(board);
    const isDraw = !winSym && board.every((c) => c !== null);

    return {
      ...session,
      state: { ...session.state, board },
      movesCount: session.movesCount + 1,
      turn: winSym || isDraw ? actor : partner,
      status: winSym || isDraw ? 'finished' : 'active',
      winner: winSym ? actor : isDraw ? 'draw' : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'connect_four') {
    if (session.turn !== actor) throw new Error('Wait for your partner’s turn.');
    const col = Number(payload.col);
    const board = ((session.state.board as Array<Array<string | null>>) ?? []).map((r) => [...r]);
    if (!Number.isInteger(col) || col < 0 || col > 6) {
      throw new Error('Invalid column.');
    }
    let placedRow = -1;
    for (let r = 5; r >= 0; r--) {
      if (board[r][col] === null) {
        placedRow = r;
        break;
      }
    }
    if (placedRow === -1) throw new Error('Column is full.');

    board[placedRow][col] = actor === 'idriss' ? 'R' : 'G';
    const winSym = checkConnectFourWinner(board);
    const isDraw = !winSym && board[0].every((c) => c !== null);

    return {
      ...session,
      state: { ...session.state, board },
      movesCount: session.movesCount + 1,
      turn: winSym || isDraw ? actor : partner,
      status: winSym || isDraw ? 'finished' : 'active',
      winner: winSym ? actor : isDraw ? 'draw' : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'rps') {
    const choice = String(payload.choice ?? '');
    if (!['rock', 'paper', 'scissors'].includes(choice)) {
      throw new Error('Pick rock, paper, or scissors.');
    }
    const choices = {
      ...((session.state.choices as Record<PartnerUsername, string | null>) ?? {
        idriss: null,
        imane: null,
      }),
    };
    const scores = {
      ...((session.state.scores as Record<PartnerUsername, number>) ?? { idriss: 0, imane: 0 }),
    };
    choices[actor] = choice;

    if (choices.idriss && choices.imane) {
      const a = choices.idriss;
      const b = choices.imane;
      let roundWinner: PartnerUsername | 'draw' = 'draw';
      if (a !== b) {
        const idrissWins =
          (a === 'rock' && b === 'scissors') ||
          (a === 'paper' && b === 'rock') ||
          (a === 'scissors' && b === 'paper');
        roundWinner = idrissWins ? 'idriss' : 'imane';
        scores[roundWinner] += 1;
      }
      const prevRound = Number(session.state.round ?? 1);
      const finished = scores.idriss >= 2 || scores.imane >= 2 || prevRound >= 5;
      const matchWinner: PartnerUsername | 'draw' | null = finished
        ? scores.idriss === scores.imane
          ? 'draw'
          : scores.idriss > scores.imane
            ? 'idriss'
            : 'imane'
        : null;

      return {
        ...session,
        state: {
          round: finished ? prevRound : prevRound + 1,
          scores,
          choices: finished ? choices : { idriss: null, imane: null },
          lastRoundResult: { idriss: a, imane: b, winner: roundWinner },
        },
        movesCount: session.movesCount + 1,
        status: finished ? 'finished' : 'active',
        winner: matchWinner,
        updatedAt: nowIso,
      };
    }

    return {
      ...session,
      state: { ...session.state, choices, scores },
      movesCount: session.movesCount + 1,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'memory_match') {
    if (session.turn !== actor) throw new Error('Wait for your partner’s turn.');
    const cardIndex = Number(payload.cardIndex);
    const deck = (session.state.deck as string[]) ?? [];
    const matched = [...((session.state.matched as boolean[]) ?? [])];
    let flipped = [...((session.state.flipped as number[]) ?? [])];
    const scores = { ...((session.state.scores as Record<PartnerUsername, number>) ?? { idriss: 0, imane: 0 }) };

    if (!Number.isInteger(cardIndex) || cardIndex < 0 || cardIndex >= deck.length) {
      throw new Error('Invalid card index.');
    }
    if (matched[cardIndex] || flipped.includes(cardIndex)) {
      throw new Error('Card already revealed.');
    }

    if (flipped.length >= 2) {
      flipped = [];
    }
    flipped.push(cardIndex);

    let nextTurn: PartnerUsername = actor;
    if (flipped.length === 2) {
      const [firstIdx, secondIdx] = flipped;
      if (deck[firstIdx] === deck[secondIdx]) {
        matched[firstIdx] = true;
        matched[secondIdx] = true;
        scores[actor] += 1;
        flipped = [];
        nextTurn = actor;
      } else {
        nextTurn = partner;
      }
    }

    const allMatched = matched.every(Boolean);
    const winner: PartnerUsername | 'draw' | null = allMatched
      ? scores.idriss === scores.imane
        ? 'draw'
        : scores.idriss > scores.imane
          ? 'idriss'
          : 'imane'
      : null;

    return {
      ...session,
      state: { deck, matched, flipped, scores },
      movesCount: session.movesCount + 1,
      turn: nextTurn,
      status: allMatched ? 'finished' : 'active',
      winner,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'two_truths') {
    const author = session.state.author as PartnerUsername;
    const statements = (session.state.statements as string[]) ?? [];

    if (statements.length === 0) {
      if (actor !== author) {
        throw new Error('Wait for the creator to submit their 3 statements.');
      }
      const rawStatements = Array.isArray(payload.statements) ? payload.statements : [];
      if (
        rawStatements.length !== 3 ||
        rawStatements.some((s) => typeof s !== 'string' || s.trim().length === 0)
      ) {
        throw new Error('Provide 3 non-empty statements.');
      }
      const submittedLieIdx = Number(payload.lieIndex);
      if (!Number.isInteger(submittedLieIdx) || submittedLieIdx < 0 || submittedLieIdx > 2) {
        throw new Error('Mark which statement (1, 2, or 3) is the lie.');
      }
      return {
        ...session,
        state: {
          ...session.state,
          statements: rawStatements.map((s) => String(s).trim().slice(0, 180)),
          lieIndex: submittedLieIdx,
        },
        movesCount: session.movesCount + 1,
        turn: partner,
        updatedAt: nowIso,
      };
    }

    if (actor === author) throw new Error('Only your partner can guess which one is the lie.');
    const guessIndex = Number(payload.guessIndex);
    if (!Number.isInteger(guessIndex) || guessIndex < 0 || guessIndex > 2) {
      throw new Error('Select statement 1, 2, or 3.');
    }
    const lieIndex = Number(session.state.lieIndex);
    const guessedRight = guessIndex === lieIndex;
    return {
      ...session,
      state: { ...session.state, guessIndex, guessedRight },
      movesCount: session.movesCount + 1,
      status: 'finished',
      winner: guessedRight ? actor : author,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'chess') {
    if (payload.resign === true) {
      return {
        ...session,
        status: 'finished',
        winner: partner,
        updatedAt: nowIso,
      };
    }
    if (session.turn !== actor) throw new Error('Wait for your partner’s chess move.');
    const from = (payload.from ?? []) as number[];
    const to = (payload.to ?? []) as number[];
    const [fr, fc] = [Number(from[0]), Number(from[1])];
    const [tr, tc] = [Number(to[0]), Number(to[1])];
    const board = ((session.state.board as Array<Array<string | null>>) ?? []).map((r) => [...r]);
    validateChessMove(board, actor, fr, fc, tr, tc);

    let moving = board[fr][fc]!;
    const capturedTarget = board[tr][tc];
    if (moving === 'P' && tr === 0) moving = 'Q';
    if (moving === 'p' && tr === 7) moving = 'q';

    board[tr][tc] = moving;
    board[fr][fc] = null;

    const captured = {
      idriss: [...((session.state.captured as Record<PartnerUsername, string[]>)?.idriss ?? [])],
      imane: [...((session.state.captured as Record<PartnerUsername, string[]>)?.imane ?? [])],
    };
    if (capturedTarget) {
      captured[actor].push(capturedTarget);
    }
    const kingCaptured = capturedTarget === 'k' || capturedTarget === 'K';

    return {
      ...session,
      state: {
        board,
        captured,
        lastMove: { from: [fr, fc], to: [tr, tc], piece: moving },
      },
      movesCount: session.movesCount + 1,
      turn: kingCaptured ? actor : partner,
      status: kingCaptured ? 'finished' : 'active',
      winner: kingCaptured ? actor : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'checkers') {
    if (payload.resign === true) {
      return { ...session, status: 'finished', winner: partner, updatedAt: nowIso };
    }
    if (session.turn !== actor) throw new Error('Wait for your partner’s checkers turn.');
    const from = (payload.from ?? []) as number[];
    const to = (payload.to ?? []) as number[];
    const [fr, fc] = [Number(from[0]), Number(from[1])];
    const [tr, tc] = [Number(to[0]), Number(to[1])];
    if ([fr, fc, tr, tc].some((n) => !Number.isInteger(n) || n < 0 || n > 7)) {
      throw new Error('Coordinates must be 0..7.');
    }
    const board = ((session.state.board as Array<Array<string | null>>) ?? []).map((r) => [...r]);
    const piece = board[fr][fc];
    if (!piece) throw new Error('No checker at source square.');
    const isIdriss = piece === 'i' || piece === 'I';
    if ((actor === 'idriss' && !isIdriss) || (actor === 'imane' && isIdriss)) {
      throw new Error('Select your own checker.');
    }
    if (board[tr][tc] !== null) throw new Error('Destination square is occupied.');

    const dr = tr - fr;
    const dc = tc - fc;
    const isKing = piece === 'I' || piece === 'M';
    const forwardDir = actor === 'idriss' ? -1 : 1;

    if (Math.abs(dr) === 1 && Math.abs(dc) === 1) {
      if (!isKing && dr !== forwardDir) throw new Error('Regular checkers only move forward diagonally.');
    } else if (Math.abs(dr) === 2 && Math.abs(dc) === 2) {
      if (!isKing && Math.sign(dr) !== forwardDir) {
        throw new Error('Regular checkers jump forward diagonally.');
      }
      const mr = (fr + tr) / 2;
      const mc = (fc + tc) / 2;
      const jumped = board[mr][mc];
      const jumpedIsIdriss = jumped === 'i' || jumped === 'I';
      if (!jumped || jumpedIsIdriss === isIdriss) {
        throw new Error('You must jump over an opponent piece.');
      }
      board[mr][mc] = null;
    } else {
      throw new Error('Move diagonally 1 square or jump 2 squares.');
    }

    let promoted = piece;
    if (actor === 'idriss' && tr === 0) promoted = 'I';
    if (actor === 'imane' && tr === 7) promoted = 'M';
    board[tr][tc] = promoted;
    board[fr][fc] = null;

    let idrissLeft = 0;
    let imaneLeft = 0;
    for (const row of board) {
      for (const cell of row) {
        if (cell === 'i' || cell === 'I') idrissLeft++;
        if (cell === 'm' || cell === 'M') imaneLeft++;
      }
    }
    const winner = imaneLeft === 0 ? 'idriss' : idrissLeft === 0 ? 'imane' : null;

    return {
      ...session,
      state: { board, counts: { idriss: idrissLeft, imane: imaneLeft }, lastMove: { from: [fr, fc], to: [tr, tc] } },
      movesCount: session.movesCount + 1,
      turn: winner ? actor : partner,
      status: winner ? 'finished' : 'active',
      winner,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'hangman') {
    const author = session.state.author as PartnerUsername | null;
    if (author && actor === author) {
      throw new Error('Only the guessing partner can guess letters in custom Hangman.');
    }
    const secretWord = String(session.state.secretWord ?? 'ATAY');
    const guessedLetters = [...((session.state.guessedLetters as string[]) ?? [])];
    const wrongLetters = [...((session.state.wrongLetters as string[]) ?? [])];
    const maxWrong = Number(session.state.maxWrong ?? 6);
    const letter = String(payload.letter ?? '').trim().toUpperCase();

    if (!/^[A-Z]$/.test(letter)) {
      throw new Error('Submit a single A–Z letter.');
    }
    if (guessedLetters.includes(letter)) {
      throw new Error(`Letter ${letter} was already guessed.`);
    }
    guessedLetters.push(letter);
    if (!secretWord.includes(letter)) {
      wrongLetters.push(letter);
    }

    const solved = secretWord.split('').every((ch) => guessedLetters.includes(ch));
    const failed = wrongLetters.length >= maxWrong;
    return {
      ...session,
      state: { ...session.state, guessedLetters, wrongLetters },
      movesCount: session.movesCount + 1,
      turn: author ? actor : partner,
      status: solved || failed ? 'finished' : 'active',
      winner: solved ? actor : failed ? (author ?? 'draw') : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'battleship') {
    if (session.turn !== actor) throw new Error('Wait for your partner’s salvo.');
    const r = Number(payload.r);
    const c = Number(payload.c);
    if (!Number.isInteger(r) || r < 0 || r > 5 || !Number.isInteger(c) || c < 0 || c > 5) {
      throw new Error('Target coordinates must be 0..5.');
    }
    const ships = (session.state.ships ?? {}) as Record<PartnerUsername, string[]>;
    const shots = {
      idriss: [...((session.state.shots as Record<PartnerUsername, Array<{ r: number; c: number; hit: boolean }>>)?.idriss ?? [])],
      imane: [...((session.state.shots as Record<PartnerUsername, Array<{ r: number; c: number; hit: boolean }>>)?.imane ?? [])],
    };
    if (shots[actor].some((s) => s.r === r && s.c === c)) {
      throw new Error('Already fired at this coordinate.');
    }
    const enemyShips = ships[partner] ?? [];
    const hit = enemyShips.includes(`${r},${c}`);
    shots[actor].push({ r, c, hit });

    const hitsCount = shots[actor].filter((s) => s.hit).length;
    const allSunk = hitsCount >= enemyShips.length && enemyShips.length > 0;

    return {
      ...session,
      state: { ships, shots },
      movesCount: session.movesCount + 1,
      turn: allSunk ? actor : partner,
      status: allSunk ? 'finished' : 'active',
      winner: allSunk ? actor : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'dots_and_boxes') {
    if (session.turn !== actor) throw new Error('Wait for your partner’s line.');
    const kind = String(payload.kind ?? '');
    const r = Number(payload.r);
    const c = Number(payload.c);
    const hEdges = ((session.state.hEdges as Array<Array<PartnerUsername | null>>) ?? []).map((row) => [...row]);
    const vEdges = ((session.state.vEdges as Array<Array<PartnerUsername | null>>) ?? []).map((row) => [...row]);
    const boxes = ((session.state.boxes as Array<Array<PartnerUsername | null>>) ?? []).map((row) => [...row]);
    const scores = { ...((session.state.scores as Record<PartnerUsername, number>) ?? { idriss: 0, imane: 0 }) };

    if (kind === 'h') {
      if (!Number.isInteger(r) || r < 0 || r > 3 || !Number.isInteger(c) || c < 0 || c > 2 || hEdges[r][c] !== null) {
        throw new Error('Invalid or already drawn horizontal edge.');
      }
      hEdges[r][c] = actor;
    } else if (kind === 'v') {
      if (!Number.isInteger(r) || r < 0 || r > 2 || !Number.isInteger(c) || c < 0 || c > 3 || vEdges[r][c] !== null) {
        throw new Error('Invalid or already drawn vertical edge.');
      }
      vEdges[r][c] = actor;
    } else {
      throw new Error('Edge kind must be h or v.');
    }

    let claimed = 0;
    for (let br = 0; br < 3; br++) {
      for (let bc = 0; bc < 3; bc++) {
        if (!boxes[br][bc] && hEdges[br][bc] && hEdges[br + 1][bc] && vEdges[br][bc] && vEdges[br][bc + 1]) {
          boxes[br][bc] = actor;
          scores[actor] += 1;
          claimed += 1;
        }
      }
    }
    const allDone = boxes.every((row) => row.every((cell) => cell !== null));
    const winner = allDone
      ? scores.idriss === scores.imane
        ? 'draw'
        : scores.idriss > scores.imane
          ? 'idriss'
          : 'imane'
      : null;

    return {
      ...session,
      state: { hEdges, vEdges, boxes, scores },
      movesCount: session.movesCount + 1,
      turn: allDone || claimed > 0 ? actor : partner,
      status: allDone ? 'finished' : 'active',
      winner,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'sudoku') {
    const r = Number(payload.r);
    const c = Number(payload.c);
    const value = Number(payload.value);
    const grid = ((session.state.grid as Array<Array<number | null>>) ?? []).map((row) => [...row]);
    const fixed = (session.state.fixed as boolean[][]) ?? [];
    const contributions = {
      ...((session.state.contributions as Record<PartnerUsername, number>) ?? { idriss: 0, imane: 0 }),
    };

    if (!Number.isInteger(r) || r < 0 || r > 3 || !Number.isInteger(c) || c < 0 || c > 3) {
      throw new Error('Cell coordinates must be 0..3.');
    }
    if (fixed[r]?.[c]) throw new Error('Given Sudoku clue cannot be overwritten.');
    if (!Number.isInteger(value) || value < 1 || value > 4) {
      throw new Error('Sudoku digit must be 1–4.');
    }
    // Check row, column, and 2x2 subgrid conflicts
    for (let k = 0; k < 4; k++) {
      if (k !== c && grid[r][k] === value) throw new Error(`${value} already appears in this row.`);
      if (k !== r && grid[k][c] === value) throw new Error(`${value} already appears in this column.`);
    }
    const br = Math.floor(r / 2) * 2;
    const bc = Math.floor(c / 2) * 2;
    for (let rr = br; rr < br + 2; rr++) {
      for (let cc = bc; cc < bc + 2; cc++) {
        if ((rr !== r || cc !== c) && grid[rr][cc] === value) {
          throw new Error(`${value} already appears in this 2×2 box.`);
        }
      }
    }
    grid[r][c] = value;
    contributions[actor] += 1;
    const complete = grid.every((row) => row.every((cell) => cell !== null));

    return {
      ...session,
      state: { ...session.state, grid, contributions },
      movesCount: session.movesCount + 1,
      turn: partner,
      status: complete ? 'finished' : 'active',
      winner: complete ? 'draw' : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'draw_and_guess') {
    const drawer = session.state.drawer as PartnerUsername;
    if (Array.isArray(payload.strokes)) {
      if (actor !== drawer) throw new Error('Only the drawer can add sketch strokes.');
      const strokes = payload.strokes.slice(0, 1500);
      return {
        ...session,
        state: { ...session.state, strokes },
        movesCount: session.movesCount + 1,
        updatedAt: nowIso,
      };
    }
    const guess = String(payload.guess ?? '').trim().slice(0, 60);
    if (!guess) throw new Error('Enter a guess word.');
    if (actor === drawer) throw new Error('Only the partner guesses the drawing.');
    const guesses = [...((session.state.guesses as Array<{ by: PartnerUsername; text: string }>) ?? [])];
    guesses.push({ by: actor, text: guess });
    const secret = String(session.state.secretWord ?? '').toLowerCase();
    const matched = guess.toLowerCase() === secret;

    return {
      ...session,
      state: { ...session.state, guesses },
      movesCount: session.movesCount + 1,
      status: matched ? 'finished' : 'active',
      winner: matched ? actor : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'finish_sentence') {
    const text = String(payload.text ?? '').trim().slice(0, 220);
    if (!text) throw new Error('Write your completion first.');
    const submissions = {
      ...((session.state.submissions as Record<PartnerUsername, string | null>) ?? { idriss: null, imane: null }),
      [actor]: text,
    };
    const done = Boolean(submissions.idriss && submissions.imane);
    return {
      ...session,
      state: { ...session.state, submissions },
      movesCount: session.movesCount + 1,
      status: done ? 'finished' : 'active',
      winner: done ? 'draw' : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'mind_reading') {
    const answer = String(payload.answer ?? '').trim().slice(0, 120);
    if (!answer) throw new Error('Pick an option.');
    const picks = {
      ...((session.state.picks as Record<PartnerUsername, string | null>) ?? { idriss: null, imane: null }),
      [actor]: answer,
    };
    const both = Boolean(picks.idriss && picks.imane);
    const synced = both && picks.idriss === picks.imane;
    return {
      ...session,
      state: { ...session.state, picks, synced },
      movesCount: session.movesCount + 1,
      status: both ? 'finished' : 'active',
      winner: both ? (synced ? 'draw' : actor) : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'build_a_story') {
    const lines = [...((session.state.lines as Array<{ by: PartnerUsername; text: string }>) ?? [])];
    if (payload.finish === true && lines.length >= 2) {
      return { ...session, status: 'finished', winner: 'draw', updatedAt: nowIso };
    }
    if (session.turn !== actor) throw new Error('Wait for your partner’s next story line.');
    const text = String(payload.text ?? '').trim().slice(0, 220);
    if (!text) throw new Error('Add a line to continue your story.');
    lines.push({ by: actor, text });
    const done = lines.length >= Number(session.state.maxLines ?? 6);
    return {
      ...session,
      state: { ...session.state, lines },
      movesCount: session.movesCount + 1,
      turn: partner,
      status: done ? 'finished' : 'active',
      winner: done ? 'draw' : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'one_word') {
    const words = [...((session.state.words as Array<{ by: PartnerUsername; word: string }>) ?? [])];
    if (payload.finish === true && words.length >= 4) {
      return { ...session, status: 'finished', winner: 'draw', updatedAt: nowIso };
    }
    if (session.turn !== actor) throw new Error('Wait for your partner’s word.');
    const raw = String(payload.word ?? '').trim().split(/\s+/)[0]?.slice(0, 28) ?? '';
    if (!raw) throw new Error('Add a single word.');
    words.push({ by: actor, word: raw });
    const done = words.length >= Number(session.state.maxWords ?? 10);
    return {
      ...session,
      state: { ...session.state, words },
      movesCount: session.movesCount + 1,
      turn: partner,
      status: done ? 'finished' : 'active',
      winner: done ? 'draw' : null,
      updatedAt: nowIso,
    };
  }

  if (session.gameType === 'cooking_battle') {
    const dishName = String(payload.dishName ?? '').trim().slice(0, 80);
    const description = String(payload.description ?? '').trim().slice(0, 260);
    if (!dishName || !description) throw new Error('Name your mystery-basket dish and describe it.');
    const dishes = {
      ...((session.state.dishes as Record<PartnerUsername, { dishName: string; description: string } | null>) ?? {
        idriss: null,
        imane: null,
      }),
      [actor]: { dishName, description },
    };
    const both = Boolean(dishes.idriss && dishes.imane);
    return {
      ...session,
      state: { ...session.state, dishes },
      movesCount: session.movesCount + 1,
      status: both ? 'finished' : 'active',
      winner: both ? 'draw' : null,
      updatedAt: nowIso,
    };
  }

  throw new Error('Unsupported game type.');
}
