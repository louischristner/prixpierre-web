import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { CategoryScale, Chart, LineController, LineElement, LinearScale, PointElement, Tooltip } from 'chart.js';
import { ChangementPrix } from './annonce';
import { configGraphiquePrix, descriptionGraphiquePrix } from './graphique-prix';

// Seuls les modules utilisés sont enregistrés, pour limiter la taille du bundle.
Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip);

/** Graphique de l'évolution du prix affiché d'une annonce. */
@Component({
  selector: 'app-graphique-prix',
  template: `
    <div class="graphique-prix">
      <canvas #canvas role="img" [attr.aria-label]="description()">{{ description() }}</canvas>
    </div>
  `,
  styleUrl: './annonces.css',
})
export class GraphiquePrix {
  readonly historique = input.required<ChangementPrix[]>();

  protected readonly description = computed(() => descriptionGraphiquePrix(this.historique()));

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private graphique?: Chart<'line'>;

  constructor() {
    afterNextRender(() => {
      this.graphique = new Chart(this.canvas().nativeElement, configGraphiquePrix(this.historique()));
    });

    effect(() => {
      const config = configGraphiquePrix(this.historique());
      if (this.graphique) {
        this.graphique.data = config.data;
        this.graphique.update();
      }
    });

    inject(DestroyRef).onDestroy(() => this.graphique?.destroy());
  }
}
