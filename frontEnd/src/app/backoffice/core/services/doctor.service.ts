import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DoctorRegistrationDto {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  specialty: string;
  yearsOfExperience: number;
}

export interface DoctorPending {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  specialty: string;
  yearsOfExperience: number;
  cvUrl?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
    private readonly baseUrl = 'http://localhost:8083/mic1/doctors';

  constructor(private http: HttpClient) {}

  /**
   * Envoi candidature médecin : multipart/form-data
   * - doctor : JSON string (DoctorRegistrationDto)
   * - cv : fichier PDF
   */
  registerWithCv(formData: FormData): Observable<DoctorPending> {
    return this.http.post<DoctorPending>(`${this.baseUrl}/register`, formData);
  }

  /** Liste de tous les médecins (GET /doctors) */
  getDoctors(): Observable<DoctorPending[]> {
    return this.http.get<DoctorPending[]>(this.baseUrl);
  }

  /** Recherche + pagination (GET /doctors/search) */
  searchDoctors(q: string | null, page = 0, size = 10): Observable<{
    content: DoctorPending[];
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
      content: DoctorPending[];
      page: number;
      size: number;
      totalElements: number;
      totalPages: number;
      sort?: string;
      hasNext?: boolean;
      hasPrevious?: boolean;
    }>(`${this.baseUrl}/search`, { params });
  }

  getPendingDoctors(): Observable<DoctorPending[]> {
    return this.http.get<DoctorPending[]>(`${this.baseUrl}/pending`);
  }

  getDoctorCvUrl(doctorId: number): string {
    return `${this.baseUrl}/${doctorId}/cv`;
  }

  acceptDoctor(doctorId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${doctorId}/accept`, {});
  }

  rejectDoctor(doctorId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${doctorId}/reject`, {});
  }
}
