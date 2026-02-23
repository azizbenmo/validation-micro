import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Alerte } from '../../models/dossier-medical/alerte';

@Injectable({
  providedIn: 'root',
})
export class AlerteService {
  private api = environment.apiUrl + '/alertes';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Alerte[]> {
    return this.http.get<Alerte[]>(this.api + '/all');
  }

  getById(id: number): Observable<Alerte> {
    return this.http.get<Alerte>(this.api + '/' + id);
  }

  getByPatientId(patientId: number): Observable<Alerte[]> {
    return this.http.get<Alerte[]>(this.api + '?patientId=' + patientId);
  }

  ajouter(alerte: Alerte): Observable<Alerte> {
    return this.http.post<Alerte>(this.api + '/ajouter', alerte);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(this.api + '/supprimer/' + id);
  }
}
