import { Pressable, ScrollView, Text, View } from 'react-native';
import { useUniverseStore } from '../../src/stores/useUniverseStore';

export default function MobileHomeScreen() {
  const { activeUser, thinkingCount, outboxPendingCount, switchPartner, incrementThinking } =
    useUniverseStore();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#FCF8F7' }} contentContainerStyle={{ padding: 20, gap: 16 }}>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#EAE0E5' }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#7A1C3D', textTransform: 'uppercase' }}>
          I² Universe · {activeUser === 'idriss' ? 'Idriss' : 'Imane'}
        </Text>
        <Text style={{ fontSize: 24, fontWeight: '700', color: '#231820', marginTop: 6 }}>
          Our Sanctuary Everywhere
        </Text>
        <Text style={{ fontSize: 13, color: '#6E5D68', marginTop: 4 }}>
          Offline-first SQLite outbox queue: {outboxPendingCount} pending sync items
        </Text>
      </View>

      <Pressable
        onPress={incrementThinking}
        style={{ backgroundColor: '#7A1C3D', borderRadius: 16, padding: 16, alignItems: 'center' }}
      >
        <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
          💛 Send Silent Thinking of You ({thinkingCount[activeUser]})
        </Text>
      </Pressable>

      <Pressable
        onPress={switchPartner}
        style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#EAE0E5', alignItems: 'center' }}
      >
        <Text style={{ color: '#7A1C3D', fontWeight: '600', fontSize: 13 }}>
          Switch Active Preview Partner ({activeUser === 'idriss' ? '→ Imane' : '→ Idriss'})
        </Text>
      </Pressable>
    </ScrollView>
  );
}
