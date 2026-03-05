import { Component, OnInit, EventEmitter, Output } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-task-form-component",
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: "./task-form-component.html",
})
export class TaskFormComponent implements OnInit {
  form!: FormGroup;

  // Definimos el Output para enviar los datos al componente padre
  @Output() submitted = new EventEmitter<any>();

  constructor(private readonly fb: FormBuilder) {}

  ngOnInit(): void {
    // Creamos el grupo con las reglas de validación
    this.form = this.fb.group({
      titulo: ["", [Validators.required, Validators.minLength(3)]],
      descripcion: ["", [Validators.maxLength(500)]],
      estado: ["pendiente", [Validators.required]],
      fechaLimite: [null],
    });
  }

  // Método para procesar el envío del formulario
  onSubmit(): void {
    if (this.form.invalid) {
      // Si es inválido, marcamos todo como "tocado" para que salten los errores
      this.form.markAllAsTouched();
      return;
    }
    // Si es válido, emitimos los valores reales
    this.submitted.emit(this.form.getRawValue());
  }
}