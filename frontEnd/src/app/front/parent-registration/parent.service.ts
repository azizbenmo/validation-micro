import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ParentRegistrationDto {
  fullName: string;
  username: string;
  email: string;
  password: string;
  phone: string;
}

@Injectable({
  providedIn: 'root'
})
export class ParentService {
  private readonly baseUrl = 'http://localhost:8083/mic1/parents/register';

  constructor(private http: HttpClient) {}

  registerParent(parent: ParentRegistrationDto): Observable<any> {
    return this.http.post<any>(this.baseUrl, parent);
  }
}
