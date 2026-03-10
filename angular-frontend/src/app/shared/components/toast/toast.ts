import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
// 👇 Importamos desde tu archivo toast.ts
import { Toast, ToastService } from '../../services/toast'; 

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.html',
})
export class ToastComponent {
  toasts: Toast[] = [];

  constructor(private readonly toastService: ToastService) {
    // Nos suscribimos al "altavoz" del servicio
    this.toastService.toasts$.subscribe((t) => {
      this.toasts.push(t); // Añadimos el nuevo mensaje a la lista
      
      const ttl = t.timeout ?? 3000;
      // Programamos su autodestrucción después de los segundos indicados
      setTimeout(() => this.dismiss(t.id), ttl); 
    });
  }

  // Función para cerrar el toast manualmente si el usuario le da a la "X"
  dismiss(id: number): void {
    this.toasts = this.toasts.filter((t) => t.id !== id);
  }
}
