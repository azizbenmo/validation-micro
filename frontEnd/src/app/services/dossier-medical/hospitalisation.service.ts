import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Hospitalisation } from '../../models/dossier-medical/hospitalisation';

@Injectable({
  providedIn: 'root',
})
export class HospitalisationService {
  private api = environment.apiUrl + '/hospitalisations';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Hospitalisation[]> {
    return this.http.get<Hospitalisation[]>(this.api + '/all');
  }

  getById(id: number): Observable<Hospitalisation> {
    return this.http.get<Hospitalisation>(this.api + '/' + id);
  }

  getByPatientId(patientId: number): Observable<Hospitalisation[]> {
    return this.http.get<Hospitalisation[]>(
      this.api + '?patientId=' + patientId
    );
  }

  ajouter(hospitalisation: Hospitalisation): Observable<Hospitalisation> {
    return this.http.post<Hospitalisation>(this.api + '/ajouter', hospitalisation);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(this.api + '/supprimer/' + id);
  }
}
