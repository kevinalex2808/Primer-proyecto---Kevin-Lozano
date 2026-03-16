// src/app/shared/interfaces/tasks.ts
export type Estado = 'pendiente' | 'en progreso' | 'completada';

// 1. Creamos el nuevo tipo con las 3 opciones válidas del backend
export type Prioridad = 'baja' | 'media' | 'alta'; 

export interface Task {
  id: number;
  titulo: string;
  descripcion?: string | null;
  estado: Estado; // en UI usamos "en progreso"; al API se envía "en_progreso"
  prioridad: Prioridad; // <-- ¡NUEVO! Ahora la tarea siempre trae su prioridad
  fechaLimite?: string | null; // YYYY-MM-DD
  fechaCreacion?: string;      // opcional según respuesta
}

export interface TaskPayload {
  titulo: string;
  descripcion?: string | null;
  estado?: Estado;
  prioridad?: Prioridad; // <-- ¡NUEVO! Lo enviamos al crear o actualizar
  fechaLimite?: string | null; // YYYY-MM-DD
}

export interface TaskFilters {
  estado?: Estado;
  prioridad?: Prioridad; // <-- ¡NUEVO! (Por si en el futuro quieres filtrar por prioridad)
  q?: string;
}