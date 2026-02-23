import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Patient } from '../../models/dossier-medical/patient';

@Injectable({
  providedIn: 'root',
})
export class PatientDossierService {
  private api = environment.apiUrl + '/patients';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.api + '/all');
  }

  getById(id: number): Observable<Patient> {
    return this.http.get<Patient>(this.api + '/' + id);
  }

  ajouter(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(this.api + '/ajouter', patient);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(this.api + '/supprimer/' + id);
  }
}
