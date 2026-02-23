import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { ImagerieMedicale } from '../../models/dossier-medical/imagerie-medicale';

@Injectable({
  providedIn: 'root',
})
export class ImagerieMedicaleService {
  private api = environment.apiUrl + '/imageries-medicales';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ImagerieMedicale[]> {
    return this.http.get<ImagerieMedicale[]>(this.api + '/all');
  }

  getById(id: number): Observable<ImagerieMedicale> {
    return this.http.get<ImagerieMedicale>(this.api + '/' + id);
  }

  getByPatientId(patientId: number): Observable<ImagerieMedicale[]> {
    return this.http.get<ImagerieMedicale[]>(
      this.api + '?patientId=' + patientId
    );
  }

  ajouter(imagerie: ImagerieMedicale): Observable<ImagerieMedicale> {
    return this.http.post<ImagerieMedicale>(
      this.api + '/ajouter',
      imagerie
    );
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(this.api + '/supprimer/' + id);
  }
}
