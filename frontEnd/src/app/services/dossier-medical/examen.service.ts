import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Examen } from '../../models/dossier-medical/examen';

@Injectable({
  providedIn: 'root',
})
export class ExamenService {
  private api = environment.apiUrl + '/examens';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Examen[]> {
    return this.http.get<Examen[]>(this.api + '/all');
  }

  getById(id: number): Observable<Examen> {
    return this.http.get<Examen>(this.api + '/' + id);
  }

  getByPatientId(patientId: number): Observable<Examen[]> {
    return this.http.get<Examen[]>(this.api + '?patientId=' + patientId);
  }

  ajouter(examen: Examen): Observable<Examen> {
    return this.http.post<Examen>(this.api + '/ajouter', examen);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(this.api + '/supprimer/' + id);
  }
}
