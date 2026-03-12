import { Component, ViewChild, inject } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { BackToLandingButtonComponent } from '../../shared/components/back-to-landing-button/back-to-landing-button';
import { Footer } from '../../shared/components/footer/footer';
import { TaskFormComponent } from './components/task-form-component/task-form-component';
import { TaskListComponent } from './components/task-list-component/task-list-component';
import { TaskFiltersComponent } from './components/task-filters-component/task-filters-component';

import { TaskApiService } from '../../shared/services/task-api';
import { TaskPayload, Task } from '../../shared/interfaces/tasks'; 
import { ToastService } from '../../shared/services/toast';

@Component({
  selector: 'app-tasks-page-component',
  standalone: true,
  imports: [
    CommonModule, 
    BackToLandingButtonComponent, 
    Footer,  
    TaskFormComponent,
    TaskListComponent,
    TaskFiltersComponent, 
  ],
  templateUrl: './tasks-page-component.html'
})
export class TasksPageComponent {
  
  @ViewChild(TaskListComponent) list?: TaskListComponent;
  @ViewChild(TaskFormComponent) formComponent?: TaskFormComponent;

  private readonly api = inject(TaskApiService);
  private readonly toast = inject(ToastService);


  onEditRequested(tarea: Task) {
    this.formComponent?.cargarTarea(tarea);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onTaskSubmitted(payload: any) {
    // 1. Limpiamos el ID si es null para que no moleste al servidor
    const { id, ...datos } = payload;

    // 2. Truco para la fecha: Le añadimos la hora final del día 
    // para que el servidor no diga que la fecha es "anterior a ahora"
    if (datos.fechaLimite) {
      datos.fechaLimite = `${datos.fechaLimite}T23:59:59`;
    }

    if (id) {
      // ACTUALIZAR (PUT)
      this.api.updateTask(id, datos).subscribe({
        next: () => {
          this.toast.success('¡Tarea actualizada!');
          this.list?.loadTasks();
          this.formComponent?.resetearFormulario();
        },
        error: () => this.toast.error('Error al actualizar')
      });
    } else {
      // CREAR (POST)
      this.api.createTask(datos).subscribe({
        next: () => {
          this.toast.success('¡Tarea creada con éxito!');
          this.list?.loadTasks();
          this.formComponent?.resetearFormulario();
        },
        error: (err) => {
          // Si sigue fallando, aquí veremos el porqué real
          const detalle = err.error?.detail || 'Error en el servidor';
          this.toast.error(detalle);
          console.error("❌ Error completo:", err.error);
        }
      });
    }
  }

  onFiltersApply(f: { q?: string; estado?: 'pendiente' | 'en progreso' | 'completada'; }) {
    if (f.q) {
      this.toast.info(`Buscando: "${f.q}"...`);
    } else if (f.estado) {
      this.toast.warning(`Filtrando por: ${f.estado}`);
    }
    this.list?.loadTasks({ q: f.q, estado: f.estado });
  }
}