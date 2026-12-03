import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { CHAMPS_TEMPLATE, liensRecherche, Objet } from '../../lib/data';
import { enrichir, RAISONS, ReponseIA } from '../../lib/ia';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { BadgeVerifier, Bouton, Champ, s, Section } from '../../lib/ui';

const aujourdhui = () => new Date().toISOString().slice(0, 10);
const NUMERIQUES = ['annee', 'nb_pieces', 'nb_minifigs', 'prix_lancement_eur'];

export default function Ajouter() {
  const { manuels, ajouterManuel, majManuel, urlIA } = useStore();
  const [nom, setNom] = useState('');
  const [numero, setNumero] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [carte, setCarte] = useState<Objet | null>(null);
  const [rep, setRep] = useState<ReponseIA | null>(null);
  const [acceptes, setAcceptes] = useState<string[]>([]);
  const [charge, setCharge] = useState(false);
  const [erreur, setErreur] = useState('');

  const choisirPhoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  };

  const creer = () => {
    const num = numero.trim() || `manuel-${Date.now()}`;
    const o: Objet = {
      id: `manuel:${Date.now()}`,
      categorie: 'lego_star_wars',
      numero_set: num,
      nom: nom.trim(),
      image_url: photo,
      notes: notes.trim(),
      manuel: true,
      liens_annonces: liensRecherche(numero.trim() || nom.trim()),
      sources: photo ? { image_url: { source: 'photo personnelle', url: null, date: aujourdhui() } } : {},
      a_verifier: [],
      diagnostic: null,
    };
    ajouterManuel(o);
    setCarte(o);
    setRep(null);
    setAcceptes([]);
  };

  const lancerIA = async () => {
    if (!carte) return;
    setCharge(true);
    setErreur('');
    try {
      setRep(await enrichir(urlIA, carte.nom, numero, notes));
    } catch (e) {
      setErreur(
        `Impossible de joindre LM Studio sur ${urlIA}. Vérifiez que le serveur local est démarré (Serve on Local Network) et l'adresse dans Réglages. (${(e as Error).message})`,
      );
    } finally {
      setCharge(false);
    }
  };

  const valider = () => {
    if (!carte || !rep) return;
    const maj: Objet = { ...carte, sources: { ...carte.sources }, a_verifier: [...carte.a_verifier], diagnostic: rep.diagnostic };
    for (const champ of acceptes) {
      const p = rep.champs_proposes[champ];
      if (!p || !CHAMPS_TEMPLATE.includes(champ)) continue;
      const v = NUMERIQUES.includes(champ) ? Number(String(p.valeur).replace(',', '.')) : p.valeur;
      (maj as Record<string, unknown>)[champ] = Number.isNaN(v) ? p.valeur : v;
      // L'IA n'est pas une source : le champ reste « à vérifier » avec la piste qu'elle propose.
      maj.sources[champ] = { source: `IA locale (piste : ${p.source})`, url: null, date: aujourdhui() };
      maj.a_verifier.push(champ);
    }
    majManuel(maj);
    router.push({ pathname: '/objet/[id]', params: { id: maj.id } });
    setCarte(null);
    setRep(null);
    setNom('');
    setNumero('');
    setNotes('');
    setPhoto(null);
  };

  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      {!carte ? (
        <Section titre="1 · Créer une carte">
          <Text style={[s.doux, { marginBottom: 12 }]}>
            Pour un set absent de la base : exclusivité de convention, polybag, édition régionale, prototype…
          </Text>
          <Champ label="Nom *" value={nom} onChangeText={setNom} placeholder="Millennium Falcon SDCC 2011" />
          <Champ label="Numéro (si connu)" value={numero} onChangeText={setNumero} />
          <Champ label="Notes" value={notes} onChangeText={setNotes} multiline placeholder="Boîte bleue, trouvé en convention…" />
          {photo ? <Image source={{ uri: photo }} style={{ width: '100%', height: 180, borderRadius: 12, marginBottom: 8 }} contentFit="cover" /> : null}
          <Bouton titre={photo ? 'Changer la photo' : 'Ajouter une photo'} secondaire onPress={choisirPhoto} />
          <Bouton titre="Créer la carte" desactive={!nom.trim()} onPress={creer} />
        </Section>
      ) : (
        <Section titre="2 · Enrichir avec l'IA locale">
          <Text style={s.texte}>Carte « {carte.nom} » créée.</Text>
          <Text style={[s.doux, { marginVertical: 8 }]}>
            Le modèle de LM Studio propose des champs et explique pourquoi la collecte automatique avait raté ce set. Rien n'est enregistré sans votre accord.
          </Text>
          {charge ? <ActivityIndicator color={C.jaune} style={{ marginVertical: 12 }} /> : <Bouton titre="Enrichir avec l'IA" onPress={lancerIA} />}
          {erreur ? <Text style={{ color: C.rouge, marginTop: 8 }}>{erreur}</Text> : null}
          <Bouton titre="Terminer sans IA" secondaire onPress={() => router.push({ pathname: '/objet/[id]', params: { id: carte.id } })} />
        </Section>
      )}

      {rep ? (
        <Section titre="3 · Propositions">
          <Text style={{ color: C.jaune, fontWeight: '700' }}>
            Diagnostic : {RAISONS[rep.diagnostic.raison] ?? rep.diagnostic.raison}
          </Text>
          <Text style={[s.texte, { marginBottom: 10 }]}>{rep.diagnostic.explication}</Text>
          {rep.variantes_recherche.length ? (
            <Text style={[s.doux, { marginBottom: 10 }]}>Variantes à chercher : {rep.variantes_recherche.join(' · ')}</Text>
          ) : null}
          {Object.entries(rep.champs_proposes).map(([champ, p]) => {
            const ok = acceptes.includes(champ);
            return (
              <Pressable
                key={champ}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: ok }}
                onPress={() => setAcceptes((x) => (ok ? x.filter((c) => c !== champ) : [...x, champ]))}
                style={{ backgroundColor: ok ? C.carte2 : 'transparent', borderColor: ok ? C.jaune : C.bordure, borderWidth: 1, borderRadius: 12, padding: 10, marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={[s.texte, { fontWeight: '700' }]}>
                    {ok ? '☑' : '☐'} {champ} : {String(p.valeur)}
                  </Text>
                  <BadgeVerifier />
                </View>
                <Text style={s.doux}>
                  Confiance {p.confiance} · à vérifier sur : {p.source}
                </Text>
              </Pressable>
            );
          })}
          <Bouton titre={`Enregistrer (${acceptes.length} champ${acceptes.length > 1 ? 's' : ''})`} onPress={valider} />
        </Section>
      ) : null}

      {manuels.length ? (
        <Section titre="Mes cartes manuelles">
          {manuels.map((m) => (
            <Pressable key={m.id} onPress={() => router.push({ pathname: '/objet/[id]', params: { id: m.id } })} style={{ minHeight: 40, justifyContent: 'center' }}>
              <Text style={s.texte}>
                {m.nom} <Text style={s.doux}>· {m.diagnostic ? 'enrichie' : 'non enrichie'}</Text>
              </Text>
            </Pressable>
          ))}
        </Section>
      ) : null}
    </ScrollView>
  );
}
