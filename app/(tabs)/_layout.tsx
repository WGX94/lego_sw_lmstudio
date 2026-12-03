import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, ColorValue, Text, View } from 'react-native';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

const icone = (e: string) => ({ color }: { color: ColorValue }) => <Text style={{ fontSize: 20, color }}>{e}</Text>;

export default function Onglets() {
  const { pret, onboarde } = useStore();
  if (!pret)
    return (
      <View style={{ flex: 1, backgroundColor: C.fond, justifyContent: 'center' }}>
        <ActivityIndicator color={C.jaune} />
      </View>
    );
  if (!onboarde) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.fond },
        headerTitleStyle: { color: C.texte },
        tabBarStyle: { backgroundColor: C.carte, borderTopColor: C.bordure },
        tabBarActiveTintColor: C.jaune,
        tabBarInactiveTintColor: C.doux,
        sceneStyle: { backgroundColor: C.fond },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Ma collection', tabBarIcon: icone('🧱') }} />
      <Tabs.Screen name="ajouter" options={{ title: 'Ajouter', tabBarIcon: icone('➕') }} />
      <Tabs.Screen name="communaute" options={{ title: 'Communauté', tabBarIcon: icone('🌍') }} />
      <Tabs.Screen name="reglages" options={{ title: 'Réglages', tabBarIcon: icone('⚙️') }} />
    </Tabs>
  );
}
