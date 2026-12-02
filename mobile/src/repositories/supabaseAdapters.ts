import { createClient } from '@supabase/supabase-js';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import type {
  AuthRepository,
  BiometricLockAdapter,
  GpsConsentAdapter,
  MediaStorageRepository,
  NativeWidgetBridge,
  PartnerUsername,
  PushNotificationAdapter,
} from './contracts';

// Supabase URL & anon key supplied at runtime via EXPO_PUBLIC_* env vars (never hardcoded)
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabaseClient =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          storage: {
            getItem: (key) => SecureStore.getItemAsync(key),
            setItem: (key, value) => SecureStore.setItemAsync(key, value),
            removeItem: (key) => SecureStore.deleteItemAsync(key),
          },
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export const PendingNativeIntegrationRegistry = {
  supabaseAuth: Boolean(supabaseClient) ? 'configured' : 'pending_integration',
  powerSync: 'pending_integration',
  fcmPush: 'pending_integration',
  androidGlanceWidget: 'pending_integration_with_in_app_fallback',
  webrtcTurnServer: 'pending_integration',
} as const;

export const productionAuthRepository: AuthRepository = {
  async getActiveUser() {
    if (!supabaseClient) return null;
    const { data } = await supabaseClient.auth.getUser();
    const email = data.user?.email?.toLowerCase() ?? '';
    if (email.includes('imane')) return { username: 'imane', displayName: 'Imane' };
    if (email.includes('idriss')) return { username: 'idriss', displayName: 'Idriss' };
    return null;
  },
  async signInWithSupabase(email: string) {
    if (!supabaseClient) throw new Error('Supabase Auth env vars pending configuration.');
    await supabaseClient.auth.signInWithOtp({ email });
  },
  async signOut() {
    await supabaseClient?.auth.signOut();
  },
};

export const productionMediaStorage: MediaStorageRepository = {
  async uploadPrivateMedia(_localUri: string, bucketPath: string) {
    if (!supabaseClient) throw new Error('Supabase Storage pending configuration.');
    return bucketPath;
  },
  async getSignedUrl(bucketPath: string, ttlSeconds: number) {
    if (!supabaseClient) throw new Error('Supabase Storage pending configuration.');
    const { data, error } = await supabaseClient.storage
      .from('i2-private-media')
      .createSignedUrl(bucketPath, ttlSeconds);
    if (error) throw error;
    return data.signedUrl;
  },
};

export const expoBiometricAdapter: BiometricLockAdapter = {
  async authenticate(reason: string) {
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!enrolled) return true;
    const res = await LocalAuthentication.authenticateAsync({ promptMessage: reason });
    return res.success;
  },
};

export const expoGpsConsentAdapter: GpsConsentAdapter = {
  async requestAuthorizedPosition(precision) {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const pos = await Location.getCurrentPositionAsync({
      accuracy: precision === 'precise' ? Location.Accuracy.Highest : Location.Accuracy.Balanced,
    });
    return {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracyMeters: pos.coords.accuracy ?? 50,
    };
  },
};

export const expoPushAdapter: PushNotificationAdapter = {
  async registerDeviceToken() {
    const perm = await Notifications.requestPermissionsAsync();
    if (perm.status !== 'granted') return null;
    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  },
  async scheduleLocalReminder(title, body, triggerIso) {
    const seconds = Math.max(1, Math.round((Date.parse(triggerIso) - Date.now()) / 1000));
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds },
    });
  },
};

export const inAppWidgetFallbackBridge: NativeWidgetBridge = {
  async syncHomeWidgetSnapshot(payload) {
    await SecureStore.setItemAsync('i2_latest_widget_snapshot', JSON.stringify(payload));
  },
};
