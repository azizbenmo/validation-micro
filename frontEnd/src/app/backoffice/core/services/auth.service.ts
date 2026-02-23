import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';

const API_BASE = 'http://localhost:8083/mic1';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userState = new BehaviorSubject<any>(null);
  user$ = this.userState.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    this.loadInitialState();
  }

  private loadInitialState() {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        const user = {
          username: localStorage.getItem('username'),
          fullName: localStorage.getItem('fullName'),
          role: localStorage.getItem('role')
        };
        this.userState.next(user);
      }
    }
  }

  login(credentials: { usernameOrEmail: string; password: string }) {
    return this.http.post<any>(`${API_BASE}/login`, credentials).pipe(
      tap((response) => {
        if (response && response.token) {
          this.userState.next({
            username: response.username,
            fullName: response.fullName,
            role: response.role
          });
        }
      })
    );
  }

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.clear();
      this.userState.next(null);
      this.router.navigate(['/login']);
    }
  }

  get isLoggedIn(): boolean {
    return !!this.userState.value;
  }

  forgotPassword(email: string) {
    return this.http.post<{ message?: string }>(`${API_BASE}/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string) {
    return this.http.post<{ message?: string }>(`${API_BASE}/reset-password`, { token, newPassword });
  }

  register(payload: any) {
    return this.http.post<any>(`${API_BASE}/register`, payload);
  }

  verifyEmail(token: string) {
    return this.http.get<{ message?: string }>(`${API_BASE}/verify-email`, {
      params: { token }
    });
  }
}
