import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task, TaskFilters, TaskPayload } from '../interfaces/tasks'; 

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  // Inyectamos el cliente HTTP para hacer las peticiones al servidor
  private readonly http = inject(HttpClient);
  
  // URL base de nuestra API en Symfony
  private readonly API = 'http://localhost:8000/api'; 

  /**
   * Genera las opciones de autenticación incluyendo el Token JWT.
   * Si hay parámetros adicionales (como filtros), los combina.
   */
  private authOptions(extra?: { params?: HttpParams }) {
    const token = localStorage.getItem('token');
    // Si tenemos token, lo añadimos al header 'Authorization' como un Bearer token
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    return { ...(extra ?? {}), headers } as { params?: HttpParams; headers?: any };
  }

  /**
   * Obtiene la lista de tareas aplicando filtros si existen.
   */
  getTasks(filters?: TaskFilters): Observable<Task[]> {
    let params = new HttpParams();
    if (filters?.q) params = params.set('q', filters.q);
    
    if (filters?.estado) {
      // Normalizamos el estado para que Symfony lo entienda (ej: "en progreso" -> "en_progreso")
      const estadoApi = filters.estado === 'en progreso' ? 'en_progreso' : filters.estado;
      params = params.set('estado', estadoApi);
    }
    
    // Forzamos el usuario 1 para pruebas (se puede quitar si el backend ya usa el JWT para identificar)
    params = params.set('usuarioId', 1);

    return this.http.get<Task[]>(`${this.API}/tasks`, this.authOptions({ params }));
  }

  /**
   * Crea una nueva tarea en el servidor.
   */
  createTask(payload: TaskPayload): Observable<Task> {
    const body = {
      ...payload,
      // Aseguramos que el estado enviado sea compatible con el Enum de Symfony
      estado: payload.estado === 'en progreso' ? 'en_progreso' : payload.estado,
    };
    return this.http.post<Task>(`${this.API}/tasks`, body, this.authOptions());
  }

  /**
   * Actualiza una tarea existente (título, descripción, prioridad, etc).
   */
  updateTask(id: number, payload: TaskPayload): Observable<Task> {
    const body = {
      ...payload,
      estado: payload.estado === 'en progreso' ? 'en_progreso' : payload.estado,
    };
    return this.http.put<Task>(`${this.API}/tasks/${id}`, body, this.authOptions());
  }

  /**
   * Cambia rápidamente el estado de una tarea (ej: de Pendiente a Completada).
   */
  updateTaskStatus(id: number, status: Task['estado']): Observable<Task> {
    const estado = status === 'en progreso' ? 'en_progreso' : status;
    return this.http.patch<Task>(`${this.API}/tasks/${id}/status`, { estado }, this.authOptions());
  }

  /**
   * Elimina permanentemente una tarea.
   */
  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/tasks/${id}`, this.authOptions());
  }

  /**
   * Solicita al backend un archivo CSV con todas las tareas y fuerza su descarga en el navegador.
   */
  exportarCsv(): void {
    this.http.get(`${this.API}/tasks/export/csv`, {
      ...this.authOptions(),
      responseType: 'blob' // Indicamos que recibimos un archivo binario (no JSON)
    }).subscribe({
      next: (contenido: Blob) => {
        // Creamos una URL temporal para el archivo descargado
        const url = window.URL.createObjectURL(contenido);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mis_tareas.csv'; // Nombre del archivo que verá el usuario
        a.click(); // Simulamos el click para iniciar la descarga
        window.URL.revokeObjectURL(url); // Limpiamos la memoria
      },
      error: (err) => console.error('Error al descargar el CSV', err)
    });
  }

  /**
   * Obtiene los contadores de tareas agrupados por estado y prioridad.
   * Ideal para mostrar en cuadros de mando o widgets de resumen.
   */
  getStats(): Observable<any> {
    // Hace un GET al endpoint de estadísticas que creamos en Symfony
    return this.http.get(`${this.API}/tasks/stats`, this.authOptions());
  }
}