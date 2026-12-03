import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { C, STATUTS, Statut } from './theme';

export function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <View style={s.section}>
      <Text style={s.titreSection}>{titre}</Text>
      {children}
    </View>
  );
}

export function BadgeVerifier() {
  return (
    <View style={s.badgeVerif}>
      <Text style={s.badgeVerifTxt}>à vérifier</Text>
    </View>
  );
}

export function BadgeStatut({ statut }: { statut: Statut }) {
  const st = STATUTS.find((x) => x.cle === statut)!;
  return (
    <View style={[s.badge, { backgroundColor: st.couleur + '33', borderColor: st.couleur }]}>
      <Text style={[s.badgeTxt, { color: st.couleur }]}>{st.libelle}</Text>
    </View>
  );
}

export function ChoixStatut({ valeur, onChange }: { valeur: Statut; onChange: (s: Statut) => void }) {
  return (
    <View style={s.segment}>
      {STATUTS.map((st) => {
        const actif = st.cle === valeur;
        return (
          <Pressable
            key={st.cle}
            accessibilityRole="button"
            accessibilityState={{ selected: actif }}
            onPress={() => onChange(st.cle)}
            style={[s.segBtn, actif && { backgroundColor: st.couleur }]}>
            <Text style={[s.segTxt, actif && { color: C.fond }]}>{st.libelle}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Bouton({ titre, onPress, secondaire, desactive }: { titre: string; onPress: () => void; secondaire?: boolean; desactive?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={desactive}
      onPress={onPress}
      style={[s.bouton, secondaire && s.boutonSec, desactive && { opacity: 0.5 }]}>
      <Text style={[s.boutonTxt, secondaire && { color: C.jaune }]}>{titre}</Text>
    </Pressable>
  );
}

export function Champ(props: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={s.label}>{props.label}</Text>
      <TextInput placeholderTextColor={C.gris} {...props} style={[s.input, props.multiline && { minHeight: 80 }]} />
    </View>
  );
}

export const s = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: C.fond },
  section: { backgroundColor: C.carte, borderRadius: 16, padding: 16, marginBottom: 12 },
  titreSection: { color: C.jaune, fontWeight: '700', fontSize: 13, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 },
  texte: { color: C.texte, fontSize: 15 },
  doux: { color: C.doux, fontSize: 13 },
  label: { color: C.doux, fontSize: 13, marginBottom: 4 },
  input: { backgroundColor: C.carte2, color: C.texte, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, borderWidth: 1, borderColor: C.bordure },
  badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  badgeTxt: { fontSize: 12, fontWeight: '700' },
  badgeVerif: { backgroundColor: C.orange + '33', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 6 },
  badgeVerifTxt: { color: C.orange, fontSize: 11, fontWeight: '700' },
  segment: { flexDirection: 'row', backgroundColor: C.carte2, borderRadius: 12, padding: 4 },
  segBtn: { flex: 1, minHeight: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segTxt: { color: C.texte, fontWeight: '600' },
  bouton: { backgroundColor: C.jaune, borderRadius: 12, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 8 },
  boutonSec: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.jaune },
  boutonTxt: { color: C.fond, fontWeight: '800', fontSize: 15 },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
});
