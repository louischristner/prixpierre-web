import { ChangementPrix } from './annonce';
import { configGraphiquePrix, descriptionGraphiquePrix } from './graphique-prix';

/** Historique de l'annonce de test PP-T01 : hausse puis baisse. */
const historique: ChangementPrix[] = [
  { date: '2026-09-01', prix: 300000 },
  { date: '2026-10-01', prix: 320000 },
  { date: '2026-10-12', prix: 310000 },
];

const normaliserEspaces = (texte: string) => texte.replace(/[  ]/g, ' ');

describe('configGraphiquePrix', () => {
  const config = configGraphiquePrix(historique);

  it('place les dates en abscisse au format court', () => {
    expect(config.data.labels).toEqual(['01/09/2026', '01/10/2026', '12/10/2026']);
  });

  it('place les prix en ordonnée, dans l\'ordre de l\'historique', () => {
    expect(config.data.datasets[0].data).toEqual([300000, 320000, 310000]);
  });

  it('trace une courbe en escalier (prix constant jusqu\'au changement suivant)', () => {
    expect(config.data.datasets[0].stepped).toBe('after');
  });

  it('formate les graduations de l\'axe des prix en euros', () => {
    const graduation = config.options!.scales!['y']!.ticks!.callback as (valeur: number) => string;
    expect(normaliserEspaces(graduation(310000))).toBe('310 000 €');
  });
});

describe('descriptionGraphiquePrix', () => {
  it('décrit chaque étape pour les lecteurs d\'écran', () => {
    expect(normaliserEspaces(descriptionGraphiquePrix(historique))).toBe(
      'Évolution du prix : 300 000 € le 01/09/2026, puis 320 000 € le 01/10/2026, puis 310 000 € le 12/10/2026',
    );
  });
});
