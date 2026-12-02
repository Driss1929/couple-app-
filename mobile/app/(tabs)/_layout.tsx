import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#FCF8F7' },
        headerTintColor: '#7A1C3D',
        tabBarActiveTintColor: '#7A1C3D',
        tabBarInactiveTintColor: '#6E5D68',
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat' }} />
      <Tabs.Screen name="play" options={{ title: 'Play' }} />
      <Tabs.Screen name="life" options={{ title: 'Our Life' }} />
      <Tabs.Screen name="profile" options={{ title: 'Care & Privacy' }} />
    </Tabs>
  );
}
