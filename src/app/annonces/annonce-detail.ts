import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { detailBaisse, prixAuM2 } from './annonce';
import { AnnonceService } from './annonce.service';

@Component({
  selector: 'app-annonce-detail',
  imports: [RouterLink, CurrencyPipe, DecimalPipe],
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
  protected readonly prixAuM2 = prixAuM2;
  protected readonly detailBaisse = detailBaisse;
}
