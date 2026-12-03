import type { ChartConfiguration } from 'chart.js';
import { ChangementPrix, dateCourte, formatEuros } from './annonce';

const COULEUR = '#113454';

/**
 * Configuration Chart.js de l'évolution du prix d'une annonce.
 * Courbe en escalier : le prix reste constant jusqu'au changement suivant.
 */
export function configGraphiquePrix(historique: ChangementPrix[]): ChartConfiguration<'line'> {
  return {
    type: 'line',
    data: {
      labels: historique.map((changement) => dateCourte(changement.date)),
      datasets: [
        {
          label: 'Prix affiché',
          data: historique.map((changement) => changement.prix),
          stepped: 'after',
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
            label: (contexte) => formatEuros.format(contexte.parsed.y ?? 0),
          },
        },
      },
    },
  };
}

/** Description textuelle du graphique, pour les lecteurs d'écran. */
export function descriptionGraphiquePrix(historique: ChangementPrix[]): string {
  const etapes = historique.map((c) => `${formatEuros.format(c.prix)} le ${dateCourte(c.date)}`);
  return `Évolution du prix : ${etapes.join(', puis ')}`;
}
