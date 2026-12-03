// Carte manuelle : enrichissement par le modèle local de LM Studio (API compatible OpenAI).
// Sur le téléphone, l'URL doit être l'adresse IP du Mac sur le Wi-Fi (ex. http://192.168.1.10:1234),
// et le serveur LM Studio doit être démarré avec « Serve on Local Network ».
import { CHAMPS_TEMPLATE, Diagnostic } from './data';

export type ChampPropose = { valeur: string; source: string; confiance: 'haute' | 'moyenne' | 'faible' };
export type ReponseIA = {
  variantes_recherche: string[];
  champs_proposes: Record<string, ChampPropose>;
  diagnostic: Diagnostic;
};

export const RAISONS: Record<string, string> = {
  nom_pays: 'Nom commercial propre à un pays',
  edition_limitee: 'Édition limitée, exclusive ou promotionnelle',
  prototype: 'Prototype ou set jamais commercialisé',
  erreur_reference: 'Erreur dans le nom ou la référence',
  peu_de_sources: 'Trop peu de sources en ligne',
};

function prompt(nom: string, numero: string, notes: string) {
  return `Tu aides un collectionneur de LEGO Star Wars. Voici une carte créée à la main pour un set introuvable dans la base Rebrickable.
Champs possibles : ${CHAMPS_TEMPLATE.join(', ')}
Carte : nom = "${nom}" ; numéro = "${numero}" ; notes = "${notes}"

Réponds UNIQUEMENT avec un JSON valide :
{"variantes_recherche": ["..."],
 "champs_proposes": {"<champ>": {"valeur": "...", "source": "site précis où vérifier", "confiance": "haute|moyenne|faible"}},
 "diagnostic": {"raison": "nom_pays|edition_limitee|prototype|erreur_reference|peu_de_sources", "explication": "pourquoi la collecte automatique ne l'a pas trouvé"}}
Tu n'as pas accès au web : n'invente rien, mets "confiance": "faible" en cas de doute.`;
}

export async function enrichir(url: string, nom: string, numero: string, notes: string): Promise<ReponseIA> {
  const ctrl = new AbortController();
  const minuterie = setTimeout(() => ctrl.abort(), 180_000);
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({
        model: 'local-model',
        temperature: 0.2,
        messages: [{ role: 'user', content: prompt(nom, numero, notes) }],
      }),
    });
    if (!r.ok) throw new Error(`LM Studio a répondu ${r.status}`);
    const texte: string = (await r.json()).choices?.[0]?.message?.content ?? '';
    const json = texte.slice(texte.indexOf('{'), texte.lastIndexOf('}') + 1);
    const rep = JSON.parse(json) as ReponseIA;
    return {
      variantes_recherche: rep.variantes_recherche ?? [],
      champs_proposes: rep.champs_proposes ?? {},
      diagnostic: rep.diagnostic ?? { raison: 'peu_de_sources', explication: '' },
    };
  } finally {
    clearTimeout(minuterie);
  }
}
