import { Component, OnInit, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { TaskApiService } from '../../../../shared/services/task-api';
import { Task, TaskFilters } from '../../../../shared/interfaces/tasks';
import { ToastService } from '../../../../shared/services/toast';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-list-component.html',
})
export class TaskListComponent implements OnInit {
  // 1. Inyectamos los servicios
  private readonly api = inject(TaskApiService);
  private readonly toast = inject(ToastService);

  // 2. Evento para avisar al componente padre que queremos editar
  @Output() editRequested = new EventEmitter<Task>();

  // 3. Altavoces de estado
  loading$ = new BehaviorSubject<boolean>(false);
  error$ = new BehaviorSubject<string | null>(null);
  
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubject.asObservable();

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(filters?: TaskFilters): void {
    this.loading$.next(true);
    this.error$.next(null);

    this.api
      .getTasks(filters)
      .pipe(
        finalize(() => this.loading$.next(false)),
        catchError((err) => {
          const msg = err?.error?.message || 'Error al cargar tareas';
          this.error$.next(msg);
          this.tasksSubject.next([]);
          return of([]);
        })
      )
      .subscribe((tasks) => this.tasksSubject.next(tasks));
  }

  // 🗑️ MÉTODO PARA BORRAR
  onDelete(id: number): void {
    // Usamos una confirmación sencilla antes de borrar
    if (confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
      this.api.deleteTask(id).subscribe({
        next: () => {
          this.toast.success('Tarea eliminada correctamente');
          this.loadTasks(); // Recargamos la lista para que desaparezca la tarjeta
        },
        error: () => {
          this.toast.error('No se pudo eliminar la tarea');
        }
      });
    }
  }

  // ✏️ MÉTODO PARA EDITAR
  onEdit(task: Task): void {
    // Enviamos la tarea al componente padre (TasksPageComponent)
    this.editRequested.emit(task);
    // Opcional: un pequeño aviso de que se ha seleccionado
    this.toast.info('Editando: ' + task.titulo);
  }
}