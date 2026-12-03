import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Objet, OBJETS } from '../../lib/data';
import { useStore } from '../../lib/store';
import { C, STATUTS, Statut } from '../../lib/theme';
import { BadgeStatut, s } from '../../lib/ui';

type Filtre = Statut | 'tous';

export default function Collection() {
  const { etat, etats, manuels, categories } = useStore();
  const [q, setQ] = useState('');
  const [filtre, setFiltre] = useState<Filtre>('tous');

  const tous = useMemo(() => (categories.includes('lego_star_wars') ? [...manuels, ...OBJETS] : manuels), [manuels, categories]);

  const liste = useMemo(() => {
    const t = q.trim().toLowerCase();
    return tous.filter((o) => {
      if (filtre !== 'tous' && (etats[o.id]?.statut ?? 'manquant') !== filtre) return false;
      return !t || o.nom.toLowerCase().includes(t) || o.numero_set.includes(t);
    });
  }, [tous, q, filtre, etats]);

  const possedes = tous.filter((o) => etats[o.id]?.statut === 'possede');
  const valeur = possedes.reduce((v, o) => v + (o.prix_lancement_eur ?? 0), 0);

  return (
    <View style={s.ecran}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
          <Stat valeur={`${possedes.length}`} label={`possédés / ${tous.length}`} />
          <Stat valeur={`${etats ? Object.values(etats).filter((e) => e.statut === 'wishlist').length : 0}`} label="en wishlist" />
          <Stat valeur={valeur ? `${Math.round(valeur)} €` : '—'} label="prix de lancement" />
        </View>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Rechercher un nom ou un numéro (ex. 75192)"
          placeholderTextColor={C.gris}
          style={s.input}
          accessibilityLabel="Rechercher"
        />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {[{ cle: 'tous' as Filtre, libelle: 'Tous' }, ...STATUTS].map((f) => (
            <Pressable
              key={f.cle}
              onPress={() => setFiltre(f.cle)}
              style={{
                paddingHorizontal: 12,
                minHeight: 36,
                justifyContent: 'center',
                borderRadius: 999,
                backgroundColor: filtre === f.cle ? C.jaune : C.carte,
              }}>
              <Text style={{ color: filtre === f.cle ? C.fond : C.texte, fontWeight: '600' }}>{f.libelle}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList
        data={liste}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 16, paddingTop: 4 }}
        initialNumToRender={12}
        windowSize={7}
        ListEmptyComponent={<Text style={[s.doux, { textAlign: 'center', marginTop: 40 }]}>Aucun set ne correspond.</Text>}
        renderItem={({ item }) => <Ligne o={item} statut={etat(item.id).statut} />}
      />
    </View>
  );
}

function Stat({ valeur, label }: { valeur: string; label: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.carte, borderRadius: 14, padding: 12 }}>
      <Text style={{ color: C.jaune, fontSize: 20, fontWeight: '800' }}>{valeur}</Text>
      <Text style={s.doux}>{label}</Text>
    </View>
  );
}

function Ligne({ o, statut }: { o: Objet; statut: Statut }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/objet/[id]', params: { id: o.id } })}
      style={{ flexDirection: 'row', backgroundColor: C.carte, borderRadius: 16, padding: 10, marginBottom: 10, gap: 12 }}>
      <Image
        source={o.image_url ? { uri: o.image_url } : undefined}
        style={{ width: 84, height: 84, borderRadius: 12, backgroundColor: '#fff' }}
        contentFit="contain"
        transition={150}
        accessibilityLabel={`Photo du set ${o.numero_set}`}
      />
      <View style={{ flex: 1, justifyContent: 'center', gap: 4 }}>
        <Text style={[s.texte, { fontWeight: '700' }]} numberOfLines={2}>{o.nom}</Text>
        <Text style={s.doux}>
          {o.numero_set}
          {o.annee ? ` · ${o.annee}` : ''}
          {o.nb_pieces ? ` · ${o.nb_pieces} pièces` : ''}
          {o.manuel ? ' · carte manuelle' : ''}
        </Text>
        <BadgeStatut statut={statut} />
      </View>
    </Pressable>
  );
}
