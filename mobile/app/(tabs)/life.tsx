import { ScrollView, Text, View } from 'react-native';

export default function MobileLifeScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#FCF8F7' }} contentContainerStyle={{ padding: 20, gap: 14 }}>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#EAE0E5' }}>
        <Text style={{ fontSize: 20, fontWeight: '700', color: '#231820' }}>Journals, Capsules &amp; Encyclopedia</Text>
        <Text style={{ fontSize: 13, color: '#6E5D68', marginTop: 6 }}>
          Includes 19 journal formats, Daily 1-Photo Ritual, Time Capsules, Open-When Letters, Partner Encyclopedia &amp; Biometric Vault.
        </Text>
      </View>
    </ScrollView>
  );
}
