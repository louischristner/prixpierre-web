import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Annonce, ChangementPrix } from './annonce';

@Injectable({ providedIn: 'root' })
export class AnnonceService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/annonces';

  /**
   * @param ville        filtre optionnel sur la ville
   * @param prixEnBaisse si true, seules les annonces dont la dernière variation de prix est une baisse
   */
  lister(ville?: string, prixEnBaisse = false): Observable<Annonce[]> {
    let params = new HttpParams();
    if (ville) {
      params = params.set('ville', ville);
    }
    if (prixEnBaisse) {
      params = params.set('prixEnBaisse', 'true');
    }
    return this.http.get<Annonce[]>(this.baseUrl, { params });
  }

  detail(id: string): Observable<Annonce> {
    return this.http.get<Annonce>(`${this.baseUrl}/${encodeURIComponent(id)}`);
  }

  /** Historique des prix affichés, du plus ancien au plus récent. */
  historiquePrix(id: string): Observable<ChangementPrix[]> {
    return this.http.get<ChangementPrix[]>(`${this.baseUrl}/${encodeURIComponent(id)}/historique-prix`);
  }
}
