// État de l'utilisateur, enregistré sur l'appareil (AsyncStorage).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Objet } from './data';
import { Statut } from './theme';

export type ChampsLibres = {
  lieu?: string;
  vendeur?: string;
  prix_paye?: string;
  date?: string;
  contexte?: string;
  commentaires?: string;
};

export type EtatObjet = { statut: Statut; libres: ChampsLibres };

type Donnees = {
  onboarde: boolean;
  categories: string[];
  etats: Record<string, EtatObjet>;
  manuels: Objet[];
  urlIA: string;
};

const CLE = 'collectrack:v1';
const DEFAUT: Donnees = {
  onboarde: false,
  categories: ['lego_star_wars'],
  etats: {},
  manuels: [],
  urlIA: 'http://192.168.1.10:1234',
};

type Ctx = Donnees & {
  pret: boolean;
  etat: (id: string) => EtatObjet;
  setStatut: (id: string, s: Statut) => void;
  setLibres: (id: string, l: ChampsLibres) => void;
  terminerOnboarding: (cats: string[]) => void;
  setCategories: (cats: string[]) => void;
  ajouterManuel: (o: Objet) => void;
  majManuel: (o: Objet) => void;
  setUrlIA: (u: string) => void;
  ajouterWishlist: (ids: string[]) => number;
};

const Contexte = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [d, setD] = useState<Donnees>(DEFAUT);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLE)
      .then((t) => t && setD({ ...DEFAUT, ...JSON.parse(t) }))
      .catch(() => {})
      .finally(() => setPret(true));
  }, []);

  const maj = useCallback((f: (x: Donnees) => Donnees) => {
    setD((x) => {
      const n = f(x);
      AsyncStorage.setItem(CLE, JSON.stringify(n)).catch(() => {});
      return n;
    });
  }, []);

  const valeur = useMemo<Ctx>(
    () => ({
      ...d,
      pret,
      etat: (id) => d.etats[id] ?? { statut: 'manquant', libres: {} },
      setStatut: (id, statut) =>
        maj((x) => ({ ...x, etats: { ...x.etats, [id]: { ...(x.etats[id] ?? { libres: {} }), statut } } })),
      setLibres: (id, libres) =>
        maj((x) => ({ ...x, etats: { ...x.etats, [id]: { ...(x.etats[id] ?? { statut: 'manquant' as Statut }), libres } } })),
      terminerOnboarding: (categories) => maj((x) => ({ ...x, onboarde: true, categories })),
      setCategories: (categories) => maj((x) => ({ ...x, categories })),
      ajouterManuel: (o) => maj((x) => ({ ...x, manuels: [o, ...x.manuels] })),
      majManuel: (o) => maj((x) => ({ ...x, manuels: x.manuels.map((m) => (m.id === o.id ? o : m)) })),
      setUrlIA: (urlIA) => maj((x) => ({ ...x, urlIA })),
      ajouterWishlist: (ids) => {
        const nouveaux = ids.filter((id) => (d.etats[id]?.statut ?? 'manquant') === 'manquant');
        maj((x) => {
          const etats = { ...x.etats };
          for (const id of nouveaux) etats[id] = { ...(etats[id] ?? { libres: {} }), statut: 'wishlist' };
          return { ...x, etats };
        });
        return nouveaux.length;
      },
    }),
    [d, pret, maj],
  );

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useStore() {
  const c = useContext(Contexte);
  if (!c) throw new Error('useStore hors du StoreProvider');
  return c;
}
