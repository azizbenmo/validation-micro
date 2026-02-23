import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Users {
  private readonly baseUrl = 'http://localhost:8083/mic1/utilisateurs';

  constructor(private http: HttpClient) {}

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/listeUtilisateurs`);
  }

  getUsersPaged(q: string | null, page = 0, size = 10): Observable<{
    content: any[];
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
      content: any[];
      page: number;
      size: number;
      totalElements: number;
      totalPages: number;
      sort?: string;
      hasNext?: boolean;
      hasPrevious?: boolean;
    }>(`${this.baseUrl}`, { params });
  }

  addUser(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/ajouterUtilisateur`, payload);
  }

  updateUser(payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/modifierUtilisateur`, payload);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/supprimerUtilisateur/${id}`);
  }
}
