import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BackToLandingButtonComponent } from '../../shared/components/back-to-landing-button/back-to-landing-button';
import { Footer } from '../../shared/components/footer/footer';
import { PageTitleComponent } from '../../shared/components/page-title/page-title';
// 1. Importamos el nuevo componente de formulario
import { TaskFormComponent } from './components/task-form-component/task-form-component';

interface Task {
  title: string;
  status: 'pendiente' | 'en progreso' | 'completada';
  dueDate: string | null;
  priority: 'alta' | 'baja';
}

@Component({
  selector: 'app-tasks-page-component',
  standalone: true,
  // 2. Añadimos TaskFormComponent a la lista de imports
  imports: [CommonModule, BackToLandingButtonComponent, Footer, PageTitleComponent, TaskFormComponent],
  templateUrl: './tasks-page-component.html'
})
export class TasksPageComponent {
  tasks: Task[] = [
    { title: 'Aprender Angular', status: 'en progreso', dueDate: '2026-03-15', priority: 'alta' },
    { title: 'Practicar con TypeScript', status: 'pendiente', dueDate: '2026-03-20', priority: 'baja' },
    { title: 'Estudiar Tailwind', status: 'completada', dueDate: null, priority: 'baja' }
  ];

  get pendingTasksCount(): number {
    return this.tasks.filter(task => task.status !== 'completada').length;
  }

  // 3. Añadimos la función que pide la guía para capturar el envío
  onTaskSubmitted(payload: any) {
    console.log("Tarea guardada desde el formulario:", payload);
  }
}