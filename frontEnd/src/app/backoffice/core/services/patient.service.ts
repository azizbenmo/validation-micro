import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interface pour l'envoi (POST) - doit correspondre à PatientRegistrationDto côté backend
export interface PatientCreate {
  username: string;
  email: string;
  password: string;
  fullName: string;
  birthDate: string;
  gender: string;
  parentId: number;
  doctorId?: number | null;
}

// Interface pour la récupération (GET) - correspond à la DB avec snake_case
export interface Patient {
  id?: number;
  full_name?: string;
  birth_date?: string;
  gender?: string;
  doctor_id?: number;
  parent_id?: number;
  // Champs optionnels pour compatibilité
  username?: string;
  email?: string;
  fullName?: string;
  birthDate?: string;
  parentId?: number;
  doctorId?: number;
  // Infos supplémentaires pour l'affichage
  doctorName?: string;
  parentName?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private readonly baseUrl = 'http://localhost:8083/mic1/patients';

  constructor(private http: HttpClient) {}

  // Utiliser responseType 'text' pour éviter les erreurs de parsing
  registerPatient(payload: PatientCreate): Observable<string> {
    return this.http.post(`${this.baseUrl}/register`, payload, {
      responseType: 'text',
    });
  }

  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.baseUrl);
  }

  getPatientById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/${id}`);
  }

  getPatientsByParentId(parentId: number): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.baseUrl}?parentId=${parentId}`);
  }

  // Fallback: récupérer aussi la réponse brute en texte si le JSON est cassé
  getPatientsByParentIdRaw(parentId: number): Observable<string> {
    return this.http.get(`${this.baseUrl}?parentId=${parentId}`, {
      responseType: 'text',
    });
  }

  searchPatients(q: string | null, page = 0, size = 10): Observable<{
    content: Patient[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    sort?: string;
    hasNext?: boolean;
    hasPrevious?: boolean;
  }> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);
    if (q && q.trim() !== '') {
      params = params.set('q', q.trim());
    }
    return this.http.get<{
      content: Patient[];
      page: number;
      size: number;
      totalElements: number;
      totalPages: number;
      sort?: string;
      hasNext?: boolean;
      hasPrevious?: boolean;
    }>(`${this.baseUrl}/search`, { params });
  }

  updatePatient(id: number, payload: Patient): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/${id}`, payload);
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
