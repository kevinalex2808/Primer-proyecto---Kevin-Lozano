import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

// 👇 1. IMPORTAMOS LAS INTERFACES DESDE EL ARCHIVO QUE CREAMOS EN EL PASO 1
import { AuthCredentials, RegisterPayload, AuthResponse, AuthenticatedUser } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private API = 'http://localhost:8000/api';

  // Usamos AuthCredentials y AuthResponse
  login(payload: AuthCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/login`, payload).pipe(
      tap((res) => localStorage.setItem('token', res.token))
    );
  }

  // Usamos RegisterPayload
  register(payload: RegisterPayload): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.API}/auth/register`, payload);
  }

  // 👇 2. ¡NUEVA FUNCIÓN! Le pide a Symfony los datos del usuario logueado (incluyendo sus roles)
  me(): Observable<AuthenticatedUser> {
    return this.http.get<AuthenticatedUser>(`${this.API}/me`);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('token');
  }
}
