export const C = {
  fond: '#0B1020',
  carte: '#151C33',
  carte2: '#1E2747',
  texte: '#F2F4FA',
  doux: '#9AA4C2',
  jaune: '#FFE81F',
  vert: '#3DDC84',
  gris: '#6B7491',
  orange: '#FF9F43',
  rouge: '#FF5C5C',
  bordure: '#2A3459',
};

export type Statut = 'possede' | 'manquant' | 'wishlist';

export const STATUTS: { cle: Statut; libelle: string; couleur: string }[] = [
  { cle: 'possede', libelle: "Je l'ai", couleur: C.vert },
  { cle: 'manquant', libelle: 'Manquant', couleur: C.gris },
  { cle: 'wishlist', libelle: 'Wishlist', couleur: C.jaune },
];
