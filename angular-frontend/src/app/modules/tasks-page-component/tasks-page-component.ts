import { Component, ViewChild, inject, OnInit } from '@angular/core'; // Añadimos OnInit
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
export class TasksPageComponent implements OnInit { // Implementamos OnInit para ejecutar código al arrancar
  
  @ViewChild(TaskListComponent) list?: TaskListComponent;
  @ViewChild(TaskFormComponent) formComponent?: TaskFormComponent;

  private readonly api = inject(TaskApiService);
  private readonly toast = inject(ToastService);

  // Variable para almacenar los contadores que vienen del Backend
  // La inicializamos con arrays vacíos para evitar errores en el HTML antes de recibir los datos
  stats: any = { estados: [], prioridades: [] };

  /**
   * Se ejecuta automáticamente cuando el componente se carga por primera vez
   */
  ngOnInit(): void {
    this.cargarStats();
  }

  /**
   * Llama al servicio para obtener los conteos actualizados de tareas
   */
  cargarStats(): void {
    this.api.getStats().subscribe({
      next: (data) => {
        this.stats = data;
        console.log('Estadísticas cargadas:', data);
      },
      error: () => console.error('No se pudieron cargar las estadísticas')
    });
  }

  /**
   * Prepara el formulario para editar una tarea existente
   */
  onEditRequested(tarea: Task) {
    this.formComponent?.cargarTarea(tarea);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Sube arriba suavemente para ver el formulario
  }

  /**
   * Gestiona el envío del formulario (tanto para crear como para editar)
   */
  onTaskSubmitted(payload: any) {
    const { id, ...datos } = payload;

    // Ajuste de fecha para que el backend no rechace por zona horaria
    if (datos.fechaLimite) {
      datos.fechaLimite = `${datos.fechaLimite}T23:59:59`;
    }

    if (id) {
      // CASO: ACTUALIZAR TAREA
      this.api.updateTask(id, datos).subscribe({
        next: () => {
          this.toast.success('¡Tarea actualizada!');
          this.list?.loadTasks();         // Recarga la lista visual
          this.formComponent?.resetearFormulario();
          this.cargarStats();             // 👈 IMPORTANTE: Recarga los números del widget
        },
        error: () => this.toast.error('Error al actualizar')
      });
    } else {
      // CASO: CREAR NUEVA TAREA
      this.api.createTask(datos).subscribe({
        next: () => {
          this.toast.success('¡Tarea creada con éxito!');
          this.list?.loadTasks();         // Recarga la lista visual
          this.formComponent?.resetearFormulario();
          this.cargarStats();             // 👈 IMPORTANTE: Recarga los números del widget
        },
        error: (err) => {
          const detalle = err.error?.detail || 'Error en el servidor';
          this.toast.error(detalle);
          console.error("❌ Error completo:", err.error);
        }
      });
    }
  }

  /**
   * Se activa cuando el usuario pulsa en "Aplicar filtros"
   */
  onFiltersApply(f: { q?: string; estado?: 'pendiente' | 'en progreso' | 'completada'; }) {
    if (f.q) {
      this.toast.info(`Buscando: "${f.q}"...`);
    } else if (f.estado) {
      this.toast.warning(`Filtrando por: ${f.estado}`);
    }
    this.list?.loadTasks({ q: f.q, estado: f.estado });
    // Nota: Aquí no recargamos stats porque queremos ver los números totales globales
  }

  /**
   * Llama al servicio para generar y descargar el archivo CSV
   */
  exportarTareas() {
    this.toast.info('Generando archivo CSV...');
    this.api.exportarCsv();
  }

  /**
   * Busca en el array 'estados' el objeto cuyo nombre coincida.
   * Esto soluciona las incongruencias cuando el orden del array cambia.
   */
  getEstadoTotal(nombreEstado: string): number {
    if (!this.stats.estados) return 0;
    const found = this.stats.estados.find((e: any) => e.estado === nombreEstado);
    return found ? Number(found.total) : 0;
  }

  /**
   * Busca en el array 'prioridades' el objeto cuyo nombre coincida.
   */
  getPrioridadTotal(nombrePrioridad: string): number {
    if (!this.stats.prioridades) return 0;
    const found = this.stats.prioridades.find((p: any) => p.prioridad === nombrePrioridad);
    return found ? Number(found.total) : 0;
  }
}