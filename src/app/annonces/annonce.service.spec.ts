import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Annonce, VariationPrix, detailBaisse, prixAuM2 } from './annonce';
import { AnnonceService } from './annonce.service';

const annonce: Annonce = {
  id: 'PP-001669',
  datePublication: '2026-03-12',
  ville: 'Lyon',
  codePostal: '69008',
  typeBien: 'appartement',
  surface: 59.6,
  nbPieces: 2,
  etage: 0,
  prix: 241000,
  description: 'Appartement 2 pièces de 59,6 m² à Lyon.',
  derniereVariationPrix: null,
};

/** Intl sépare milliers et symboles par des espaces insécables : on les ramène à des espaces simples. */
const normaliserEspaces = (texte: string | null) => texte?.replace(/[  ]/g, ' ') ?? null;

describe('AnnonceService', () => {
  let service: AnnonceService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AnnonceService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('liste les annonces', () => {
    service.lister().subscribe((annonces) => expect(annonces).toEqual([annonce]));
    http.expectOne('/api/annonces').flush([annonce]);
  });

  it('filtre par ville', () => {
    service.lister('Lyon').subscribe();
    http.expectOne('/api/annonces?ville=Lyon').flush([annonce]);
  });

  it('filtre les annonces en baisse', () => {
    service.lister(undefined, true).subscribe();
    http.expectOne('/api/annonces?prixEnBaisse=true').flush([]);
  });

  it('combine les filtres ville et prix en baisse', () => {
    service.lister('Lyon', true).subscribe();
    http.expectOne('/api/annonces?ville=Lyon&prixEnBaisse=true').flush([]);
  });

  it('n\'envoie pas prixEnBaisse quand le filtre est désactivé', () => {
    service.lister('Lyon', false).subscribe();
    http.expectOne('/api/annonces?ville=Lyon').flush([]);
  });

  it('récupère le détail d\'une annonce', () => {
    service.detail('PP-001669').subscribe((a) => expect(a.ville).toBe('Lyon'));
    http.expectOne('/api/annonces/PP-001669').flush(annonce);
  });

  it('récupère l\'historique des prix d\'une annonce', () => {
    service.historiquePrix('PP-T01').subscribe((historique) => expect(historique).toHaveLength(1));
    http.expectOne('/api/annonces/PP-T01/historique-prix').flush([{ date: '2026-09-01', prix: 300000 }]);
  });

  it('calcule le prix au m²', () => {
    expect(prixAuM2(annonce)).toBe(4044);
  });
});

describe('detailBaisse', () => {
  const baisse: VariationPrix = {
    ancienPrix: 320000,
    nouveauPrix: 310000,
    ecart: -10000,
    ecartPourcentage: -3.1,
    date: '2026-10-12',
    enBaisse: true,
  };

  it('décrit une baisse avec écart en € et en %', () => {
    expect(normaliserEspaces(detailBaisse(baisse))).toBe('320 000 € → 310 000 € (−10 000 €, −3,1 %) le 12/10/2026');
  });

  it('ne décrit pas une hausse', () => {
    const hausse: VariationPrix = { ...baisse, ancienPrix: 280000, nouveauPrix: 290000, ecart: 10000, ecartPourcentage: 3.6, enBaisse: false };
    expect(detailBaisse(hausse)).toBeNull();
  });

  it('ne décrit rien sans variation de prix', () => {
    expect(detailBaisse(null)).toBeNull();
  });
});
