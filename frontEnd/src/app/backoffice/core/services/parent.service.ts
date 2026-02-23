import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Parent {
  id?: number;
  username: string;
  email: string;
  password?: string;
  fullName: string;
  phone: string;
  address: string;
}

@Injectable({
  providedIn: 'root'
})
export class ParentService {
  private readonly baseUrl = 'http://localhost:8083/mic1/parents';

  constructor(private http: HttpClient) {}

  registerParent(payload: Parent): Observable<Parent> {
    return this.http.post<Parent>(`${this.baseUrl}/register`, payload);
  }

  getParents(): Observable<Parent[]> {
    return this.http.get<Parent[]>(this.baseUrl);
  }

  // Fallback: récupérer la réponse brute en texte si le JSON est cassé côté backend
  getParentsRaw(): Observable<string> {
    return this.http.get(this.baseUrl, { responseType: 'text' });
  }

  searchParents(q: string | null, page = 0, size = 10): Observable<{
    content: Parent[];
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
      content: Parent[];
      page: number;
      size: number;
      totalElements: number;
      totalPages: number;
      sort?: string;
      hasNext?: boolean;
      hasPrevious?: boolean;
    }>(`${this.baseUrl}/search`, { params });
  }

  getParentById(id: number): Observable<Parent> {
    return this.http.get<Parent>(`${this.baseUrl}/${id}`);
  }

  updateParent(id: number, payload: Parent): Observable<Parent> {
    return this.http.put<Parent>(`${this.baseUrl}/${id}`, payload);
  }

  deleteParent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

