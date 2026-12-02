import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import cookieParser from 'cookie-parser';
import {
  calculateHaversineMeters,
  computeAuthorizedDistance,
  formatDistance,
  snapApproximateCoords,
} from './geo.ts';
import { computeCycleInsights, filterCycleForPartner } from './cycleEngine.ts';
import { matchesMultilingualQuery } from './darijaSearch.ts';
import {
  applyValidatedMove,
  createInitialGameState,
  sanitizeGameForViewer,
} from './gameEngine.ts';
import {
  filterJournalsForViewer,
  filterVaultForViewer,
  filterWishlistForViewer,
  isValidHttpUrl,
} from './privacyGuard.ts';
import {
  computeRetryDelayMs,
  decryptPortableBackup,
  encryptPortableBackup,
  resolveRecordConflict,
} from './offlineSync.ts';
import { computeCitySky } from './sunCalc.ts';
import type { ConsentSettings, MultiplayerGameSession } from './i2Types.ts';
import { createI2ApiRouter } from '../db/i2ApiRouter.ts';
import { i2Store } from '../db/i2Store.ts';

function makeConsent(overrides: Partial<ConsentSettings> = {}): ConsentSettings {
  return {
    gps_distance: false,
    gps_map: false,
    gps_precision: 'approximate',
    gps_expires_at: null,
    mood_visibility: true,
    availability_visibility: true,
    read_receipts: true,
    cycle_next_period: false,
    cycle_phase: false,
    cycle_wellness: false,
    cycle_symptoms: false,
    cycle_support: false,
    ai_assistant: false,
    emergency_card_visible: false,
    notifications_sensitive_preview: false,
    consentVersion: 1,
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

test('geo.ts computes Haversine distance, approximate grid snapping, and mutual GPS consent', () => {
  const meters = calculateHaversineMeters(33.5731, -7.5898, 34.0209, -6.8416);
  assert.ok(meters > 75_000 && meters < 95_000, `Unexpected Casablanca-Rabat distance: ${meters}`);
  assert.equal(formatDistance(420), '420 m');
  assert.equal(formatDistance(5400), '5.40 km');

  const snapped = snapApproximateCoords(33.5731, -7.5898);
  assert.notEqual(snapped.lat, 33.5731);

  const consents = {
    idriss: makeConsent({ gps_distance: true }),
    imane: makeConsent({ gps_distance: false }),
  };
  const paused = computeAuthorizedDistance(
    'idriss',
    {
      idriss: { username: 'idriss', lat: 33.57, lng: -7.58, accuracyMeters: 15, updatedAt: new Date().toISOString() },
      imane: { username: 'imane', lat: 34.02, lng: -6.84, accuracyMeters: 15, updatedAt: new Date().toISOString() },
    },
    consents
  );
  assert.equal(paused.available, false);
  assert.equal(paused.reason, 'partner_paused');

  consents.imane.gps_distance = true;
  const active = computeAuthorizedDistance(
    'idriss',
    {
      idriss: { username: 'idriss', lat: 33.5731, lng: -7.5898, accuracyMeters: 15, updatedAt: new Date().toISOString() },
      imane: { username: 'imane', lat: 34.0209, lng: -6.8416, accuracyMeters: 15, updatedAt: new Date().toISOString() },
    },
    consents
  );
  assert.equal(active.available, true);
  assert.ok((active.meters ?? 0) > 75_000);
});

test('cycleEngine computes statistical insights and enforces strict partner redaction', () => {
  const insights = computeCycleInsights(
    [
      {
        id: 1,
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        flow: 'medium',
        notes: 'Private pain note',
        createdAt: '2026-10-01T10:00:00Z',
      },
      {
        id: 2,
        startDate: '2026-10-30',
        endDate: '2026-11-03',
        flow: 'medium',
        notes: 'Keep private',
        createdAt: '2026-10-30T10:00:00Z',
      },
    ],
    '2026-11-01'
  );
  assert.equal(insights.hasEnoughData, true);
  assert.equal(insights.averageCycleLength, 29);
  assert.equal(insights.cycleDay, 3);
  assert.equal(insights.estimatedPhase, 'menstrual');

  const wellness = [
    {
      id: 10,
      dateKey: '2026-11-01',
      energyLevel: 2,
      painLevel: 4,
      sleepHours: 6,
      waterGlasses: 7,
      symptoms: ['cramps', 'fatigue'],
      moodTags: ['cozy'],
      supportRequest: 'Warm tea please',
      privateNote: 'Strictly private journal note',
      createdAt: '2026-11-01T09:00:00Z',
    },
  ];

  const blocked = filterCycleForPartner(insights, wellness, makeConsent());
  assert.equal(blocked.sharedAny, false);
  assert.equal(blocked.estimatedPhase, undefined);
  assert.equal(blocked.sharedSymptoms, undefined);

  const selective = filterCycleForPartner(
    insights,
    wellness,
    makeConsent({ cycle_phase: true, cycle_support: true })
  );
  assert.equal(selective.sharedAny, true);
  assert.equal(selective.estimatedPhase, 'menstrual');
  assert.equal(selective.supportRequest, 'Warm tea please');
  assert.equal(selective.latestWellness, undefined);
  assert.equal(selective.sharedSymptoms, undefined);
  assert.equal(JSON.stringify(selective).includes('Strictly private journal note'), false);
});

test('darijaSearch matches Arabizi, Arabic, French accents, and English queries', () => {
  assert.equal(matchesMultilingualQuery('3afak bring mint tea bzzaf', 'afak bzaf'), true);
  assert.equal(matchesMultilingualQuery('توحشتك بزاف يا عمري', 'توحشتك'), true);
  assert.equal(matchesMultilingualQuery('Café et croissants à Rabat', 'cafe rabat'), true);
  assert.equal(matchesMultilingualQuery('Morning walk by the ocean', 'mountain'), false);
});

test('gameEngine validates turns, gravity, hidden RPS picks, and Two Truths privacy', () => {
  let ttt: MultiplayerGameSession = {
    id: 1,
    gameType: 'tic_tac_toe',
    status: 'active',
    createdBy: 'idriss',
    turn: 'idriss',
    winner: null,
    state: createInitialGameState('tic_tac_toe', 'idriss'),
    movesCount: 0,
    createdAt: '',
    updatedAt: '',
  };
  assert.throws(() => applyValidatedMove(ttt, 'imane', { index: 0 }), /Wait for your partner/);
  ttt = applyValidatedMove(ttt, 'idriss', { index: 0 });
  ttt = applyValidatedMove(ttt, 'imane', { index: 3 });
  ttt = applyValidatedMove(ttt, 'idriss', { index: 1 });
  ttt = applyValidatedMove(ttt, 'imane', { index: 4 });
  ttt = applyValidatedMove(ttt, 'idriss', { index: 2 });
  assert.equal(ttt.status, 'finished');
  assert.equal(ttt.winner, 'idriss');

  let c4: MultiplayerGameSession = {
    id: 2,
    gameType: 'connect_four',
    status: 'active',
    createdBy: 'idriss',
    turn: 'idriss',
    winner: null,
    state: createInitialGameState('connect_four', 'idriss'),
    movesCount: 0,
    createdAt: '',
    updatedAt: '',
  };
  c4 = applyValidatedMove(c4, 'idriss', { col: 3 });
  const c4Board = c4.state.board as Array<Array<string | null>>;
  assert.equal(c4Board[5][3], 'R');
  assert.equal(c4Board[4][3], null);

  let rps: MultiplayerGameSession = {
    id: 3,
    gameType: 'rps',
    status: 'active',
    createdBy: 'idriss',
    turn: 'idriss',
    winner: null,
    state: createInitialGameState('rps', 'idriss'),
    movesCount: 0,
    createdAt: '',
    updatedAt: '',
  };
  rps = applyValidatedMove(rps, 'idriss', { choice: 'rock' });
  const rpsForImane = sanitizeGameForViewer(rps, 'imane');
  assert.equal((rpsForImane.state.choices as Record<string, unknown>).idriss, 'locked');
  rps = applyValidatedMove(rps, 'imane', { choice: 'paper' });
  assert.equal((rps.state.lastRoundResult as { winner: string }).winner, 'imane');

  let tt: MultiplayerGameSession = {
    id: 4,
    gameType: 'two_truths',
    status: 'active',
    createdBy: 'idriss',
    turn: 'idriss',
    winner: null,
    state: createInitialGameState('two_truths', 'idriss'),
    movesCount: 0,
    createdAt: '',
    updatedAt: '',
  };
  assert.equal((tt.state.statements as string[]).length, 0);
  tt = applyValidatedMove(tt, 'idriss', {
    statements: ['I love mint tea', 'I speak 3 languages', 'I climbed Everest'],
    lieIndex: 2,
  });
  const sanitizedForImane = sanitizeGameForViewer(tt, 'imane');
  assert.equal(sanitizedForImane.state.lieIndex, undefined);
  tt = applyValidatedMove(tt, 'imane', { guessIndex: 2 });
  assert.equal(tt.status, 'finished');
  assert.equal(tt.winner, 'imane');
});

test('privacyGuard enforces private journals, scheduled unlock dates, secret gifts, vault ownership, and SSRF protection', () => {
  const baseJournal = {
    category: 'shared' as const,
    checklist: [],
    tags: [],
    themeColor: '#7A1C3D',
    reactions: [],
    comments: [],
    updatedAt: '',
  };
  const journals = filterJournalsForViewer(
    [
      {
        ...baseJournal,
        id: 1,
        authorUsername: 'idriss',
        title: 'Private',
        body: 'Mine only',
        visibility: 'private',
        unlockDate: null,
        moodTag: 'calm',
        createdAt: '',
      },
      {
        ...baseJournal,
        id: 2,
        authorUsername: 'idriss',
        title: 'Future',
        body: 'Unlock later',
        visibility: 'scheduled',
        unlockDate: '2099-01-01',
        moodTag: 'hope',
        createdAt: '',
      },
      {
        ...baseJournal,
        id: 3,
        authorUsername: 'idriss',
        title: 'Unlocked',
        body: 'Visible today',
        visibility: 'scheduled',
        unlockDate: '2020-01-01',
        moodTag: 'love',
        createdAt: '',
      },
    ],
    'imane',
    '2026-12-02'
  );
  assert.deepEqual(
    journals.map((j) => j.id),
    [3]
  );

  const wishlist = filterWishlistForViewer(
    [
      {
        id: 1,
        ownerUsername: 'idriss',
        targetFor: 'imane',
        title: 'Surprise Pearl Bracelet',
        category: 'gift',
        estimatedPrice: '300 MAD',
        notes: 'Birthday',
        isSecretSurprise: true,
        purchased: false,
        createdAt: '',
      },
      {
        id: 2,
        ownerUsername: 'imane',
        targetFor: 'imane',
        title: 'Matcha Whisk',
        category: 'wish',
        estimatedPrice: '150 MAD',
        notes: '',
        isSecretSurprise: false,
        purchased: false,
        createdAt: '',
      },
    ],
    'imane'
  );
  assert.deepEqual(
    wishlist.map((w) => w.id),
    [2]
  );

  const vault = filterVaultForViewer(
    [
      {
        id: 1,
        ownerUsername: 'imane',
        visibility: 'private',
        docType: 'note',
        title: 'Imane Private Note',
        referenceNumber: '',
        expiryDate: '',
        notes: '',
        createdAt: '',
      },
      {
        id: 2,
        ownerUsername: 'imane',
        visibility: 'shared',
        docType: 'ticket',
        title: 'Train Tickets',
        referenceNumber: 'ONCF-123',
        expiryDate: '',
        notes: '',
        createdAt: '',
      },
    ],
    'idriss'
  );
  assert.deepEqual(
    vault.map((d) => d.id),
    [2]
  );

  assert.equal(isValidHttpUrl('https://example.com/gift'), true);
  assert.equal(isValidHttpUrl('http://127.0.0.1:3000/secret'), false);
  assert.equal(isValidHttpUrl('http://10.0.0.1/admin'), false);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
});

async function withI2TestServer(
  run: (baseUrl: string) => Promise<void>
): Promise<void> {
  const snapshotBefore = i2Store.serializeSnapshot();
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use('/api/i2', createI2ApiRouter());

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    i2Store.hydrateFromSnapshot(snapshotBefore);
  }
}

async function reqJson(
  url: string,
  opts: { method?: string; viewer?: 'idriss' | 'imane'; pin?: string; body?: unknown } = {}
): Promise<{ status: number; data: Record<string, any> }> {
  const headers: Record<string, string> = {
    'x-viewer-username': opts.viewer ?? 'idriss',
  };
  if (opts.pin) headers['x-vault-pin'] = opts.pin;
  if (opts.body !== undefined) headers['content-type'] = 'application/json';

  const res = await fetch(url, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const data = (await res.json()) as Record<string, any>;
  return { status: res.status, data };
}

test('I2 HTTP API enforces cycle RBAC + audit logs, vault PIN lock, secret gift hiding, and planner redaction', async () => {
  await withI2TestServer(async (baseUrl) => {
    // 1. Cycle RBAC: Idriss cannot log periods (403); Imane can (201)
    const deniedWrite = await reqJson(`${baseUrl}/api/i2/cycle/periods`, {
      method: 'POST',
      viewer: 'idriss',
      body: { startDate: '2026-11-10', flow: 'medium' },
    });
    assert.equal(deniedWrite.status, 403);

    const allowedWrite = await reqJson(`${baseUrl}/api/i2/cycle/periods`, {
      method: 'POST',
      viewer: 'imane',
      body: { startDate: '2026-11-10', flow: 'medium', notes: 'Secret menstrual note' },
    });
    assert.equal(allowedWrite.status, 201);

    // Enable phase sharing only as Imane, verify Idriss gets summary without raw period notes + access is logged
    await reqJson(`${baseUrl}/api/i2/consent`, {
      method: 'PATCH',
      viewer: 'imane',
      body: { cycle_phase: true, cycle_wellness: false },
    });
    const partnerView = await reqJson(`${baseUrl}/api/i2/cycle`, { viewer: 'idriss' });
    assert.equal(partnerView.status, 200);
    assert.equal(partnerView.data.isOwner, false);
    assert.equal(partnerView.data.periods, undefined);
    assert.equal(JSON.stringify(partnerView.data).includes('Secret menstrual note'), false);

    const logs = await reqJson(`${baseUrl}/api/i2/consent`, { viewer: 'imane' });
    assert.ok(logs.data.accessLogs.some((l: { category: string }) => l.category === 'cycle_view'));

    // 2. Vault PIN lock
    const setPin = await reqJson(`${baseUrl}/api/i2/vault/pin`, {
      method: 'POST',
      viewer: 'idriss',
      body: { pin: '2468' },
    });
    assert.equal(setPin.status, 200);

    const lockedGet = await reqJson(`${baseUrl}/api/i2/vault`, { viewer: 'idriss' });
    assert.equal(lockedGet.status, 403);

    const unlockedGet = await reqJson(`${baseUrl}/api/i2/vault`, { viewer: 'idriss', pin: '2468' });
    assert.equal(unlockedGet.status, 200);

    // 3. Secret gift redaction
    const createSurprise = await reqJson(`${baseUrl}/api/i2/planner/wishlist`, {
      method: 'POST',
      viewer: 'idriss',
      body: { title: 'Hidden Gift', targetFor: 'imane', isSecretSurprise: true },
    });
    assert.equal(createSurprise.status, 201);

    const plannerImane = await reqJson(`${baseUrl}/api/i2/planner`, { viewer: 'imane' });
    assert.equal(
      plannerImane.data.wishlist.some((w: { title: string }) => w.title === 'Hidden Gift'),
      false
    );

    // 4. Busy-only & private calendar redaction
    await reqJson(`${baseUrl}/api/i2/planner/calendar`, {
      method: 'POST',
      viewer: 'idriss',
      body: { title: 'Buying Ring', dateKey: '2026-12-10', privacy: 'private' },
    });
    await reqJson(`${baseUrl}/api/i2/planner/calendar`, {
      method: 'POST',
      viewer: 'idriss',
      body: { title: 'Secret Errand', dateKey: '2026-12-11', privacy: 'busy_only' },
    });
    const plannerImaneAfter = await reqJson(`${baseUrl}/api/i2/planner`, { viewer: 'imane' });
    const titles = plannerImaneAfter.data.calendar.map((e: { title: string }) => e.title);
    assert.equal(titles.includes('Buying Ring'), false);
    assert.equal(titles.includes('Secret Errand'), false);
    assert.equal(titles.includes('Busy'), true);

    // 5. Expanded endpoints: /world, /lovemap, /swipe, /wellness/emergency consent gate, /calls/signal
    const worldGet = await reqJson(`${baseUrl}/api/i2/world`, { viewer: 'idriss' });
    assert.equal(worldGet.status, 200);
    assert.ok(worldGet.data.virtualHome);

    const lovemapAdd = await reqJson(`${baseUrl}/api/i2/lovemap`, {
      method: 'POST',
      viewer: 'imane',
      body: { title: 'Café Hafa', city: 'Tangier', lat: 35.79, lng: -5.82 },
    });
    assert.equal(lovemapAdd.status, 201);
    assert.ok(lovemapAdd.data.places.some((p: { title: string }) => p.title === 'Café Hafa'));

    // Swipe-to-Match privacy: one-sided like must NOT expose mutualMatchIds
    await reqJson(`${baseUrl}/api/i2/swipe/movies`, {
      method: 'POST',
      viewer: 'idriss',
      body: { itemId: 'mv_1', vote: 'like' },
    });
    const imaneSwipeBefore = await reqJson(`${baseUrl}/api/i2/swipe/movies`, { viewer: 'imane' });
    assert.deepEqual(imaneSwipeBefore.data.mutualMatchIds, []);
    await reqJson(`${baseUrl}/api/i2/swipe/movies`, {
      method: 'POST',
      viewer: 'imane',
      body: { itemId: 'mv_1', vote: 'like' },
    });
    const imaneSwipeAfter = await reqJson(`${baseUrl}/api/i2/swipe/movies`, { viewer: 'imane' });
    assert.deepEqual(imaneSwipeAfter.data.mutualMatchIds, ['mv_1']);

    // Emergency card consent gating
    await reqJson(`${baseUrl}/api/i2/wellness/emergency`, {
      method: 'PUT',
      viewer: 'imane',
      body: { bloodType: 'O+', allergies: 'Peanuts' },
    });
    const blockedEm = await reqJson(`${baseUrl}/api/i2/wellness/emergency`, { viewer: 'idriss' });
    assert.equal(blockedEm.data.partnerPermitted, false);
    assert.equal(blockedEm.data.partnerCard, null);
    assert.equal(blockedEm.data.blockedReason, 'hidden_by_consent');

    await reqJson(`${baseUrl}/api/i2/consent`, {
      method: 'PATCH',
      viewer: 'imane',
      body: { emergency_card_visible: true },
    });
    const allowedEm = await reqJson(`${baseUrl}/api/i2/wellness/emergency`, { viewer: 'idriss' });
    assert.equal(allowedEm.data.partnerPermitted, true);
    assert.equal(allowedEm.data.partnerCard.bloodType, 'O+');

    // WebRTC signaling
    const callSig = await reqJson(`${baseUrl}/api/i2/calls/signal`, {
      method: 'POST',
      viewer: 'idriss',
      body: { type: 'ring', mode: 'video', payload: { demo: true } },
    });
    assert.equal(callSig.status, 200);
    assert.equal(callSig.data.signal.mode, 'video');
  });
});

test('Chess validation, Battleship fleet redaction, offlineSync backoff/AES-256-GCM backup & sunCalc', async () => {
  // Chess move validation & king capture
  let chess: MultiplayerGameSession = {
    id: 101,
    gameType: 'chess',
    status: 'active',
    createdBy: 'idriss',
    turn: 'idriss',
    winner: null,
    state: createInitialGameState('chess', 'idriss'),
    movesCount: 0,
    createdAt: '',
    updatedAt: '',
  };
  assert.throws(() => applyValidatedMove(chess, 'idriss', { from: [6, 4], to: [3, 4] }), /Illegal pawn/);
  chess = applyValidatedMove(chess, 'idriss', { from: [6, 4], to: [4, 4] });
  assert.equal(chess.turn, 'imane');

  // Battleship redacts partner fleet
  const bship: MultiplayerGameSession = {
    id: 102,
    gameType: 'battleship',
    status: 'active',
    createdBy: 'idriss',
    turn: 'idriss',
    winner: null,
    state: createInitialGameState('battleship', 'idriss'),
    movesCount: 0,
    createdAt: '',
    updatedAt: '',
  };
  const redactedBship = sanitizeGameForViewer(bship, 'idriss');
  const shipsObj = redactedBship.state.ships as Record<string, string[]>;
  assert.equal(shipsObj.idriss.length, 4);
  assert.equal(shipsObj.imane.length, 0);

  // Offline backoff & conflict resolution
  assert.equal(computeRetryDelayMs(0), 2000);
  assert.equal(computeRetryDelayMs(2), 8000);
  const localNewer = resolveRecordConflict(
    { id: 'r1', version: 2, updatedAt: '2026-12-01T10:00:00Z' },
    { id: 'r1', version: 1, updatedAt: '2026-12-02T10:00:00Z' }
  );
  assert.equal(localNewer.version, 2);
  const remoteNewer = resolveRecordConflict(
    { id: 'r1', version: 1, updatedAt: '2026-12-01T10:00:00Z' },
    { id: 'r1', version: 2, updatedAt: '2026-12-02T10:00:00Z' }
  );
  assert.equal(remoteNewer.version, 2);

  // AES-256-GCM portable encrypted backup
  const env = await encryptPortableBackup({ hello: 'I2', count: 50 }, 'super-secret-passphrase');
  const dec = await decryptPortableBackup<{ hello: string; count: number }>(env, 'super-secret-passphrase');
  assert.deepEqual(dec, { hello: 'I2', count: 50 });

  // Sun & moon telemetry
  const sky = computeCitySky(33.5731, -7.5898, 1, new Date('2026-06-21T12:00:00Z'));
  assert.ok(sky.sunriseLabel.includes(':'));
  assert.ok(sky.moonPhaseName.length > 0);
});
