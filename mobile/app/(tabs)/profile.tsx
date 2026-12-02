import { ScrollView, Text, View } from 'react-native';
import { PendingNativeIntegrationRegistry } from '../../src/repositories/supabaseAdapters';

export default function MobileProfileScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#FCF8F7' }} contentContainerStyle={{ padding: 20, gap: 14 }}>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#EAE0E5', gap: 8 }}>
        <Text style={{ fontSize: 20, fontWeight: '700', color: '#231820' }}>Care, Privacy &amp; Native Bridge Registry</Text>
        <Text style={{ fontSize: 12, color: '#6E5D68' }}>
          Granular consent defaults OFF for GPS, Cycle Care, and Emergency Medical Card.
        </Text>
        {Object.entries(PendingNativeIntegrationRegistry).map(([key, status]) => (
          <Text key={key} style={{ fontSize: 12, color: '#231820' }}>
            • {key}: {status}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
