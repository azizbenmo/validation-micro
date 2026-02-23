import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_BASE = 'http://localhost:8083/mic1';

export interface Profile {
  id: number;
  fullName?: string;
  username: string;
  email: string;
  role: string;
  phone?: string;
  address?: string;
  totalChildren?: number;
  speciality?: string;
  licenseNumber?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  constructor(private http: HttpClient) {}

  getProfile(): Observable<Profile> {
    return this.http.get<Profile>(`${API_BASE}/profile`);
  }
}
