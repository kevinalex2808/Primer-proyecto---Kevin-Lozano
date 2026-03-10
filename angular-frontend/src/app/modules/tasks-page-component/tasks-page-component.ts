import { Component, ViewChild } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { BackToLandingButtonComponent } from '../../shared/components/back-to-landing-button/back-to-landing-button';
import { Footer } from '../../shared/components/footer/footer';
import { PageTitleComponent } from '../../shared/components/page-title/page-title';
import { TaskFormComponent } from './components/task-form-component/task-form-component';
import { TaskListComponent } from './components/task-list-component/task-list-component';
import { TaskFiltersComponent } from './components/task-filters-component/task-filters-component';

import { TaskApiService } from '../../shared/services/task-api';
import { TaskPayload } from '../../shared/interfaces/tasks';

// 1. IMPORTAMOS EL SERVICIO DE TOASTS
import { ToastService } from '../../shared/services/toast';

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
    TaskFiltersComponent 
  ],
  templateUrl: './tasks-page-component.html'
})
export class TasksPageComponent {
  
  @ViewChild(TaskListComponent) list?: TaskListComponent;

  // 2. AÑADIMOS EL TOAST AL CONSTRUCTOR (para que Angular nos lo inyecte)
  constructor(
    private readonly api: TaskApiService,
    private readonly toast: ToastService 
  ) {}

  onTaskSubmitted(payload: TaskPayload) {
    console.log("⏳ Enviando tarea a Symfony...", payload);

    this.api.createTask(payload).subscribe({
      next: () => {
        // 3. ¡LANZAMOS EL MENSAJE DE ÉXITO VERDE!
        this.toast.success('¡Tarea guardada con éxito!');
        
        this.list?.loadTasks(); 
      },
      error: (err) => {
        // 4. ¡LANZAMOS EL MENSAJE DE ERROR ROJO SI FALLA!
        this.toast.error('Error al guardar la tarea');
        console.error("❌ Error al guardar la tarea:", err);
      }
    });
  }

  // 👇 AQUÍ ESTÁ EL CAMBIO PARA LOS COLORES AZUL Y NARANJA
  onFiltersApply(f: { q?: string; estado?: 'pendiente' | 'en progreso' | 'completada'; fechaDesde?: string | null; fechaHasta?: string | null }) {
    console.log("🔍 Aplicando filtros:", f);
    
    // Si el usuario escribió algo en el buscador, lanzamos un toast azul (Info)
    if (f.q) {
      this.toast.info(`Buscando: "${f.q}"...`);
    } 
    // Si aplicó filtros pero sin texto, lanzamos uno naranja (Warning)
    else if (f.estado) {
      this.toast.warning(`Filtrando por estado: ${f.estado}`);
    }

    // Le decimos a la lista que se recargue con los filtros aplicados
    this.list?.loadTasks({ q: f.q, estado: f.estado });
  }
}