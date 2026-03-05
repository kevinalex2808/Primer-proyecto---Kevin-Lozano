import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BackToLandingButtonComponent } from '../../shared/components/back-to-landing-button/back-to-landing-button';
import { Footer } from '../../shared/components/footer/footer';
import { PageTitleComponent } from '../../shared/components/page-title/page-title';

interface Task {
  title: string;
  status: 'pendiente' | 'en progreso' | 'completada';
  dueDate: string | null;
  priority: 'alta' | 'baja'; // <-- 1. Añadimos esto para el Reto
}

@Component({
  selector: 'app-tasks-page-component',
  standalone: true,
  imports: [CommonModule, BackToLandingButtonComponent, Footer, PageTitleComponent],
  templateUrl: './tasks-page-component.html'
})
export class TasksPageComponent {
  // 2. La lista de tareas termina en su propio corchete ]
  tasks: Task[] = [
    {
      title: 'Aprender Angular',
      status: 'en progreso',
      dueDate: '2026-03-15',
      priority: 'alta'
    },
    {
      title: 'Practicar con TypeScript',
      status: 'pendiente',
      dueDate: '2026-03-20',
      priority: 'baja'
    },
    {
      title: 'Estudiar Tailwind',
      status: 'completada',
      dueDate: null,
      priority: 'baja'
    }
  ]; // <-- Aquí cerramos la lista

  // 3. La función va aquí, solita en la clase
  get pendingTasksCount(): number {
    return this.tasks.filter(task => task.status !== 'completada').length;
  }
}
