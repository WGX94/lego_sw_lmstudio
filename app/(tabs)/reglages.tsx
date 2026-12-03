import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { CATEGORIES, DATE_BASE, OBJETS } from '../../lib/data';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { Bouton, Champ, s, Section } from '../../lib/ui';

export default function Reglages() {
  const { categories, setCategories, urlIA, setUrlIA } = useStore();
  const [url, setUrl] = useState(urlIA);

  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16 }}>
      <Section titre="Mes catégories">
        {CATEGORIES.map((c) => {
          const actif = categories.includes(c.cle);
          return (
            <Pressable
              key={c.cle}
              onPress={() => setCategories(actif ? categories.filter((x) => x !== c.cle) : [...categories, c.cle])}
              style={[s.ligne, { minHeight: 44 }]}>
              <Text style={s.texte}>
                {c.icone} {c.libelle}
              </Text>
              <Text style={{ color: actif ? C.jaune : C.gris, fontWeight: '700' }}>{actif ? 'Suivie' : 'Non suivie'}</Text>
            </Pressable>
          );
        })}
      </Section>
      <Section titre="IA locale (LM Studio)">
        <Champ label="Adresse du serveur LM Studio" value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} placeholder="http://192.168.1.10:1234" />
        <Text style={s.doux}>
          Sur le Mac : LM Studio › Developer › Start Server, avec « Serve on Local Network ». Mettez ici l'adresse IP du Mac (Réglages Système › Wi-Fi › Détails).
        </Text>
        <Bouton titre="Enregistrer l'adresse" onPress={() => setUrlIA(url.trim())} />
      </Section>
      <Section titre="Base">
        <View style={s.ligne}>
          <Text style={s.doux}>Sets LEGO Star Wars</Text>
          <Text style={s.texte}>{OBJETS.length}</Text>
        </View>
        <View style={s.ligne}>
          <Text style={s.doux}>Générée le</Text>
          <Text style={s.texte}>{DATE_BASE}</Text>
        </View>
        <Text style={s.doux}>Source : Rebrickable (API officielle), via build_collection.py.</Text>
      </Section>
    </ScrollView>
  );
}
