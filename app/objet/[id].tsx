import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { aVerifier, lienNotice, Objet, trouverObjet } from '../../lib/data';
import { RAISONS } from '../../lib/ia';
import { ChampsLibres, useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { BadgeVerifier, Bouton, Champ, ChoixStatut, s, Section } from '../../lib/ui';

const SITES: Record<string, string> = { ebay: 'eBay', leboncoin: 'Leboncoin', vinted: 'Vinted', bricklink: 'BrickLink' };

export default function Fiche() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { manuels, etat, setStatut, setLibres } = useStore();
  const o: Objet | undefined = trouverObjet(id) ?? manuels.find((m) => m.id === id);
  const e = etat(id);
  const [libres, setL] = useState<ChampsLibres>(e.libres);
  const [enregistre, setEnregistre] = useState(false);
  useEffect(() => setEnregistre(false), [libres]);

  if (!o) return <Text style={[s.texte, { padding: 20 }]}>Set introuvable.</Text>;
  const src = (champ: string) => o.sources?.[champ];

  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16 }}>
      <Stack.Screen options={{ title: o.numero_set }} />

      <View style={{ backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', marginBottom: 8 }}>
        <Image
          source={o.image_url ? { uri: o.image_url } : undefined}
          style={{ width: '100%', aspectRatio: 4 / 3 }}
          contentFit="contain"
          accessibilityLabel={`Photo du set ${o.numero_set} ${o.nom}`}
        />
      </View>
      <Text style={[s.doux, { marginBottom: 12 }]}>
        {o.image_url
          ? `Photo : ${src('image_url')?.source ?? 'source inconnue'} · licence à vérifier`
          : 'Pas de photo disponible'}
      </Text>

      <Text style={{ color: C.texte, fontSize: 26, fontWeight: '900' }}>{o.nom}</Text>
      <Text style={[s.doux, { marginBottom: 16 }]}>
        {o.numero_set}
        {o.annee ? ` · ${o.annee}` : ''}
        {o.nb_pieces ? ` · ${o.nb_pieces} pièces` : ''}
      </Text>

      <Section titre="Statut">
        <ChoixStatut valeur={e.statut} onChange={(st) => setStatut(o.id, st)} />
      </Section>

      <Section titre="Identité et specs">
        <Spec o={o} champ="numero_set" label="Numéro" />
        <Spec o={o} champ="annee" label="Année" />
        <Spec o={o} champ="nb_pieces" label="Pièces" />
        <Spec o={o} champ="nb_minifigs" label="Minifigs" />
        <Spec o={o} champ="gamme" label="Gamme" />
        <Spec o={o} champ="ere" label="Ère" />
        <Text style={[s.doux, { marginTop: 8 }]}>Touchez un champ sourcé pour ouvrir sa source.</Text>
      </Section>

      <Section titre="Documentation">
        <Lien titre="Notice de montage officielle (lego.com)" url={lienNotice(o.numero_set)} />
        {src('nom')?.url ? <Lien titre="Fiche Rebrickable" url={src('nom')!.url!} /> : null}
      </Section>

      <Section titre="Histoire">
        {o.resume ? (
          <Text style={s.texte}>{o.resume}</Text>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={s.doux}>Aucun résumé sourcé pour ce set.</Text>
            <BadgeVerifier />
          </View>
        )}
        {o.notes ? <Text style={[s.texte, { marginTop: 8 }]}>Notes : {o.notes}</Text> : null}
        {o.diagnostic ? (
          <View style={{ marginTop: 10, backgroundColor: C.carte2, borderRadius: 12, padding: 12 }}>
            <Text style={{ color: C.jaune, fontWeight: '700' }}>
              Diagnostic IA : {RAISONS[o.diagnostic.raison] ?? o.diagnostic.raison}
            </Text>
            <Text style={s.texte}>{o.diagnostic.explication}</Text>
          </View>
        ) : null}
      </Section>

      <Section titre="Cote">
        <View style={s.ligne}>
          <Text style={s.texte}>Prix de lancement</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[s.texte, { fontWeight: '700' }]}>
              {o.prix_lancement_eur != null ? `${o.prix_lancement_eur.toFixed(2)} €` : '—'}
            </Text>
            {aVerifier(o, 'prix_lancement_eur') ? <BadgeVerifier /> : null}
          </View>
        </View>
        {src('prix_lancement_eur') ? (
          <Text style={s.doux}>
            Relevé le {src('prix_lancement_eur')!.date} · {src('prix_lancement_eur')!.source}
          </Text>
        ) : null}
        <View style={s.ligne}>
          <Text style={s.texte}>Occasion</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={s.doux}>non relevée</Text>
            <BadgeVerifier />
          </View>
        </View>
        <Text style={[s.doux, { marginTop: 4, marginBottom: 6 }]}>Rechercher les annonces :</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {Object.entries(o.liens_annonces ?? {}).map(([k, url]) => (
            <Pressable
              key={k}
              onPress={() => Linking.openURL(url)}
              style={{ borderColor: C.jaune, borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' }}>
              <Text style={{ color: C.jaune, fontWeight: '700' }}>{SITES[k] ?? k}</Text>
            </Pressable>
          ))}
        </View>
      </Section>

      <Section titre="Mes champs">
        <Champ label="Lieu de trouvaille" value={libres.lieu ?? ''} onChangeText={(t) => setL({ ...libres, lieu: t })} placeholder="Brocante de Lyon, Vinted…" />
        <Champ label="Vendeur" value={libres.vendeur ?? ''} onChangeText={(t) => setL({ ...libres, vendeur: t })} />
        <Champ label="Prix payé (€)" value={libres.prix_paye ?? ''} keyboardType="decimal-pad" onChangeText={(t) => setL({ ...libres, prix_paye: t })} />
        <Champ label="Date d'acquisition" value={libres.date ?? ''} onChangeText={(t) => setL({ ...libres, date: t })} placeholder="AAAA-MM-JJ" />
        <Champ label="Contexte" value={libres.contexte ?? ''} onChangeText={(t) => setL({ ...libres, contexte: t })} placeholder="Boîte scellée, cadeau…" />
        <Champ label="Commentaires" value={libres.commentaires ?? ''} multiline onChangeText={(t) => setL({ ...libres, commentaires: t })} />
        <Bouton
          titre={enregistre ? 'Enregistré ✓' : 'Enregistrer'}
          onPress={() => {
            setLibres(o.id, libres);
            setEnregistre(true);
          }}
        />
        <Text style={[s.doux, { marginTop: 8 }]}>Ces champs restent privés : ils ne sont jamais publiés.</Text>
      </Section>
      <Text style={[s.doux, { textAlign: 'center', marginVertical: 16 }]}>
        LEGO® est une marque du groupe LEGO, qui ne parraine ni n'approuve cette application.
      </Text>
    </ScrollView>
  );
}

function Spec({ o, champ, label }: { o: Objet; champ: keyof Objet & string; label: string }) {
  const v = o[champ];
  const source = o.sources?.[champ];
  const verif = aVerifier(o, champ);
  return (
    <Pressable
      disabled={!source?.url}
      onPress={() => source?.url && Linking.openURL(source.url)}
      style={s.ligne}
      accessibilityHint={source ? `Source : ${source.source}` : undefined}>
      <Text style={s.doux}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
        <Text style={[s.texte, { fontWeight: '600' }]}>{v == null || v === '' ? '—' : String(v)}</Text>
        {verif ? <BadgeVerifier /> : <Text style={[s.doux, { marginLeft: 6 }]}>ⓘ {source?.source}</Text>}
      </View>
    </Pressable>
  );
}

function Lien({ titre, url }: { titre: string; url: string }) {
  return (
    <Pressable onPress={() => Linking.openURL(url)} style={{ minHeight: 40, justifyContent: 'center' }}>
      <Text style={{ color: C.jaune, textDecorationLine: 'underline' }}>{titre}</Text>
    </Pressable>
  );
}
