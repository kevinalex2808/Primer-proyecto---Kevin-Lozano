import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
// Importamos los modelos que creamso en el Paso 1
import { Task, TaskFilters, TaskPayload } from '../interfaces/tasks'; 

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);
  // URL base de nuestro backend en Symfony
  private readonly API = 'http://localhost:8000/api'; 

  // Esta función es nuestro "Interceptor casero" por ahora: 
  // le pega la pegatina del Token a cada petición si existe.
  private authOptions(extra?: { params?: HttpParams }) {
    const token = localStorage.getItem('token');
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    return { ...(extra ?? {}), headers } as { params?: HttpParams; headers?: any };
  }

  getTasks(filters?: TaskFilters): Observable<Task[]> {
    let params = new HttpParams();
    if (filters?.q) params = params.set('q', filters.q);
    if (filters?.estado) {
      // Symfony usa guión bajo, nosotros espacio. Aquí lo traducimos.
      const estadoApi = filters.estado === 'en progreso' ? 'en_progreso' : filters.estado;
      params = params.set('estado', estadoApi);
    }
    // Opcional en dev mientras el backend no exija Auth estricto
    params = params.set('usuarioId', 1);

    return this.http.get<Task[]>(`${this.API}/tasks`, this.authOptions({ params }));
  }

  createTask(payload: TaskPayload): Observable<Task> {
    const body = {
      ...payload,
      estado: payload.estado === 'en progreso' ? 'en_progreso' : payload.estado,
    };
    return this.http.post<Task>(`${this.API}/tasks`, body, this.authOptions());
  }

  updateTask(id: number, payload: TaskPayload): Observable<Task> {
    const body = {
      ...payload,
      estado: payload.estado === 'en progreso' ? 'en_progreso' : payload.estado,
    };
    return this.http.put<Task>(`${this.API}/tasks/${id}`, body, this.authOptions());
  }

  updateTaskStatus(id: number, status: Task['estado']): Observable<Task> {
    const estado = status === 'en progreso' ? 'en_progreso' : status;
    return this.http.patch<Task>(`${this.API}/tasks/${id}/status`, { estado }, this.authOptions());
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/tasks/${id}`, this.authOptions());
  }
}