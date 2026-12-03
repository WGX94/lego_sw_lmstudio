import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { trouverObjet } from '../../lib/data';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { Bouton, Champ, s, Section } from '../../lib/ui';

type Publication = {
  format: 'collectrack-collection';
  version: 1;
  categorie: string;
  titre: string;
  description: string;
  publie_le: string;
  objets: { numero_set: string; nom: string; statut: 'possede' | 'wishlist' }[];
};

export default function Communaute() {
  const { etats, ajouterWishlist } = useStore();
  const [titre, setTitre] = useState('Ma collection LEGO Star Wars');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');

  const publier = async () => {
    // Seuls le numéro, le nom et le statut partent : jamais les champs privés ni les cartes manuelles.
    const objets = Object.entries(etats)
      .filter(([id, e]) => e.statut !== 'manquant' && trouverObjet(id))
      .map(([id, e]) => ({ numero_set: trouverObjet(id)!.numero_set, nom: trouverObjet(id)!.nom, statut: e.statut as 'possede' | 'wishlist' }));
    if (!objets.length) {
      setMessage('Marquez d’abord des sets « Je l’ai » ou « Wishlist ».');
      return;
    }
    const pub: Publication = {
      format: 'collectrack-collection',
      version: 1,
      categorie: 'lego_star_wars',
      titre,
      description,
      publie_le: new Date().toISOString().slice(0, 10),
      objets,
    };
    const f = new File(Paths.cache, `collectrack-${pub.publie_le}.json`);
    if (f.exists) f.delete();
    f.create();
    f.write(JSON.stringify(pub, null, 2));
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: titre });
    setMessage(`${objets.length} sets publiés dans le fichier ${f.name}.`);
  };

  const importer = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
    if (r.canceled) return;
    try {
      const pub = JSON.parse(await new File(r.assets[0].uri).text()) as Publication;
      if (pub.format !== 'collectrack-collection') throw new Error('format inconnu');
      const ids = pub.objets.filter((o) => o.statut === 'possede').map((o) => `lego_star_wars:${o.numero_set}`).filter((id) => trouverObjet(id));
      const n = ajouterWishlist(ids);
      setMessage(`« ${pub.titre} » : ${n} sets ajoutés à votre wishlist (sur ${ids.length} possédés par l’autre collectionneur).`);
    } catch (e) {
      setMessage(`Fichier illisible : ${(e as Error).message}`);
    }
  };

  return (
    <ScrollView style={s.ecran} contentContainerStyle={{ padding: 16 }}>
      <Section titre="Publier ma collection">
        <Text style={[s.doux, { marginBottom: 10 }]}>
          Partage la liste de vos sets possédés et de votre wishlist. Vos champs privés (vendeur, prix payé, commentaires) ne sont jamais inclus.
        </Text>
        <Champ label="Titre" value={titre} onChangeText={setTitre} />
        <Champ label="Description" value={description} onChangeText={setDescription} multiline />
        <Bouton titre="Publier et partager" onPress={publier} />
      </Section>
      <Section titre="Partir de la collection d'un autre">
        <Text style={[s.doux, { marginBottom: 10 }]}>
          Importez le fichier publié par un autre collectionneur : ses sets possédés que vous n'avez pas encore rejoignent votre wishlist.
        </Text>
        <Bouton titre="Importer une collection" secondaire onPress={importer} />
      </Section>
      {message ? <Text style={{ color: C.jaune, marginTop: 4 }}>{message}</Text> : null}
    </ScrollView>
  );
}
