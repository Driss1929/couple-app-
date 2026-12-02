# I² Universe — Idriss & Imane

*Two personalities. One story. Infinite discoveries.*

A private, consent-first relationship universe and installable PWA built exclusively for **Idriss & Imane**. Opens immediately with no blocking login gate and a 1-tap switcher between Idriss and Imane.

## Hubs & Capabilities
- **Home**: Live Partner Widgets Studio (animated canvas drawings, text, stickers, photos, revision restore), Together / Long-Distance mode, Dual Timezone & Hijri/Gregorian dates, Mood/Weather/Support check-ins, 1-tap Affection gestures, and opt-in browser Geolocation Haversine distance + Safe Check-ins.
- **Chat**: Live SSE messaging, `MediaRecorder` voice notes (with playback speed & download), Darija/Arabizi multilingual search, polls, reactions, pins, and offline `localStorage` outbox.
- **Play**: 20-Chapter Quiz Adventure (520 questions unlocked together), Daily Questions, 5 server-validated Multiplayer Games (Tic-Tac-Toe, Connect Four, RPS, Memory Match, Two Truths & a Lie), Love Court, and a gentle Shared Virtual Pet.
- **Our Life**: Memory Wall, Private/Shared/Scheduled Journals, Secret Letters, PIN-protected Vault, Appreciation Jar, Love Coupons, Inside-Joke Dictionary, and Privacy-Safe Wrapped.
- **Planner**: Dual Gregorian + Hijri Calendar (`shared` / `busy_only` / `private` privacy levels), Tasks/Grocery/Packing lists, Shared Notes, Multi-currency Expenses (`MAD`/`EUR`/`USD`), Secret Gift Surprises (hidden from recipient), and Bucket List.
- **Profile & Care**: Experience Modes (`Simple`, `Standard`, `Universe`), 7 Theme Presets, 4 Languages (`EN`, `FR`, `AR` RTL, `Darija`), Consent Matrix, JSON Export, Sensitive Access Audit Log, and Imane's Private Cycle & Care Space.

## Quick Start
```bash
npm install
npm run dev
```

## Verification Commands
```bash
npm run lint
npx tsx --test src/lib/journeyLogic.test.ts src/lib/i2Universe.test.ts
npm run build
```

See `/ARCHITECTURE.md`, `/API.md`, `/PRIVACY.md`, `/CONSENT_MATRIX.md`, `/TESTING.md`, and `/IMPLEMENTATION_STATUS.md` for full technical documentation.
