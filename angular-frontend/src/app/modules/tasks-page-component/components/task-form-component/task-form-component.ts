import { Component, OnInit, EventEmitter, Output, inject } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { Task } from "../../../../shared/interfaces/tasks";
// 👇 1. Importamos el servicio 
import { NotificationService } from "../../../../shared/services/notification.service";

@Component({
  selector: "app-task-form-component",
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: "./task-form-component.html",
})
export class TaskFormComponent implements OnInit {
  form!: FormGroup;
  public idTareaEditando: number | null = null;

  @Output() submitted = new EventEmitter<any>();

  // 👇 2. Inyectamos el servicio para poder usarlo en este componente
  private readonly notificationService = inject(NotificationService);

  constructor(private readonly fb: FormBuilder) {}

  // 1. Función para obtener "HOY" local
  private getFechaLocalHoy(): string {
    const fecha = new Date();
    const offset = fecha.getTimezoneOffset();
    const fechaLocal = new Date(fecha.getTime() - (offset * 60 * 1000));
    return fechaLocal.toISOString().split('T')[0];
  }

  ngOnInit(): void {
    // Definimos la estructura del formulario y sus validaciones obligatorias
    this.form = this.fb.group({
      titulo: ["", [Validators.required, Validators.minLength(3)]],
      descripcion: ["", [Validators.maxLength(500)]],
      estado: ["pendiente", [Validators.required]],
      // 👇 NUEVO: Registramos el campo prioridad en el formulario. 
      // Si el usuario no elige nada, por defecto será 'media'.
      prioridad: ["media", [Validators.required]], 
      fechaLimite: [this.getFechaLocalHoy(), [Validators.required]],
    });
  }

  // 2. FUNCIÓN QUE EL PADRE NECESITA
  public resetearFormulario(): void {
    this.idTareaEditando = null;
    // Cuando limpiamos el formulario, volvemos a poner los valores por defecto
    this.form.reset({ 
      estado: 'pendiente',
      prioridad: 'media', // 👇 NUEVO: Al limpiar, devolvemos la prioridad a 'media'
      fechaLimite: this.getFechaLocalHoy() 
    });
  }

  public cargarTarea(tarea: Task): void {
    this.idTareaEditando = tarea.id;
    // Llenamos el formulario con los datos de la tarea que queremos editar
    this.form.patchValue({
      titulo: tarea.titulo,
      descripcion: tarea.descripcion,
      estado: tarea.estado,
      // 👇 NUEVO: Recuperamos la prioridad guardada en la base de datos.
      // Si la tarea es antigua y no tiene, le ponemos 'media' para que no falle.
      prioridad: tarea.prioridad || 'media', 
      fechaLimite: tarea.fechaLimite 
        ? new Date(tarea.fechaLimite).toISOString().split('T')[0] 
        : this.getFechaLocalHoy()
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const data = {
      ...this.form.getRawValue(),
      id: this.idTareaEditando
    };

    console.log("🚀 Enviando datos:", data);

    // 👇 3. ¡LA MAGIA AQUÍ! 
    // Detectamos si es una edición o una creación para dar un mensaje más preciso
    const accion = this.idTareaEditando ? 'actualizada' : 'creada';
    this.notificationService.agregar(`✅ Tarea ${accion}: ${data.titulo}`);

    this.submitted.emit(data);
    
    // Al usar resetearFormulario() aquí, el código queda más limpio
    this.resetearFormulario();
  }
}