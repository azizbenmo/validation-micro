import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Patient {
  id?: number;
  fullName: string;
  birthDate: string;
  gender: string;
  bloodGroup: string;
  allergies: string;
  parentName?: string;
  name?: string; // for compatibility if needed
}

export interface PatientCreate {
  username: string;
  email: string;
  password: string;
  fullName: string;
  birthDate: string;
  gender: string;
  parentId: number;
  bloodGroup: string;
  allergies: string;
}

@Injectable({ providedIn: 'root' })
export class PatientService {
  private readonly baseUrl = 'http://localhost:8083/mic1/patients';

  constructor(private http: HttpClient) { }

  registerPatient(patient: PatientCreate): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, patient, { responseType: 'text' });
  }

  getPatientsByParentId(parentId: number): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.baseUrl}?parentId=${parentId}`);
  }

  updatePatient(id: number, patient: Patient): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, patient);
  }

  deletePatient(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  getPatient(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/${id}`);
  }
}
