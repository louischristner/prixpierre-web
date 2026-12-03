/** Dernier changement de prix d'une annonce, calculé par prixpierre-api. */
export interface VariationPrix {
  ancienPrix: number;
  nouveauPrix: number;
  /** nouveauPrix - ancienPrix, en euros. */
  ecart: number;
  /** Écart en %, arrondi à une décimale. */
  ecartPourcentage: number;
  /** Date du changement, au format yyyy-MM-dd. */
  date: string;
  enBaisse: boolean;
}

/** Changement de prix affiché d'une annonce (une entrée de son historique). */
export interface ChangementPrix {
  /** Date du changement, au format yyyy-MM-dd. */
  date: string;
  /** Prix affiché après le changement, en euros. */
  prix: number;
}

/** Annonce telle que renvoyée par prixpierre-api. */
export interface Annonce {
  id: string;
  datePublication: string;
  ville: string;
  codePostal: string;
  typeBien: 'appartement' | 'maison';
  surface: number;
  nbPieces: number;
  etage: number | null;
  prix: number;
  description: string;
  /** Dernier changement de prix, null si le prix n'a jamais changé. */
  derniereVariationPrix: VariationPrix | null;
}

/** Prix au m², arrondi à l'euro. */
export function prixAuM2(annonce: Annonce): number {
  return Math.round(annonce.prix / annonce.surface);
}

const SIGNE_MOINS = '−';

/** Montant en euros, sans décimales (« 310 000 € »). */
export const formatEuros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const formatPourcentage = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Préfixe un nombre formaté de son signe explicite (« − » ou « + »). */
function avecSigne(valeur: number, format: (absolue: number) => string): string {
  const signe = valeur < 0 ? SIGNE_MOINS : valeur > 0 ? '+' : '';
  return signe + format(Math.abs(valeur));
}

/** yyyy-MM-dd → dd/MM/yyyy, sans passer par Date (pas de décalage de fuseau). */
export function dateCourte(date: string): string {
  const [annee, mois, jour] = date.split('-');
  return `${jour}/${mois}/${annee}`;
}

/**
 * Détail de la dernière baisse de prix, par exemple
 * « 320 000 € → 310 000 € (−10 000 €, −3,1 %) le 12/10/2026 ».
 * Renvoie null si le prix n'a jamais changé ou si la dernière variation n'est pas une baisse.
 */
export function detailBaisse(variation: VariationPrix | null): string | null {
  if (!variation?.enBaisse) {
    return null;
  }
  const ecart = avecSigne(variation.ecart, (v) => formatEuros.format(v));
  const pourcentage = avecSigne(variation.ecartPourcentage, (v) => `${formatPourcentage.format(v)} %`);
  return (
    `${formatEuros.format(variation.ancienPrix)} → ${formatEuros.format(variation.nouveauPrix)} ` +
    `(${ecart}, ${pourcentage}) le ${dateCourte(variation.date)}`
  );
}
