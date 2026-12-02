export type PartnerUsername = 'idriss' | 'imane';

export interface OutboxMutation {
  id: string;
  entityType: string;
  entityId: string;
  operation: 'upsert' | 'delete';
  payloadJson: string;
  version: number;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
  nextRetryAt: string;
  createdAt: string;
}

export interface AuthRepository {
  getActiveUser(): Promise<{ username: PartnerUsername; displayName: string } | null>;
  signInWithSupabase(email: string): Promise<void>;
  signOut(): Promise<void>;
}

export interface OfflineSyncRepository {
  enqueue(mutation: Omit<OutboxMutation, 'status' | 'retryCount' | 'nextRetryAt' | 'createdAt'>): Promise<void>;
  getPending(): Promise<OutboxMutation[]>;
  flushOutbox(): Promise<{ flushed: number; failed: number }>;
}

export interface MediaStorageRepository {
  uploadPrivateMedia(localUri: string, bucketPath: string): Promise<string>;
  getSignedUrl(bucketPath: string, ttlSeconds: number): Promise<string>;
}

export interface PushNotificationAdapter {
  registerDeviceToken(): Promise<string | null>;
  scheduleLocalReminder(title: string, body: string, triggerIso: string): Promise<void>;
}

export interface GpsConsentAdapter {
  requestAuthorizedPosition(precision: 'approximate' | 'precise'): Promise<{ lat: number; lng: number; accuracyMeters: number } | null>;
}

export interface NativeWidgetBridge {
  syncHomeWidgetSnapshot(payload: { title: string; body: string; updatedAt: string }): Promise<void>;
}

export interface AudioRecorderAdapter {
  startRecording(): Promise<void>;
  stopRecording(): Promise<{ uri: string; durationSec: number }>;
}

export interface BiometricLockAdapter {
  authenticate(reason: string): Promise<boolean>;
}
