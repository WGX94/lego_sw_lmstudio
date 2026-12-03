// Base produite par build_collection.py (source Rebrickable), embarquée dans l'app.
import base from '../assets/lego_star_wars.json';

export type Source = { source: string; url: string | null; date: string };

export type Objet = {
  id: string;
  categorie: string;
  numero_set: string;
  nom: string;
  annee?: number | null;
  nb_pieces?: number | null;
  nb_minifigs?: number | null;
  gamme?: string | null;
  ere?: string | null;
  prix_lancement_eur?: number | null;
  image_url?: string | null;
  resume?: string | null;
  liens_annonces: Record<string, string>;
  sources: Record<string, Source>;
  a_verifier: string[];
  manuel?: boolean;
  notes?: string;
  diagnostic?: Diagnostic | null;
};

export type Diagnostic = { raison: string; explication: string };

type Base = { genere_le: string; template: { libelle?: string; champs: Record<string, unknown> }; objets: Objet[] };

const b = base as unknown as Base;

export const DATE_BASE = b.genere_le;
export const CHAMPS_TEMPLATE = Object.keys(b.template.champs);
export const OBJETS: Objet[] = b.objets
  .filter((o) => o.numero_set && o.nom)
  .sort((a, z) => (z.annee ?? 0) - (a.annee ?? 0) || a.numero_set.localeCompare(z.numero_set));

const INDEX = new Map(OBJETS.map((o) => [o.id, o]));
export const trouverObjet = (id: string) => INDEX.get(id);

/** Un champ est « à vérifier » s'il n'a pas de source ou s'il est listé par le script. */
export function aVerifier(o: Objet, champ: string): boolean {
  return !o.sources?.[champ] || o.a_verifier?.includes(champ);
}

export function lienNotice(num: string) {
  return `https://www.lego.com/fr-fr/service/building-instructions/${encodeURIComponent(num)}`;
}

export function liensRecherche(texte: string): Record<string, string> {
  const q = encodeURIComponent(`lego ${texte}`);
  return {
    ebay: `https://www.ebay.fr/sch/i.html?_nkw=${q}`,
    leboncoin: `https://www.leboncoin.fr/recherche?text=${q}`,
    vinted: `https://www.vinted.fr/catalog?search_text=${q}`,
    bricklink: `https://www.bricklink.com/v2/search.page?q=${encodeURIComponent(texte)}`,
  };
}

export const CATEGORIES = [
  { cle: 'synthetiseurs', libelle: 'Synthétiseurs', icone: '🎹', dispo: false },
  { cle: 'calculatrices', libelle: 'Calculatrices', icone: '🧮', dispo: false },
  { cle: 'consoles', libelle: 'Consoles de jeux', icone: '🎮', dispo: false },
  { cle: 'ordinateurs', libelle: 'Ordinateurs', icone: '💻', dispo: false },
  { cle: 'lego_star_wars', libelle: 'LEGO Star Wars', icone: '🚀', dispo: true },
];
