import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
// Importamos tu servicio y las interfaces
import { TaskApiService } from '../../../../shared/services/task-api';
import { Task, TaskFilters } from '../../../../shared/interfaces/tasks';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-list-component.html',
})
export class TaskListComponent implements OnInit {
  // 1. Nuestros "altavoces" para controlar la pantalla
  loading$ = new BehaviorSubject<boolean>(false);
  error$ = new BehaviorSubject<string | null>(null);
  
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubject.asObservable(); // La lista de tareas que leerá el HTML

  constructor(private readonly api: TaskApiService) {}

  ngOnInit(): void {
    this.loadTasks(); // Al nacer el componente, pide las tareas
  }

  loadTasks(filters?: TaskFilters): void {
    this.loading$.next(true); // Encendemos el mensaje de "Cargando..."
    this.error$.next(null);   // Limpiamos cualquier error viejo

    this.api
      .getTasks(filters)
      .pipe(
        // finalize: Se ejecuta SIEMPRE al terminar, haya ido bien o mal
        finalize(() => this.loading$.next(false)),
        
        // catchError: Si el servidor falla (ej. se cae internet o el token caduca)
        catchError((err) => {
          const msg = err?.error?.message || 'Error al cargar tareas';
          this.error$.next(msg); // Avisamos del error al HTML
          this.tasksSubject.next([]); // Vaciamos la lista
          return of([]); // Devolvemos un array vacío para que Angular no colapse
        })
      )
      // subscribe: Si todo va bien, guardamos las tareas en nuestro altavoz
      .subscribe((tasks) => this.tasksSubject.next(tasks));
  }
}