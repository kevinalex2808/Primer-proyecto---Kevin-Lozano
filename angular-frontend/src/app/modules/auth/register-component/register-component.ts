import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; 
import { CommonModule } from '@angular/common'; 
import { AuthService } from '../../../shared/services/auth-service';
import { ToastService } from '../../../shared/services/toast'; 

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule, CommonModule], 
  templateUrl: './register-component.html',
})
export class RegisterComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  
  // 👇 Controla la visibilidad de la contraseña
  showPassword = false;

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre: [''],
      apellidos: [''], // 👇 Añadido el campo apellidos
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  // 👇 Alterna el estado del ojo
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    
    this.auth.register(this.form.getRawValue() as any).subscribe({
      next: () => {
        this.toast.success('¡Usuario registrado! Ya puedes iniciar sesión.');
        this.router.navigateByUrl('/login');
      },
      error: () => {
        this.toast.error('No se pudo registrar. Quizás el email ya esté en uso.');
        this.loading = false;
      },
    });
  }
}