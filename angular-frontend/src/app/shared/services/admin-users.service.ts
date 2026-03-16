import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Le decimos a Angular cómo es un usuario que viene de la base de datos
export interface AdminUser {
  id: number;
  email: string;
  nombre?: string;
  apellidos?: string;
  roles: string[];
}

@Injectable({ providedIn: 'root' })
export class AdminUsersApiService {
  private http = inject(HttpClient);
  // 👇 Esta es la ruta VIP de tu backend en Symfony
  private API = 'http://localhost:8000/api/admin/users';

  // 1. Pedir la lista de todos los usuarios
  getUsers(q?: string): Observable<AdminUser[]> {
    const url = q ? `${this.API}?q=${q}` : this.API;
    return this.http.get<AdminUser[]>(url);
  }

  // 2. Crear un usuario nuevo
  createUser(payload: any): Observable<AdminUser> {
    return this.http.post<AdminUser>(this.API, payload);
  }

  // 3. Resetear la contraseña de alguien
  resetPassword(id: number): Observable<{ password_temporal: string }> {
    return this.http.post<{ password_temporal: string }>(`${this.API}/${id}/reset-password`, {});
  }

  // 4. Eliminar un usuario (¡La pieza que faltaba!)
  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.API}/${id}`);
  }
}