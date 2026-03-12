import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../shared/services/auth-service';
import { AuthStore } from '../../../shared/services/auth-store';
import { ToastService } from '../../../shared/services/toast'; 

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule, CommonModule], 
  templateUrl: './login-component.html',
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  loading = false;

  // 👇 Controla la visibilidad de la contraseña
  showPassword = false;

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private router: Router,
    private store: AuthStore,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  // 👇 AÑADIDO: Cambia el estado del ojo
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    
    this.loading = true;
    
    this.auth.login(this.form.getRawValue() as any).subscribe({
      next: (res) => {
        this.store.setSession(res.token);
        
        this.auth.me().subscribe({
          next: (user) => {
            this.store.setUser(user); 
            this.toast.success('¡Bienvenido de nuevo!');
            
            const isAdmin = user.roles?.includes('ROLE_ADMIN');
            this.router.navigateByUrl(isAdmin ? '/admin' : '/tasks');
          },
          error: () => {
            this.toast.success('Sesión iniciada');
            this.router.navigateByUrl('/tasks');
          }
        });
      },
      error: () => {
        this.toast.error('Email o contraseña incorrectos');
        this.loading = false;
      },
    });
  }
}