import { ScrollView, Text, View } from 'react-native';

export default function MobilePlayScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#FCF8F7' }} contentContainerStyle={{ padding: 20, gap: 14 }}>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#EAE0E5' }}>
        <Text style={{ fontSize: 20, fontWeight: '700', color: '#231820' }}>50 Chapters · 17 Games · Virtual Home</Text>
        <Text style={{ fontSize: 13, color: '#6E5D68', marginTop: 6 }}>
          Full 1,540-question adventure, Chess, Checkers, Hangman, Battleship, Swipe-to-Match, Virtual Garden &amp; Shared Pet.
        </Text>
      </View>
    </ScrollView>
  );
}
