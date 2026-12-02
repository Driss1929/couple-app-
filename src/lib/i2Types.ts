import type { PartnerUsername } from './journeyLogic.ts';
import type { LanguageCode } from '../types/quiz.ts';

export type ExperienceMode = 'simple' | 'standard' | 'universe';
export type ConnectionMode = 'together' | 'long_distance';
export type ThemePreset =
  | 'romantic_cream'
  | 'burgundy'
  | 'midnight'
  | 'soft_lavender'
  | 'ocean_blue'
  | 'forest_green'
  | 'ramadan';

export type MainHub = 'home' | 'chat' | 'play' | 'life' | 'planner' | 'profile';

export interface NotificationCategoryPrefs {
  quietHoursEnabled: boolean;
  quietStart: string; // HH:mm
  quietEnd: string; // HH:mm
  lowDataMode: boolean;
  batterySaverMode: boolean;
  ramadanMode: boolean;
  categories: {
    messages: boolean;
    widgets: boolean;
    affection: boolean;
    quiz: boolean;
    games: boolean;
    calendar: boolean;
    checkins: boolean;
    cycle_reminders: boolean;
  };
}

export interface ConsentSettings {
  gps_distance: boolean;
  gps_map: boolean;
  gps_precision: 'approximate' | 'precise';
  gps_expires_at: string | null;
  mood_visibility: boolean;
  availability_visibility: boolean;
  read_receipts: boolean;
  cycle_next_period: boolean;
  cycle_phase: boolean;
  cycle_wellness: boolean;
  cycle_symptoms: boolean;
  cycle_support: boolean;
  ai_assistant: boolean;
  emergency_card_visible: boolean;
  notifications_sensitive_preview: boolean;
  consentVersion: number;
  updatedAt: string;
}

export interface SensitiveAccessLogEntry {
  id: number;
  actorUsername: PartnerUsername;
  targetUsername: PartnerUsername;
  category:
    | 'consent_change'
    | 'gps_view'
    | 'cycle_view'
    | 'cycle_export'
    | 'cycle_delete'
    | 'vault_unlock'
    | 'emergency_card_view'
    | 'data_export';
  action: string;
  detail: string;
  createdAt: string;
}

export interface EventLedgerEntry {
  id: string;
  eventType:
    | 'message_sent'
    | 'voice_note_sent'
    | 'widget_updated'
    | 'affection_sent'
    | 'mood_updated'
    | 'checkin_sent'
    | 'chapter_completed'
    | 'daily_answered'
    | 'memory_added'
    | 'journal_shared'
    | 'game_finished'
    | 'pet_cared'
    | 'goal_completed'
    | 'call_ended';
  actorUsername: PartnerUsername;
  timestamp: string;
  schemaVersion: number;
  idempotencyKey: string;
  metadata: Record<string, string | number | boolean>;
}

export interface CountdownItem {
  id: number;
  title: string;
  targetIso: string;
  category: 'meeting' | 'anniversary' | 'birthday' | 'holiday' | 'trip' | 'custom';
  emoji: string;
  accent: string;
  createdBy: PartnerUsername;
}

export interface WorkspaceConfig {
  coupleNickname: string;
  relationshipStartDate: string | null;
  firstMeetingDate: string | null;
  nextMeetingDate: string | null;
  anniversaryDate: string | null;
  sharedTimezone: string;
  perUserMode: Record<PartnerUsername, ExperienceMode>;
  perUserConnectionMode: Record<PartnerUsername, ConnectionMode>;
  perUserThemePreset: Record<PartnerUsername, ThemePreset>;
  perUserTimezone: Record<PartnerUsername, string>;
  perUserLanguage: Record<PartnerUsername, LanguageCode>;
  perUserVaultPinHash: Record<PartnerUsername, string | null>;
  perUserNotifications: Record<PartnerUsername, NotificationCategoryPrefs>;
  onboardingCompleted: Record<PartnerUsername, boolean>;
  hiddenModules: Record<PartnerUsername, string[]>;
  countdowns: CountdownItem[];
  coins: number;
  xp: number;
  affectionXpToday: Record<PartnerUsername, { dateKey: string; xp: number }>;
}

export interface StrokePoint {
  x: number;
  y: number;
  color: string;
  size: number;
  isNewStroke: boolean;
  t: number;
}

export interface WidgetElement {
  id: string;
  kind: 'text' | 'sticker' | 'photo' | 'countdown' | 'mood_badge';
  content: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  color?: string;
  fontStyle?: 'serif' | 'sans' | 'mono';
}

export type WidgetType =
  | 'love_message'
  | 'drawing'
  | 'photo_note'
  | 'countdown'
  | 'mood'
  | 'pet_note'
  | 'secret_scratch'
  | 'shared_sky'
  | 'heart_jar'
  | 'interactive_plant'
  | 'voice_widget'
  | 'sticky_note'
  | 'custom';

export interface WidgetRevision {
  revision: number;
  title: string;
  widgetType: WidgetType;
  background: string;
  elements: WidgetElement[];
  strokes: StrokePoint[];
  updatedBy: PartnerUsername;
  updatedAt: string;
}

export interface PartnerWidget {
  id: string;
  senderUsername: PartnerUsername;
  recipientUsername: PartnerUsername;
  title: string;
  widgetType: WidgetType;
  background: string;
  elements: WidgetElement[];
  strokes: StrokePoint[];
  secretHiddenText?: string;
  voiceAudioUrl?: string;
  voiceDurationSec?: number;
  plantGrowth?: number;
  heartJarCount?: number;
  scheduledAt?: string | null;
  rotationEnabled?: boolean;
  acceptedByRecipient: boolean;
  mutedByRecipient: boolean;
  reactions: Array<{ username: PartnerUsername; emoji: string; createdAt: string }>;
  replies: Array<{ id: number; username: PartnerUsername; text: string; createdAt: string }>;
  revision: number;
  revisions: WidgetRevision[];
  updatedAt: string;
}

export interface ChatPoll {
  question: string;
  options: Array<{ id: string; label: string; votes: PartnerUsername[] }>;
}

export interface ChatMessage {
  id: number;
  clientMessageId?: string;
  senderUsername: PartnerUsername;
  kind: 'text' | 'voice' | 'image' | 'sticker' | 'drawing' | 'poll' | 'affection' | 'checkin' | 'link';
  body: string;
  mediaUrl?: string;
  durationSec?: number;
  strokes?: StrokePoint[];
  poll?: ChatPoll;
  replyToId?: number | null;
  reactions: Array<{ username: PartnerUsername; emoji: string }>;
  pinned: boolean;
  bookmarkedBy: PartnerUsername[];
  editedAt?: string | null;
  editHistory?: string[];
  deletedForUsers: PartnerUsername[];
  deletedForEveryone: boolean;
  scheduledFor?: string | null;
  deliveredAt: string;
  readByRecipientAt?: string | null;
  createdAt: string;
}

export type MoodOptionId =
  | 'happy'
  | 'romantic'
  | 'peaceful'
  | 'grateful'
  | 'excited'
  | 'tired'
  | 'sleepy'
  | 'hungry'
  | 'stressed'
  | 'anxious'
  | 'sad'
  | 'missing_you'
  | 'motivated'
  | 'overwhelmed'
  | 'proud'
  | 'bored'
  | 'sick';

export type SupportNeedId =
  | 'attention'
  | 'encouragement'
  | 'listen'
  | 'space'
  | 'talk'
  | 'play_game'
  | 'hug'
  | 'just_sharing'
  | 'all_good';

export type WeatherMoodId = 'sunny' | 'partly_cloudy' | 'rainy' | 'stormy' | 'peaceful' | 'rainbow';
export type AvailabilityId = 'free' | 'busy' | 'studying' | 'resting' | 'call_me' | 'commuting';

export interface PartnerPresenceState {
  username: PartnerUsername;
  moods: MoodOptionId[];
  customMood?: string;
  intensity: number;
  note: string;
  supportNeed: SupportNeedId;
  weather: WeatherMoodId;
  availability: AvailabilityId;
  availabilityNote: string;
  updatedAt: string;
}

export interface AffectionEvent {
  id: number;
  senderUsername: PartnerUsername;
  recipientUsername: PartnerUsername;
  gestureId: string;
  label: string;
  emoji: string;
  note: string;
  createdAt: string;
}

export interface StoredLocationRecord {
  username: PartnerUsername;
  lat: number;
  lng: number;
  accuracyMeters: number;
  batteryPct?: number | null;
  cityLabel?: string;
  updatedAt: string;
}

export interface SafeCheckIn {
  id: number;
  username: PartnerUsername;
  status: 'arrived' | 'leaving' | 'on_my_way' | 'safe' | 'late' | 'home' | 'custom';
  label: string;
  etaMinutes?: number | null;
  note: string;
  createdAt: string;
}

export interface CyclePeriodLog {
  id: number;
  startDate: string;
  endDate: string | null;
  flow: 'light' | 'medium' | 'heavy';
  notes: string;
  createdAt: string;
}

export interface CycleWellnessLog {
  id: number;
  dateKey: string;
  painLevel: number;
  energyLevel: number;
  sleepHours: number;
  waterGlasses: number;
  symptoms: string[];
  moodTags: string[];
  supportRequest: string;
  privateNote: string;
  createdAt: string;
}

export type JournalCategory =
  | 'private'
  | 'shared'
  | 'gratitude'
  | 'emotional'
  | 'dream'
  | 'travel'
  | 'daily'
  | 'future_letter'
  | 'unsent_letter'
  | 'one_sentence'
  | 'five_year'
  | 'parallel_diary'
  | 'voice_diary'
  | 'gratitude_exchange'
  | 'achievement'
  | 'date_review'
  | 'monthly_reflection'
  | 'before_after'
  | 'photo_a_day';

export interface JournalEntry {
  id: number;
  authorUsername: PartnerUsername;
  category: JournalCategory;
  visibility: 'private' | 'shared_now' | 'scheduled';
  unlockDate: string | null;
  title: string;
  body: string;
  checklist: Array<{ id: string; text: string; done: boolean }>;
  moodTag: string;
  tags: string[];
  imageUrl?: string;
  audioUrl?: string;
  themeColor: string;
  reactions: Array<{ username: PartnerUsername; emoji: string }>;
  comments: Array<{ id: number; username: PartnerUsername; text: string; createdAt: string }>;
  createdAt: string;
  updatedAt: string;
}

export interface VaultDocument {
  id: number;
  ownerUsername: PartnerUsername;
  visibility: 'private' | 'shared';
  docType: 'passport' | 'id_card' | 'ticket' | 'insurance' | 'reservation' | 'certificate' | 'note';
  title: string;
  referenceNumber: string;
  expiryDate: string;
  notes: string;
  fileUrl?: string;
  createdAt: string;
}

export interface AppreciationNote {
  id: number;
  authorUsername: PartnerUsername;
  text: string;
  createdAt: string;
}

export interface LoveCoupon {
  id: number;
  creatorUsername: PartnerUsername;
  title: string;
  description: string;
  emoji: string;
  redeemedBy: PartnerUsername | null;
  redeemedAt: string | null;
  createdAt: string;
}

export interface InsideJokeEntry {
  id: number;
  term: string;
  meaning: string;
  originStory: string;
  languageTag: 'darija' | 'fr' | 'en' | 'ar' | 'mixed';
  addedBy: PartnerUsername;
  createdAt: string;
}

export type GameType =
  | 'tic_tac_toe'
  | 'connect_four'
  | 'rps'
  | 'memory_match'
  | 'two_truths'
  | 'chess'
  | 'checkers'
  | 'hangman'
  | 'battleship'
  | 'dots_and_boxes'
  | 'sudoku'
  | 'draw_and_guess'
  | 'finish_sentence'
  | 'mind_reading'
  | 'build_a_story'
  | 'one_word'
  | 'cooking_battle';

export interface MultiplayerGameSession {
  id: number;
  gameType: GameType;
  status: 'active' | 'finished';
  createdBy: PartnerUsername;
  turn: PartnerUsername;
  winner: PartnerUsername | 'draw' | null;
  state: Record<string, unknown>;
  movesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CourtCase {
  id: number;
  filedBy: PartnerUsername;
  accused: PartnerUsername;
  title: string;
  charge: string;
  evidenceIdriss: string;
  evidenceImane: string;
  votes: Record<PartnerUsername, 'guilty_cute' | 'innocent' | 'settlement' | null>;
  verdict: string | null;
  createdAt: string;
}

export interface VirtualPetState {
  adopted: boolean;
  species: 'cat' | 'dog' | 'rabbit' | 'penguin' | 'panda' | 'fennec';
  name: string;
  accentColor: string;
  accessory: 'none' | 'scarf' | 'glasses' | 'crown' | 'flower';
  happiness: number;
  energy: number;
  fullness: number;
  level: number;
  xp: number;
  lastInteractionBy: PartnerUsername | null;
  lastActionLabel: string;
  diary: Array<{ id: number; actor: PartnerUsername; action: string; timestamp: string }>;
}

export interface VirtualHomeState {
  activeRoom: 'living_room' | 'bedroom' | 'kitchen' | 'garden' | 'game_room' | 'pet_room' | 'memory_room' | 'music_room';
  wallTheme: string;
  lightingMood: 'warm_lantern' | 'daylight' | 'starlight';
  unlockedFurniture: string[];
  placedItems: Array<{ id: string; room: string; item: string; emoji: string }>;
  gardenPlants: Array<{ id: number; name: string; species: string; growthPct: number; wateredBy: PartnerUsername; wateredAt: string }>;
  dreamHomeProposals: Partial<Record<PartnerUsername, { location: string; style: string; mustHave: string; budgetNote: string }>>;
  coinLedger: Array<{ id: number; actor: PartnerUsername; delta: number; reason: string; createdAt: string }>;
}

export interface LoveMapPlace {
  id: number;
  addedBy: PartnerUsername;
  title: string;
  city: string;
  lat: number;
  lng: number;
  visitedDate: string;
  category: 'first_date' | 'cafe' | 'travel' | 'favorite_spot' | 'restaurant';
  memoryNote: string;
  photoUrl?: string;
  createdAt: string;
}

export interface SwipeMatchDeckState {
  deckKey: 'movies' | 'food' | 'date_ideas' | 'travel' | 'gifts';
  votes: Record<PartnerUsername, Record<string, 'like' | 'pass'>>;
}

export interface PhotoRitualItem {
  id: number;
  dateKey: string;
  prompt: string;
  submissions: Partial<Record<PartnerUsername, { imageUrl: string; caption: string; submittedAt: string }>>;
  skippedBy: PartnerUsername[];
}

export interface TimeCapsuleItem {
  id: number;
  authorUsername: PartnerUsername;
  title: string;
  body: string;
  unlockDate: string;
  kind: 'time_capsule' | 'future_prediction' | 'open_when';
  openWhenTag?: string;
  openedByRecipient: boolean;
  createdAt: string;
}

export interface EncyclopediaEntry {
  id: number;
  ownerUsername: PartnerUsername;
  section:
    | 'facts'
    | 'learned_about_you'
    | 'want_you_to_know'
    | 'remember_this'
    | 'happy_list'
    | 'comfort_guide'
    | 'current_interests'
    | 'sizes_card'
    | 'relationship_faq';
  key: string;
  value: string;
  updatedAt: string;
}

export interface WatchMediaItem {
  id: number;
  addedBy: PartnerUsername;
  title: string;
  kind: 'movie' | 'series';
  genre: string;
  status: 'watchlist' | 'watching' | 'watched';
  progressLabel: string;
  ratingIdriss?: number;
  ratingImane?: number;
  createdAt: string;
}

export interface RadioTrackItem {
  id: number;
  addedBy: PartnerUsername;
  title: string;
  artist: string;
  linkUrl: string;
  dedicationNote: string;
  createdAt: string;
}

export interface RecipeItem {
  id: number;
  addedBy: PartnerUsername;
  title: string;
  ingredients: string[];
  instructions: string;
  mealDay?: string;
  createdAt: string;
}

export interface TravelPlanItem {
  id: number;
  createdBy: PartnerUsername;
  destination: string;
  startDate: string;
  endDate: string;
  accommodation: string;
  estimatedBudgetMad: number;
  itineraryNotes: string;
  packingChecklist: Array<{ id: string; label: string; packed: boolean }>;
  createdAt: string;
}

export interface SubscriptionItem {
  id: number;
  name: string;
  amount: number;
  currency: 'MAD' | 'EUR' | 'USD';
  cycle: 'monthly' | 'yearly';
  renewalDay: string;
  paidBy: PartnerUsername | 'split';
}

export interface DecisionPollItem {
  id: number;
  createdBy: PartnerUsername;
  title: string;
  pros: string[];
  cons: string[];
  votes: Record<PartnerUsername, 'yes' | 'no' | 'discuss' | null>;
}

export interface SupportReflectionItem {
  id: number;
  authorUsername: PartnerUsername;
  kind: 'weekly_reflection' | 'apology' | 'promise' | 'agreement' | 'boundary';
  title: string;
  body: string;
  acknowledgedByPartner: boolean;
  createdAt: string;
}

export interface EmergencyCardData {
  ownerUsername: PartnerUsername;
  bloodType: string;
  allergies: string;
  medications: string;
  emergencyContact: string;
  importantNotes: string;
  selfEnteredDisclaimer: true;
  updatedAt: string;
}

export interface HabitLogItem {
  id: number;
  ownerUsername: PartnerUsername;
  dateKey: string;
  waterGlasses: number;
  sleepHours: number;
  walkMinutes: number;
  studyMinutes: number;
  meditationMinutes: number;
  note: string;
}

export interface ConnectionSignalsState {
  thinkingOfYouCount: Record<PartnerUsername, number>;
  lastSimultaneousTouchAt: Record<PartnerUsername, string | null>;
  togetherSessions: Array<{ id: number; label: string; minutesSpent: number; dateKey: string; recordedBy: PartnerUsername }>;
  silentFocusSession: { active: boolean; startedBy: PartnerUsername | null; endsAt: string | null; label: string };
  moroccoVisitedCities: string[];
  moroccoTriedDishes: string[];
  sharedLinks: Array<{ id: number; addedBy: PartnerUsername; title: string; url: string; category: string; createdAt: string }>;
  restaurantPassport: Array<{ id: number; name: string; city: string; visitedDate: string; favoriteDish: string }>;
  sharedContacts: Array<{ id: number; name: string; role: string; phone: string }>;
  partnerReminders: Array<{ id: number; ownerUsername: PartnerUsername; text: string; dueDate: string; done: boolean }>;
}

export interface CallSignalEvent {
  id: number;
  from: PartnerUsername;
  to: PartnerUsername;
  type: 'offer' | 'answer' | 'ice' | 'end' | 'ring';
  mode: 'audio' | 'video';
  payload: unknown;
  createdAt: string;
}

export interface CallLogEntry {
  id: number;
  caller: PartnerUsername;
  callee: PartnerUsername;
  mode: 'audio' | 'video';
  status: 'ringing' | 'active' | 'ended' | 'declined';
  startedAt: string;
  endedAt?: string;
}

export interface CalendarEventItem {
  id: number;
  ownerUsername: PartnerUsername;
  title: string;
  dateKey: string;
  timeStr: string;
  category: 'date' | 'anniversary' | 'birthday' | 'holiday' | 'work_study' | 'trip' | 'personal';
  privacy: 'shared' | 'busy_only' | 'private';
  notes: string;
  createdAt: string;
}

export interface SharedTaskItem {
  id: number;
  creatorUsername: PartnerUsername;
  assignedTo: PartnerUsername | 'both';
  title: string;
  listType: 'task' | 'grocery' | 'packing';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

export interface SharedNoteItem {
  id: number;
  authorUsername: PartnerUsername;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  updatedAt: string;
}

export interface ExpenseItem {
  id: number;
  paidBy: PartnerUsername;
  title: string;
  amount: number;
  currency: 'MAD' | 'EUR' | 'USD';
  category: 'date' | 'travel' | 'food' | 'gift' | 'home' | 'other';
  splitType: 'shared_50_50' | 'treat' | 'personal';
  dateKey: string;
  createdAt: string;
}

export interface WishlistGiftItem {
  id: number;
  ownerUsername: PartnerUsername;
  targetFor: PartnerUsername;
  isSecretSurprise: boolean;
  title: string;
  category: string;
  estimatedPrice: string;
  notes: string;
  purchased: boolean;
  createdAt: string;
}

export interface WrappedReport {
  generatedAt: string;
  periodLabel: string;
  totalEvents: number;
  messagesCount: number;
  voiceNotesCount: number;
  widgetsSharedCount: number;
  affectionGesturesCount: number;
  chaptersCompletedCount: number;
  dailyQuestionsAnswered: number;
  sharedMemoriesCount: number;
  sharedJournalsCount: number;
  gamesPlayedCount: number;
  topSenderMoodNote: string;
  highlights: string[];
  privacyNotice: string;
}
