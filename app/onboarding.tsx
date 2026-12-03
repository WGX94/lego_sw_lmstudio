import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, OBJETS } from '../lib/data';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Bouton, s } from '../lib/ui';

export default function Onboarding() {
  const { categories, terminerOnboarding } = useStore();
  const [choix, setChoix] = useState<string[]>(categories);
  const basculer = (cle: string) =>
    setChoix((x) => (x.includes(cle) ? x.filter((c) => c !== cle) : [...x, cle]));

  return (
    <SafeAreaView style={s.ecran}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: C.jaune, fontSize: 34, fontWeight: '900' }}>CollecTrack</Text>
        <Text style={[s.texte, { marginTop: 8, marginBottom: 24 }]}>
          Que collectionnez-vous ? Choisissez une ou plusieurs catégories, vous pourrez changer plus tard dans les réglages.
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {CATEGORIES.map((c) => {
            const actif = choix.includes(c.cle);
            return (
              <Pressable
                key={c.cle}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: actif }}
                onPress={() => basculer(c.cle)}
                style={{
                  width: '47%',
                  backgroundColor: actif ? C.carte2 : C.carte,
                  borderColor: actif ? C.jaune : C.bordure,
                  borderWidth: 2,
                  borderRadius: 16,
                  padding: 16,
                  minHeight: 120,
                }}>
                <Text style={{ fontSize: 32 }}>{c.icone}</Text>
                <Text style={[s.texte, { fontWeight: '700', marginTop: 8 }]}>{c.libelle}</Text>
                <Text style={s.doux}>{c.dispo ? `${OBJETS.length} sets` : 'base à générer'}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[s.doux, { marginTop: 16 }]}>
          Chaque catégorie correspond à un template de champs. Seule la base LEGO Star Wars a été générée par le script Python pour l'instant.
        </Text>
        <Bouton
          titre="Commencer"
          desactive={choix.length === 0}
          onPress={() => {
            terminerOnboarding(choix);
            router.replace('/');
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
