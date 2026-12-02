import type { PartnerUsername } from '../lib/journeyLogic.ts';
import type { LanguageCode } from '../types/quiz.ts';
import type {
  ConsentSettings,
  JournalEntry,
  MultiplayerGameSession,
  PartnerPresenceState,
  PartnerWidget,
  StoredLocationRecord,
  VaultDocument,
} from '../lib/i2Types.ts';

/**
 * Explicit architecture contracts separating UI, application logic, data access,
 * offline sync, permissions, and native device integrations.
 * Implemented by web adapters today and native Expo adapters in `/mobile`.
 */

export type SyncStatus = 'synced' | 'pending' | 'retrying' | 'conflict' | 'error';

export type ConflictStrategy = 'last_write_wins' | 'field_merge' | 'owner_authoritative';

export interface OutboxMutation<TPayload = Record<string, unknown>> {
  id: string; // Stable client UUIDv4
  entityType:
    | 'chat_message'
    | 'widget_update'
    | 'presence'
    | 'journal'
    | 'cycle_log'
    | 'task'
    | 'calendar_event'
    | 'quiz_answer'
    | 'love_map_place'
    | 'game_move'
    | 'habit_log'
    | 'encyclopedia_entry';
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  payload: TPayload;
  version: number;
  baseVersion?: number;
  actor: PartnerUsername;
  createdAt: string;
  updatedAt: string;
  status: SyncStatus;
  retryCount: number;
  nextRetryAt: string | null;
  lastError: string | null;
}

export interface SyncDiagnostics {
  online: boolean;
  pendingCount: number;
  retryingCount: number;
  conflictCount: number;
  lastSuccessfulSyncAt: string | null;
  driver: 'web_local_indexed' | 'expo_sqlite' | 'memory';
}

export interface AuthSession {
  activeUser: PartnerUsername;
  isAuthenticated: boolean;
  mode: 'zero_login_partner_switch' | 'supabase_jwt';
  expiresAt: string | null;
  deviceId: string;
}

export interface AuthRepository {
  getCurrentSession(): Promise<AuthSession>;
  switchActivePartner(partner: PartnerUsername): Promise<AuthSession>;
  verifyVaultPin(partner: PartnerUsername, pin: string): Promise<boolean>;
  signOut?(): Promise<void>;
}

export interface DatabaseRepository {
  getWorkspaceSnapshot<T>(viewer: PartnerUsername): Promise<T>;
  saveRecord<T extends { id: string | number }>(
    table: string,
    record: T,
    viewer: PartnerUsername
  ): Promise<T>;
  deleteRecord(table: string, id: string | number, viewer: PartnerUsername): Promise<void>;
  executeLocalMigration?(version: number, sql: string): Promise<void>;
}

export interface OfflineSyncEngine {
  enqueue<TPayload>(
    mutation: Omit<OutboxMutation<TPayload>, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'retryCount' | 'nextRetryAt' | 'lastError'>
  ): Promise<OutboxMutation<TPayload>>;
  flush(dispatcher: (mutation: OutboxMutation) => Promise<void>): Promise<{ flushed: number; failed: number }>;
  getQueue(): Promise<OutboxMutation[]>;
  getDiagnostics(): Promise<SyncDiagnostics>;
  resolveConflict<T extends { updatedAt?: string; version?: number }>(
    local: T,
    remote: T,
    strategy: ConflictStrategy
  ): T;
  clearPartitionOnConsentRevoked(category: string): Promise<void>;
}

export interface MediaStorageRepository {
  uploadImage(uriOrDataUrl: string, bucket: 'memories' | 'chat' | 'vault' | 'rituals'): Promise<string>;
  uploadAudio(uriOrDataUrl: string, durationSec: number): Promise<string>;
  getLocalStorageUsageBytes(): Promise<number>;
  evictCachedMedia(olderThanIso?: string): Promise<number>;
}

export interface NotificationMessage {
  id: string;
  category:
    | 'chat'
    | 'widget'
    | 'affection'
    | 'quiz'
    | 'checkin'
    | 'cycle_care'
    | 'calendar'
    | 'ritual';
  title: string;
  body: string; // Redacted automatically if notifications_sensitive_preview === false
  deepLink: string;
  deliveredAt: string;
  channel: 'in_app' | 'local' | 'remote_push';
}

export interface PushNotificationService {
  requestPermission(): Promise<'granted' | 'denied' | 'undetermined'>;
  registerDeviceToken?(): Promise<string | null>;
  scheduleLocalNotification(
    msg: Omit<NotificationMessage, 'id' | 'deliveredAt' | 'channel'>,
    triggerAtIso?: string
  ): Promise<string>;
  showInAppBanner(msg: NotificationMessage): void;
}

export interface GpsLocationService {
  getPermissionStatus(): Promise<'granted' | 'denied' | 'undetermined'>;
  getCurrentPosition(options?: { highAccuracy?: boolean }): Promise<StoredLocationRecord | null>;
  stopForegroundTracking(): Promise<void>;
}

export interface NativeWidgetBridge {
  readonly supportsHomeScreenPinning: boolean;
  readonly fallbackMode: 'in_app_studio' | 'android_appwidget' | 'ios_widgetkit';
  pushWidgetSnapshot(widget: PartnerWidget): Promise<{ delivered: boolean; mode: string }>;
  getLastPushedAt(): Promise<string | null>;
}

export interface AudioRecordingService {
  isSupported(): boolean;
  startRecording(): Promise<void>;
  pauseRecording(): Promise<void>;
  resumeRecording(): Promise<void>;
  stopAndExport(): Promise<{ uri: string; durationSec: number } | null>;
  cancelRecording(): Promise<void>;
}

export interface BiometricAuthService {
  isHardwareAvailable(): Promise<boolean>;
  authenticate(reason: string): Promise<{ success: boolean; method: 'biometric' | 'pin_fallback' | 'unavailable' }>;
}

export interface FeatureRegistryEntry {
  key: string;
  area:
    | 'connection'
    | 'widgets'
    | 'games'
    | 'knowledge'
    | 'journals'
    | 'morocco'
    | 'planner'
    | 'privacy'
    | 'mobile_native'
    | 'infrastructure';
  title: string;
  webStatus: 'implemented' | 'partial' | 'unsupported_in_browser';
  mobileStatus: 'ready_architecture' | 'pending_native_integration';
  notes: string;
}

export type SharedAppStateSlice = {
  lang: LanguageCode;
  viewer: PartnerUsername;
  consent: ConsentSettings | null;
  presence: PartnerPresenceState | null;
  games: MultiplayerGameSession[];
  journals: JournalEntry[];
  vault: VaultDocument[];
};
