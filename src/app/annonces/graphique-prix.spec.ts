import { ChangementPrix } from './annonce';
import { configGraphiquePrix, dateDuJour, descriptionGraphiquePrix, pointsGraphiquePrix } from './graphique-prix';

/** Historique de l'annonce de test PP-T01 : hausse puis baisse ; prix actuel 310 000 €. */
const historique: ChangementPrix[] = [
  { date: '2026-09-01', prix: 300000 },
  { date: '2026-10-01', prix: 320000 },
  { date: '2026-10-12', prix: 310000 },
];
const prixActuel = 310000;
const aujourdhui = '2026-12-03';

const normaliserEspaces = (texte: string) => texte.replace(/[  ]/g, ' ');

describe('pointsGraphiquePrix', () => {
  it('prolonge l\'historique jusqu\'à aujourd\'hui avec le prix courant', () => {
    expect(pointsGraphiquePrix(historique, prixActuel, aujourdhui)).toEqual([
      ...historique,
      { date: '2026-12-03', prix: 310000 },
    ]);
  });

  it('n\'ajoute pas de point si le dernier changement date d\'aujourd\'hui', () => {
    expect(pointsGraphiquePrix(historique, prixActuel, '2026-10-12')).toEqual(historique);
  });

  it('n\'ajoute rien à un historique vide', () => {
    expect(pointsGraphiquePrix([], prixActuel, aujourdhui)).toEqual([]);
  });
});

describe('dateDuJour', () => {
  it('formate la date locale en yyyy-MM-dd', () => {
    expect(dateDuJour(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('configGraphiquePrix', () => {
  const config = configGraphiquePrix(historique, prixActuel, aujourdhui);

  it('place les dates en abscisse au format court, jusqu\'à aujourd\'hui', () => {
    expect(config.data.labels).toEqual(['01/09/2026', '01/10/2026', '12/10/2026', '03/12/2026']);
  });

  it('place les prix en ordonnée, terminés par le prix courant', () => {
    expect(config.data.datasets[0].data).toEqual([300000, 320000, 310000, 310000]);
  });

  it('reste horizontal jusqu\'au changement suivant, puis monte ou chute (escalier « before » de Chart.js)', () => {
    expect(config.data.datasets[0].stepped).toBe('before');
  });

  it('formate les graduations de l\'axe des prix en euros', () => {
    const graduation = config.options!.scales!['y']!.ticks!.callback as (valeur: number) => string;
    expect(normaliserEspaces(graduation(310000))).toBe('310 000 €');
  });

  it('signale le point du jour dans le titre de l\'infobulle', () => {
    const titre = config.options!.plugins!.tooltip!.callbacks!.title as unknown as (elements: { dataIndex: number }[]) => string;
    expect(titre([{ dataIndex: 3 }])).toBe('03/12/2026 (aujourd\'hui)');
    expect(titre([{ dataIndex: 2 }])).toBe('12/10/2026');
  });
});

describe('descriptionGraphiquePrix', () => {
  it('décrit chaque étape pour les lecteurs d\'écran, jusqu\'au prix du jour', () => {
    expect(normaliserEspaces(descriptionGraphiquePrix(historique, prixActuel, aujourdhui))).toBe(
      'Évolution du prix : 300 000 € le 01/09/2026, puis 320 000 € le 01/10/2026, ' +
        'puis 310 000 € le 12/10/2026, puis 310 000 € aujourd\'hui (03/12/2026)',
    );
  });
});
