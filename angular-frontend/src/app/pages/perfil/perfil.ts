import { Component, inject, OnInit } from '@angular/core'; // 👈 1. Importamos OnInit
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthStore } from '../../shared/services/auth-store';
import { Router } from '@angular/router';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './perfil.html' 
})
export class PerfilComponent implements OnInit { // 👈 2. Implementamos OnInit
  public readonly store = inject(AuthStore);
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  public passwordForm: FormGroup;
  public loading = false;
  public mensajeExito = false;
  public mensajeError = '';
  public showPassword = false;
  public fotoPreview: string | ArrayBuffer | null = null; 

  constructor() {
    // Configuración del formulario de cambio de contraseña
    this.passwordForm = this.fb.group({
      passwordActual: ['', [Validators.required]],
      passwordNueva: ['', [Validators.required, Validators.minLength(6)]],
      passwordConfirmar: ['', [Validators.required]]
    }, { validators: this.passwordsMatchValidator });
  }

  // 👇 3. LA SOLUCIÓN AL F5: Esto se ejecuta nada más cargar la página del Perfil
  ngOnInit() {
    // Si el usuario tiene sesión, le pedimos al servidor todos sus datos frescos (incluida la foto)
    if (this.store.isLoggedIn()) {
      this.store.loadMe().subscribe();
    }
  }

  // Comprueba que la contraseña nueva y la de confirmar son exactamente iguales
  passwordsMatchValidator(group: FormGroup) {
    const nueva = group.get('passwordNueva')?.value;
    const confirmar = group.get('passwordConfirmar')?.value;
    return nueva === confirmar ? null : { mismatch: true };
  }

  // Alterna el ojito para ver/ocultar las contraseñas
  togglePasswordVisibility() { this.showPassword = !this.showPassword; }

  // Función que se dispara cuando eliges una foto de tu ordenador
  onFotoSeleccionada(event: any) {
    const file = event.target.files[0];
    if (!file) return; // Si cancelas la ventana, no hace nada

    // 1. Mostrar preview en pantalla al instante para que parezca muy rápido
    const reader = new FileReader();
    reader.onload = (e) => this.fotoPreview = e.target?.result || null;
    reader.readAsDataURL(file);

    // 2. Preparamos la foto para mandarla a Symfony
    const formData = new FormData();
    formData.append('avatar', file); // 'avatar' es el nombre que Symfony está esperando

    // 3. Enviamos la petición POST al Backend
    this.http.post('http://localhost:8000/api/me/upload-avatar', formData)
      .subscribe({
        next: (res: any) => {
          console.log('¡Foto guardada en Symfony!', res);
          
          // 4. Actualizamos el Store global (así se entera el Navbar automáticamente)
          const userActual = this.store.user();
          if (userActual) {
            this.store.user.set({ ...userActual, foto: res.fileName });
          }
        },
        error: (err) => {
          console.error('Error al subir:', err);
          this.mensajeError = err.error?.message || 'Error al subir la imagen al servidor.';
        }
      });
  }

  // Función para guardar el formulario de cambio de contraseña
  cambiarPassword() {
    if (this.passwordForm.invalid) return; // Protegemos de envíos vacíos
    
    this.loading = true;
    this.mensajeExito = false;
    this.mensajeError = '';

    const payload = {
      passwordActual: this.passwordForm.value.passwordActual,
      passwordNueva: this.passwordForm.value.passwordNueva
    };

    // Mandamos las contraseñas a Symfony
    this.http.post('http://localhost:8000/api/me/change-password', payload)
      .subscribe({
        next: () => {
          this.loading = false;
          this.mensajeExito = true;
          this.passwordForm.reset(); // Vaciamos los inputs
          setTimeout(() => this.mensajeExito = false, 4000); // Ocultamos el mensaje verde en 4 segs
        },
        error: (err) => {
          this.loading = false;

          // Si Symfony nos devuelve un 401, es que el token caducó. Expulsamos al usuario.
          if (err.status === 401) {
            this.store.clearSession();
            this.router.navigate(['/login']);
            return;
          }

          // Si es otro error (ej. "Contraseña actual incorrecta"), lo mostramos en pantalla
          this.mensajeError = err.error?.message || 'Error al conectar con el servidor.';
        }
      });
  }
}