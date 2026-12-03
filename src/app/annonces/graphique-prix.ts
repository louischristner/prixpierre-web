import type { ChartConfiguration } from 'chart.js';
import { ChangementPrix, dateCourte, formatEuros } from './annonce';

const COULEUR = '#113454';

/** Date du jour au format yyyy-MM-dd, en heure locale. */
export function dateDuJour(maintenant = new Date()): string {
  const deuxChiffres = (n: number) => String(n).padStart(2, '0');
  return `${maintenant.getFullYear()}-${deuxChiffres(maintenant.getMonth() + 1)}-${deuxChiffres(maintenant.getDate())}`;
}

/**
 * Points du graphique : l'historique, prolongé jusqu'à aujourd'hui avec le prix courant
 * (sauf si le dernier changement date d'aujourd'hui).
 */
export function pointsGraphiquePrix(historique: ChangementPrix[], prixActuel: number, aujourdhui: string): ChangementPrix[] {
  const dernier = historique.at(-1);
  if (!dernier || dernier.date >= aujourdhui) {
    return historique;
  }
  return [...historique, { date: aujourdhui, prix: prixActuel }];
}

/**
 * Configuration Chart.js de l'évolution du prix d'une annonce.
 * Courbe en escalier : le prix reste constant (palier horizontal) jusqu'au changement suivant,
 * où il monte ou chute verticalement.
 */
export function configGraphiquePrix(
  historique: ChangementPrix[],
  prixActuel: number,
  aujourdhui = dateDuJour(),
): ChartConfiguration<'line'> {
  const points = pointsGraphiquePrix(historique, prixActuel, aujourdhui);
  const titre = (point: ChangementPrix) =>
    point.date === aujourdhui ? `${dateCourte(point.date)} (aujourd'hui)` : dateCourte(point.date);

  return {
    type: 'line',
    data: {
      labels: points.map((point) => dateCourte(point.date)),
      datasets: [
        {
          label: 'Prix affiché',
          data: points.map((point) => point.prix),
          // Chart.js : 'before' trace d'abord le palier horizontal au prix précédent, puis la marche verticale.
          stepped: 'before',
          borderColor: COULEUR,
          backgroundColor: COULEUR,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      scales: {
        y: {
          beginAtZero: false,
          ticks: { callback: (valeur) => formatEuros.format(Number(valeur)) },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (elements) => (elements.length ? titre(points[elements[0].dataIndex]) : ''),
            label: (contexte) => formatEuros.format(contexte.parsed.y ?? 0),
          },
        },
      },
    },
  };
}

/** Description textuelle du graphique, pour les lecteurs d'écran. */
export function descriptionGraphiquePrix(
  historique: ChangementPrix[],
  prixActuel: number,
  aujourdhui = dateDuJour(),
): string {
  const etapes = pointsGraphiquePrix(historique, prixActuel, aujourdhui).map((point) =>
    point.date === aujourdhui
      ? `${formatEuros.format(point.prix)} aujourd'hui (${dateCourte(point.date)})`
      : `${formatEuros.format(point.prix)} le ${dateCourte(point.date)}`,
  );
  return `Évolution du prix : ${etapes.join(', puis ')}`;
}
