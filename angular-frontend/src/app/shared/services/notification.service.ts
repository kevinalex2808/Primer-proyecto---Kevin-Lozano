import { Injectable, signal } from '@angular/core';

// Esta es la "forma" que tendrá cada notificación
export interface Notificacion {
  id: number;
  texto: string;
  leida: boolean;
  fecha: Date;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  
  // Aquí guardamos la lista de avisos (empieza vacía)
  public historial = signal<Notificacion[]>([]);

  // Función para guardar un aviso nuevo
  agregar(mensaje: string) {
    const nueva: Notificacion = {
      id: Date.now(),
      texto: mensaje,
      leida: false,
      fecha: new Date()
    };
    // Lo pone al principio de la lista
    this.historial.update(listaActual => [nueva, ...listaActual]);
  }

  // Función para marcar como leídas
  marcarTodasComoLeidas() {
    this.historial.update(lista => lista.map(n => ({ ...n, leida: true })));
  }

  // Función para borrar todo
  limpiarHistorial() {
    this.historial.set([]);
  }
}