import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, of, switchMap } from 'rxjs';
import { detailBaisse, prixAuM2 } from './annonce';
import { AnnonceService } from './annonce.service';
import { GraphiquePrix } from './graphique-prix.component';

@Component({
  selector: 'app-annonce-detail',
  imports: [RouterLink, CurrencyPipe, DecimalPipe, GraphiquePrix],
  templateUrl: './annonce-detail.html',
  styleUrl: './annonces.css',
})
export class AnnonceDetail {
  private readonly service = inject(AnnonceService);
  private readonly route = inject(ActivatedRoute);

  protected readonly annonce = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('id') ?? ''),
      switchMap((id) => this.service.detail(id)),
    ),
  );
  /** Historique des prix, chargé seulement si le prix a déjà changé (sinon pas de graphique). */
  protected readonly historique = toSignal(
    toObservable(this.annonce).pipe(
      switchMap((a) => (a?.derniereVariationPrix ? this.service.historiquePrix(a.id) : of([]))),
    ),
    { initialValue: [] },
  );
  protected readonly prixAuM2 = prixAuM2;
  protected readonly detailBaisse = detailBaisse;
}
