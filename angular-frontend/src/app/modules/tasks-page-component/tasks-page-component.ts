import { Component, ViewChild } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { BackToLandingButtonComponent } from '../../shared/components/back-to-landing-button/back-to-landing-button';
import { Footer } from '../../shared/components/footer/footer';
import { PageTitleComponent } from '../../shared/components/page-title/page-title';
import { TaskFormComponent } from './components/task-form-component/task-form-component';
import { TaskListComponent } from './components/task-list-component/task-list-component';

// 1. IMPORTAMOS EL NUEVO COMPONENTE DE FILTROS
import { TaskFiltersComponent } from './components/task-filters-component/task-filters-component';

import { TaskApiService } from '../../shared/services/task-api';
import { TaskPayload } from '../../shared/interfaces/tasks';

@Component({
  selector: 'app-tasks-page-component',
  standalone: true,
  imports: [
    CommonModule, 
    BackToLandingButtonComponent, 
    Footer, 
    PageTitleComponent, 
    TaskFormComponent,
    TaskListComponent,
    TaskFiltersComponent // 2. LO AÑADIMOS AQUÍ PARA QUE EL HTML LO RECONOZCA
  ],
  templateUrl: './tasks-page-component.html'
})
export class TasksPageComponent {
  
  @ViewChild(TaskListComponent) list?: TaskListComponent;

  constructor(private readonly api: TaskApiService) {}

  onTaskSubmitted(payload: TaskPayload) {
    console.log("⏳ Enviando tarea a Symfony...", payload);

    this.api.createTask(payload).subscribe({
      next: () => {
        console.log("✅ ¡Tarea guardada con éxito!");
        this.list?.loadTasks(); 
      },
      error: (err) => {
        console.error("❌ Error al guardar la tarea:", err);
      }
    });
  }

  // 3. NUEVA FUNCIÓN: RECIBE LOS FILTROS Y ACTUALIZA LA LISTA
  onFiltersApply(f: { q?: string; estado?: 'pendiente' | 'en progreso' | 'completada'; fechaDesde?: string | null; fechaHasta?: string | null }) {
    console.log("🔍 Aplicando filtros:", f);
    
    // Usamos el walkie-talkie (@ViewChild) para decirle a la lista 
    // que vuelva a pedir las tareas, pero esta vez enviándole los filtros
    this.list?.loadTasks({ q: f.q, estado: f.estado });
  }
}