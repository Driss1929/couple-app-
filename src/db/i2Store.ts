import { hashPassword } from '../lib/crypto.ts';
import type { PartnerUsername } from '../lib/journeyLogic.ts';
import type {
  AffectionEvent,
  AppreciationNote,
  CalendarEventItem,
  CallLogEntry,
  ChatMessage,
  ConnectionSignalsState,
  ConsentSettings,
  CourtCase,
  CyclePeriodLog,
  CycleWellnessLog,
  DecisionPollItem,
  EmergencyCardData,
  EncyclopediaEntry,
  EventLedgerEntry,
  ExpenseItem,
  HabitLogItem,
  InsideJokeEntry,
  JournalEntry,
  LoveCoupon,
  LoveMapPlace,
  MultiplayerGameSession,
  NotificationCategoryPrefs,
  PartnerPresenceState,
  PartnerWidget,
  PhotoRitualItem,
  RadioTrackItem,
  RecipeItem,
  SafeCheckIn,
  SensitiveAccessLogEntry,
  SharedNoteItem,
  SharedTaskItem,
  StoredLocationRecord,
  SubscriptionItem,
  SupportReflectionItem,
  SwipeMatchDeckState,
  TimeCapsuleItem,
  TravelPlanItem,
  VaultDocument,
  VirtualHomeState,
  VirtualPetState,
  WatchMediaItem,
  WishlistGiftItem,
  WorkspaceConfig,
} from '../lib/i2Types.ts';

function defaultNotificationPrefs(): NotificationCategoryPrefs {
  return {
    quietHoursEnabled: false,
    quietStart: '23:00',
    quietEnd: '07:00',
    lowDataMode: false,
    batterySaverMode: false,
    ramadanMode: false,
    categories: {
      messages: true,
      widgets: true,
      affection: true,
      quiz: true,
      games: true,
      calendar: true,
      checkins: true,
      cycle_reminders: true,
    },
  };
}

function defaultConsent(now: string): ConsentSettings {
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
    cycle_support: true,
    ai_assistant: false,
    emergency_card_visible: false,
    notifications_sensitive_preview: false,
    consentVersion: 1,
    updatedAt: now,
  };
}

function defaultPresence(username: PartnerUsername, now: string): PartnerPresenceState {
  return {
    username,
    moods: ['peaceful'],
    intensity: 3,
    note: '',
    supportNeed: 'all_good',
    weather: 'sunny',
    availability: 'free',
    availabilityNote: '',
    updatedAt: now,
  };
}

function defaultWidget(sender: PartnerUsername, recipient: PartnerUsername, now: string): PartnerWidget {
  const greeting =
    sender === 'idriss'
      ? 'Thinking of you today, Imane. Tap to draw or leave a note on my screen!'
      : 'Salaam Idriss! Send a doodle, photo, or sweet note right here.';
  return {
    id: `widget_${sender}_to_${recipient}`,
    senderUsername: sender,
    recipientUsername: recipient,
    title: sender === 'idriss' ? 'From Idriss' : 'From Imane',
    widgetType: 'love_message',
    background: sender === 'idriss'
      ? 'linear-gradient(135deg, #7A1C3D 0%, #B83B66 100%)'
      : 'linear-gradient(135deg, #4B2840 0%, #8C4A6E 100%)',
    elements: [
      {
        id: `el_${sender}_1`,
        kind: 'text',
        content: greeting,
        x: 50,
        y: 52,
        scale: 1,
        rotation: 0,
        color: '#FFFFFF',
        fontStyle: 'serif',
      },
      {
        id: `el_${sender}_2`,
        kind: 'sticker',
        content: sender === 'idriss' ? '❤️' : '✨',
        x: 84,
        y: 22,
        scale: 1.2,
        rotation: -6,
      },
    ],
    strokes: [],
    plantGrowth: 15,
    heartJarCount: 0,
    scheduledAt: null,
    rotationEnabled: false,
    acceptedByRecipient: true,
    mutedByRecipient: false,
    reactions: [],
    replies: [],
    revision: 1,
    revisions: [
      {
        revision: 1,
        title: sender === 'idriss' ? 'From Idriss' : 'From Imane',
        widgetType: 'love_message',
        background: sender === 'idriss'
          ? 'linear-gradient(135deg, #7A1C3D 0%, #B83B66 100%)'
          : 'linear-gradient(135deg, #4B2840 0%, #8C4A6E 100%)',
        elements: [
          {
            id: `el_${sender}_1`,
            kind: 'text',
            content: greeting,
            x: 50,
            y: 52,
            scale: 1,
            rotation: 0,
            color: '#FFFFFF',
            fontStyle: 'serif',
          },
        ],
        strokes: [],
        updatedBy: sender,
        updatedAt: now,
      },
    ],
    updatedAt: now,
  };
}

class I2UniverseStore {
  private nextId = 5000;

  workspace: WorkspaceConfig;
  consent: Record<PartnerUsername, ConsentSettings>;
  accessLogs: SensitiveAccessLogEntry[] = [];
  eventLedger: EventLedgerEntry[] = [];
  widgets: Record<PartnerUsername, PartnerWidget>;
  chatMessages: ChatMessage[] = [];
  typingState: Record<PartnerUsername, { isTyping: boolean; updatedAt: string }>;
  presence: Record<PartnerUsername, PartnerPresenceState>;
  affections: AffectionEvent[] = [];
  locations: Record<PartnerUsername, StoredLocationRecord | null>;
  checkIns: SafeCheckIn[] = [];
  cyclePeriods: CyclePeriodLog[] = [];
  cycleWellness: CycleWellnessLog[] = [];
  journals: JournalEntry[] = [];
  vaultDocs: VaultDocument[] = [];
  appreciationJar: AppreciationNote[] = [];
  loveCoupons: LoveCoupon[] = [];
  insideJokes: InsideJokeEntry[] = [];
  games: MultiplayerGameSession[] = [];
  courtCases: CourtCase[] = [];
  pet: VirtualPetState;
  calendarEvents: CalendarEventItem[] = [];
  tasks: SharedTaskItem[] = [];
  notes: SharedNoteItem[] = [];
  expenses: ExpenseItem[] = [];
  wishlist: WishlistGiftItem[] = [];

  // Expanded I² Universe Modules
  virtualHome: VirtualHomeState;
  loveMapPlaces: LoveMapPlace[] = [];
  swipeDecks: Record<string, SwipeMatchDeckState>;
  photoRituals: PhotoRitualItem[] = [];
  timeCapsules: TimeCapsuleItem[] = [];
  encyclopedia: EncyclopediaEntry[] = [];
  watchList: WatchMediaItem[] = [];
  radioPlaylist: RadioTrackItem[] = [];
  recipes: RecipeItem[] = [];
  travelPlans: TravelPlanItem[] = [];
  subscriptions: SubscriptionItem[] = [];
  decisions: DecisionPollItem[] = [];
  supportReflections: SupportReflectionItem[] = [];
  emergencyCards: Partial<Record<PartnerUsername, EmergencyCardData>> = {};
  habits: HabitLogItem[] = [];
  connectionSignals: ConnectionSignalsState;
  callLogs: CallLogEntry[] = [];

  constructor() {
    const now = new Date().toISOString();
    const todayKey = now.slice(0, 10);

    this.workspace = {
      coupleNickname: 'Idriss & Imane',
      relationshipStartDate: null,
      firstMeetingDate: null,
      nextMeetingDate: null,
      anniversaryDate: null,
      sharedTimezone: 'Africa/Casablanca',
      perUserMode: { idriss: 'universe', imane: 'universe' },
      perUserConnectionMode: { idriss: 'together', imane: 'together' },
      perUserThemePreset: { idriss: 'romantic_cream', imane: 'romantic_cream' },
      perUserTimezone: { idriss: 'Africa/Casablanca', imane: 'Africa/Casablanca' },
      perUserLanguage: { idriss: 'en', imane: 'en' },
      perUserVaultPinHash: { idriss: null, imane: null },
      perUserNotifications: {
        idriss: defaultNotificationPrefs(),
        imane: defaultNotificationPrefs(),
      },
      onboardingCompleted: { idriss: false, imane: false },
      hiddenModules: { idriss: [], imane: [] },
      countdowns: [],
      coins: 120,
      xp: 50,
      affectionXpToday: {
        idriss: { dateKey: todayKey, xp: 0 },
        imane: { dateKey: todayKey, xp: 0 },
      },
    };

    this.consent = {
      idriss: defaultConsent(now),
      imane: defaultConsent(now),
    };

    this.widgets = {
      imane: defaultWidget('idriss', 'imane', now),
      idriss: defaultWidget('imane', 'idriss', now),
    };

    this.typingState = {
      idriss: { isTyping: false, updatedAt: now },
      imane: { isTyping: false, updatedAt: now },
    };

    this.presence = {
      idriss: defaultPresence('idriss', now),
      imane: defaultPresence('imane', now),
    };

    this.locations = {
      idriss: null,
      imane: null,
    };

    this.chatMessages = [
      {
        id: this.allocateId(),
        senderUsername: 'idriss',
        kind: 'text',
        body: 'Welcome to our I² Universe! Two personalities, one story.',
        reactions: [{ username: 'imane', emoji: '❤️' }],
        pinned: true,
        bookmarkedBy: [],
        deletedForUsers: [],
        deletedForEveryone: false,
        deliveredAt: now,
        readByRecipientAt: now,
        createdAt: now,
      },
    ];

    this.appreciationJar = [
      {
        id: this.allocateId(),
        authorUsername: 'idriss',
        text: 'Thank you for making ordinary evenings feel calm and warm.',
        createdAt: now,
      },
      {
        id: this.allocateId(),
        authorUsername: 'imane',
        text: 'I appreciate how carefully you listen even to the little details.',
        createdAt: now,
      },
    ];

    this.loveCoupons = [
      {
        id: this.allocateId(),
        creatorUsername: 'idriss',
        title: 'Atay & Late-Night Talk',
        description: 'Redeem anytime for fresh mint tea and uninterrupted conversation.',
        emoji: '🫖',
        redeemedBy: null,
        redeemedAt: null,
        createdAt: now,
      },
      {
        id: this.allocateId(),
        creatorUsername: 'imane',
        title: 'Pick Our Next Date Spot',
        description: 'Full veto power on food, café, or sunset walk.',
        emoji: '🌅',
        redeemedBy: null,
        redeemedAt: null,
        createdAt: now,
      },
    ];

    this.insideJokes = [
      {
        id: this.allocateId(),
        term: 'Plan B dyal Atay',
        meaning: 'Dropping everything for mint tea whenever life gets too busy.',
        originStory: 'Started from our favorite late evening catch-ups.',
        languageTag: 'darija',
        addedBy: 'idriss',
        createdAt: now,
      },
    ];

    this.pet = {
      adopted: false,
      species: 'cat',
      name: 'Mochi',
      accentColor: '#7A1C3D',
      accessory: 'none',
      happiness: 85,
      energy: 85,
      fullness: 80,
      level: 1,
      xp: 0,
      lastInteractionBy: null,
      lastActionLabel: 'Ready to be adopted together!',
      diary: [],
    };

    this.virtualHome = {
      activeRoom: 'living_room',
      wallTheme: 'Warm Cream & Zellij',
      lightingMood: 'warm_lantern',
      unlockedFurniture: ['Moroccan Brass Lantern', 'Mint Tea Tray', 'Velvet Reading Cushion'],
      placedItems: [
        { id: 'item_starter_lantern', room: 'living_room', item: 'Moroccan Brass Lantern', emoji: '🏮' },
        { id: 'item_starter_tea', room: 'kitchen', item: 'Mint Tea Tray', emoji: '🫖' },
      ],
      gardenPlants: [
        {
          id: this.allocateId(),
          name: 'Our Little Olive Sapling',
          species: 'Olive Tree',
          growthPct: 25,
          wateredBy: 'idriss',
          wateredAt: now,
        },
      ],
      dreamHomeProposals: {},
      coinLedger: [
        { id: this.allocateId(), actor: 'idriss', delta: 120, reason: 'Sanctuary welcome fund', createdAt: now },
      ],
    };

    this.swipeDecks = {
      movies: { deckKey: 'movies', votes: { idriss: {}, imane: {} } },
      food: { deckKey: 'food', votes: { idriss: {}, imane: {} } },
      date_ideas: { deckKey: 'date_ideas', votes: { idriss: {}, imane: {} } },
      travel: { deckKey: 'travel', votes: { idriss: {}, imane: {} } },
      gifts: { deckKey: 'gifts', votes: { idriss: {}, imane: {} } },
    };

    this.connectionSignals = {
      thinkingOfYouCount: { idriss: 0, imane: 0 },
      lastSimultaneousTouchAt: { idriss: null, imane: null },
      togetherSessions: [],
      silentFocusSession: { active: false, startedBy: null, endsAt: null, label: 'Study & Calm Focus' },
      moroccoVisitedCities: [],
      moroccoTriedDishes: [],
      sharedLinks: [],
      restaurantPassport: [],
      sharedContacts: [],
      partnerReminders: [],
    };
  }

  allocateId(): number {
    this.nextId += 1;
    return this.nextId;
  }

  recordEvent(
    eventType: EventLedgerEntry['eventType'],
    actorUsername: PartnerUsername,
    metadata: Record<string, string | number | boolean> = {},
    idempotencyKey?: string
  ): void {
    const key = idempotencyKey || `${eventType}_${actorUsername}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    if (this.eventLedger.some((e) => e.idempotencyKey === key)) return;
    this.eventLedger.push({
      id: `evt_${this.allocateId()}`,
      eventType,
      actorUsername,
      timestamp: new Date().toISOString(),
      schemaVersion: 1,
      idempotencyKey: key,
      metadata,
    });
    if (this.eventLedger.length > 2000) {
      this.eventLedger = this.eventLedger.slice(-2000);
    }
  }

  recordSensitiveAccess(
    actorUsername: PartnerUsername,
    targetUsername: PartnerUsername,
    category: SensitiveAccessLogEntry['category'],
    action: string,
    detail: string
  ): void {
    this.accessLogs.unshift({
      id: this.allocateId(),
      actorUsername,
      targetUsername,
      category,
      action,
      detail,
      createdAt: new Date().toISOString(),
    });
    if (this.accessLogs.length > 500) {
      this.accessLogs = this.accessLogs.slice(0, 500);
    }
  }

  awardAffectionXp(username: PartnerUsername, amount: number): number {
    const todayKey = new Date().toISOString().slice(0, 10);
    const current = this.workspace.affectionXpToday[username];
    if (!current || current.dateKey !== todayKey) {
      this.workspace.affectionXpToday[username] = { dateKey: todayKey, xp: 0 };
    }
    const bucket = this.workspace.affectionXpToday[username];
    const remaining = Math.max(0, 30 - bucket.xp);
    const granted = Math.min(amount, remaining);
    if (granted > 0) {
      bucket.xp += granted;
      this.workspace.xp += granted;
      this.workspace.coins += Math.max(1, Math.floor(granted / 2));
    }
    return granted;
  }

  setVaultPin(username: PartnerUsername, pin: string): void {
    this.workspace.perUserVaultPinHash[username] = hashPassword(pin);
  }

  serializeSnapshot(): string {
    return JSON.stringify({
      nextId: this.nextId,
      workspace: this.workspace,
      consent: this.consent,
      accessLogs: this.accessLogs,
      eventLedger: this.eventLedger,
      widgets: this.widgets,
      chatMessages: this.chatMessages,
      presence: this.presence,
      affections: this.affections,
      locations: this.locations,
      checkIns: this.checkIns,
      cyclePeriods: this.cyclePeriods,
      cycleWellness: this.cycleWellness,
      journals: this.journals,
      vaultDocs: this.vaultDocs,
      appreciationJar: this.appreciationJar,
      loveCoupons: this.loveCoupons,
      insideJokes: this.insideJokes,
      games: this.games,
      courtCases: this.courtCases,
      pet: this.pet,
      calendarEvents: this.calendarEvents,
      tasks: this.tasks,
      notes: this.notes,
      expenses: this.expenses,
      wishlist: this.wishlist,
      virtualHome: this.virtualHome,
      loveMapPlaces: this.loveMapPlaces,
      swipeDecks: this.swipeDecks,
      photoRituals: this.photoRituals,
      timeCapsules: this.timeCapsules,
      encyclopedia: this.encyclopedia,
      watchList: this.watchList,
      radioPlaylist: this.radioPlaylist,
      recipes: this.recipes,
      travelPlans: this.travelPlans,
      subscriptions: this.subscriptions,
      decisions: this.decisions,
      supportReflections: this.supportReflections,
      emergencyCards: this.emergencyCards,
      habits: this.habits,
      connectionSignals: this.connectionSignals,
      callLogs: this.callLogs,
    });
  }

  hydrateFromSnapshot(raw: string): void {
    try {
      const parsed = JSON.parse(raw) as Partial<I2UniverseStore> & { nextId?: number };
      if (typeof parsed.nextId === 'number') this.nextId = parsed.nextId;
      if (parsed.workspace) {
        this.workspace = {
          ...this.workspace,
          ...parsed.workspace,
          perUserNotifications: parsed.workspace.perUserNotifications ?? this.workspace.perUserNotifications,
        };
      }
      if (parsed.consent) {
        this.consent = {
          idriss: { ...this.consent.idriss, ...(parsed.consent.idriss ?? {}) },
          imane: { ...this.consent.imane, ...(parsed.consent.imane ?? {}) },
        };
      }
      if (Array.isArray(parsed.accessLogs)) this.accessLogs = parsed.accessLogs;
      if (Array.isArray(parsed.eventLedger)) this.eventLedger = parsed.eventLedger;
      if (parsed.widgets) this.widgets = parsed.widgets;
      if (Array.isArray(parsed.chatMessages)) this.chatMessages = parsed.chatMessages;
      if (parsed.presence) this.presence = parsed.presence;
      if (Array.isArray(parsed.affections)) this.affections = parsed.affections;
      if (parsed.locations) this.locations = parsed.locations;
      if (Array.isArray(parsed.checkIns)) this.checkIns = parsed.checkIns;
      if (Array.isArray(parsed.cyclePeriods)) this.cyclePeriods = parsed.cyclePeriods;
      if (Array.isArray(parsed.cycleWellness)) this.cycleWellness = parsed.cycleWellness;
      if (Array.isArray(parsed.journals)) this.journals = parsed.journals;
      if (Array.isArray(parsed.vaultDocs)) this.vaultDocs = parsed.vaultDocs;
      if (Array.isArray(parsed.appreciationJar)) this.appreciationJar = parsed.appreciationJar;
      if (Array.isArray(parsed.loveCoupons)) this.loveCoupons = parsed.loveCoupons;
      if (Array.isArray(parsed.insideJokes)) this.insideJokes = parsed.insideJokes;
      if (Array.isArray(parsed.games)) this.games = parsed.games;
      if (Array.isArray(parsed.courtCases)) this.courtCases = parsed.courtCases;
      if (parsed.pet) this.pet = parsed.pet;
      if (Array.isArray(parsed.calendarEvents)) this.calendarEvents = parsed.calendarEvents;
      if (Array.isArray(parsed.tasks)) this.tasks = parsed.tasks;
      if (Array.isArray(parsed.notes)) this.notes = parsed.notes;
      if (Array.isArray(parsed.expenses)) this.expenses = parsed.expenses;
      if (Array.isArray(parsed.wishlist)) this.wishlist = parsed.wishlist;
      if (parsed.virtualHome) this.virtualHome = parsed.virtualHome;
      if (Array.isArray(parsed.loveMapPlaces)) this.loveMapPlaces = parsed.loveMapPlaces;
      if (parsed.swipeDecks) this.swipeDecks = parsed.swipeDecks;
      if (Array.isArray(parsed.photoRituals)) this.photoRituals = parsed.photoRituals;
      if (Array.isArray(parsed.timeCapsules)) this.timeCapsules = parsed.timeCapsules;
      if (Array.isArray(parsed.encyclopedia)) this.encyclopedia = parsed.encyclopedia;
      if (Array.isArray(parsed.watchList)) this.watchList = parsed.watchList;
      if (Array.isArray(parsed.radioPlaylist)) this.radioPlaylist = parsed.radioPlaylist;
      if (Array.isArray(parsed.recipes)) this.recipes = parsed.recipes;
      if (Array.isArray(parsed.travelPlans)) this.travelPlans = parsed.travelPlans;
      if (Array.isArray(parsed.subscriptions)) this.subscriptions = parsed.subscriptions;
      if (Array.isArray(parsed.decisions)) this.decisions = parsed.decisions;
      if (Array.isArray(parsed.supportReflections)) this.supportReflections = parsed.supportReflections;
      if (parsed.emergencyCards) this.emergencyCards = parsed.emergencyCards;
      if (Array.isArray(parsed.habits)) this.habits = parsed.habits;
      if (parsed.connectionSignals) this.connectionSignals = { ...this.connectionSignals, ...parsed.connectionSignals };
      if (Array.isArray(parsed.callLogs)) this.callLogs = parsed.callLogs;
    } catch {
      // ignore corrupted snapshot
    }
  }
}

declare global {
  var _i2UniverseStore: I2UniverseStore | undefined;
}

export const i2Store = global._i2UniverseStore ?? new I2UniverseStore();
global._i2UniverseStore = i2Store;
