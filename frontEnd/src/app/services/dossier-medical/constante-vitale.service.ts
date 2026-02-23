import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { ConstanteVitale } from '../../models/dossier-medical/constante-vitale';

@Injectable({
  providedIn: 'root',
})
export class ConstanteVitaleService {
  private api = environment.apiUrl + '/constantes-vitales';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ConstanteVitale[]> {
    return this.http.get<ConstanteVitale[]>(this.api + '/all');
  }

  getById(id: number): Observable<ConstanteVitale> {
    return this.http.get<ConstanteVitale>(this.api + '/' + id);
  }

  getByPatientId(patientId: number): Observable<ConstanteVitale[]> {
    return this.http.get<ConstanteVitale[]>(this.api + '?patientId=' + patientId);
  }

  ajouter(constante: ConstanteVitale): Observable<ConstanteVitale> {
    return this.http.post<ConstanteVitale>(this.api + '/ajouter', constante);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(this.api + '/supprimer/' + id);
  }
}
