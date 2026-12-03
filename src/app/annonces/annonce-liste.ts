import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
import { prixAuM2 } from './annonce';
import { AnnonceService } from './annonce.service';

@Component({
  selector: 'app-annonce-liste',
  imports: [RouterLink, CurrencyPipe, DecimalPipe],
  templateUrl: './annonce-liste.html',
  styleUrl: './annonces.css',
})
export class AnnonceListe {
  private readonly service = inject(AnnonceService);

  protected readonly villes = ['Bordeaux', 'Lille', 'Lyon', 'Marseille', 'Nantes', 'Paris', 'Rennes', 'Toulouse'];
  protected readonly ville = signal('');
  protected readonly prixEnBaisse = signal(false);
  private readonly filtres = computed(() => ({ ville: this.ville(), prixEnBaisse: this.prixEnBaisse() }));
  protected readonly annonces = toSignal(
    toObservable(this.filtres).pipe(
      switchMap(({ ville, prixEnBaisse }) => this.service.lister(ville || undefined, prixEnBaisse)),
    ),
    { initialValue: [] },
  );
  protected readonly prixAuM2 = prixAuM2;
}
