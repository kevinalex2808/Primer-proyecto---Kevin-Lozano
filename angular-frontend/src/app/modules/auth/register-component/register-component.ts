import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; // 👈 Se mantiene
import { CommonModule } from '@angular/common'; // 👈 Se mantiene
import { AuthService } from '../../../shared/services/auth-service';

// 👇 1. IMPORTAMOS LAS NOTIFICACIONES
import { ToastService } from '../../../shared/services/toast'; 

@Component({
  selector: 'app-register',
  standalone: true,
  // Nuestros imports originales se quedan exactamente igual
  imports: [ReactiveFormsModule, RouterModule, CommonModule], 
  templateUrl: './register-component.html',
})
export class RegisterComponent implements OnInit {
  form!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private router: Router,
    // 👇 2. INYECTAMOS EL SERVICIO DE TOASTS
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      // (Fíjate que aquí pide mínimo 6 caracteres para la contraseña)
      password: ['', [Validators.required, Validators.minLength(6)]],
      nombre: [''],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    
    this.auth.register(this.form.getRawValue() as any).subscribe({
      next: () => {
        // 👇 3. ¡ÉXITO! Lanzamos el toast verde y lo mandamos a loguearse
        this.toast.success('¡Usuario registrado! Ya puedes iniciar sesión.');
        this.router.navigateByUrl('/login');
      },
      error: () => {
        // 👇 4. ¡ERROR! Lanzamos el toast rojo por si el email ya existe o algo falla
        this.toast.error('No se pudo registrar. Quizás el email ya esté en uso.');
        this.loading = false;
      },
    });
  }
}