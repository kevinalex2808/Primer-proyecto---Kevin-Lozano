import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; // 👈 Se mantiene
import { CommonModule } from '@angular/common'; // 👈 Se mantiene
import { AuthService } from '../../../shared/services/auth-service';

// 👇 1. NUEVAS IMPORTACIONES: El cerebro y las notificaciones
import { AuthStore } from '../../../shared/services/auth-store';
import { ToastService } from '../../../shared/services/toast'; // Ojo: revisa que esta ruta coincida con tu archivo

@Component({
  selector: 'app-login',
  standalone: true,
  // Nuestros imports originales se quedan exactamente igual
  imports: [ReactiveFormsModule, RouterModule, CommonModule], 
  templateUrl: './login-component.html',
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private router: Router,
    // 👇 2. INYECTAMOS NUESTROS NUEVOS SERVICIOS
    private store: AuthStore,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    
    this.loading = true;
    
    this.auth.login(this.form.getRawValue() as any).subscribe({
      next: (res) => {
        // 👇 3. ¡ÉXITO! Guardamos el token
        this.store.setSession(res.token);
        
        // 👇 4. Le preguntamos a Symfony "¿Quién soy?"
        this.auth.me().subscribe({
          next: (user) => {
            this.store.setUser(user); // Lo guardamos en el store
            this.toast.success('¡Bienvenido de nuevo!');
            
            // 👇 5. Redirección VIP si es admin
            const isAdmin = user.roles?.includes('ROLE_ADMIN');
            this.router.navigateByUrl(isAdmin ? '/admin' : '/tasks');
          },
          error: () => {
            // Plan B si falla al pedir los datos
            this.toast.success('Sesión iniciada');
            this.router.navigateByUrl('/tasks');
          }
        });
      },
      error: () => {
        // 👇 6. ¡ERROR! Mostramos toast rojo si la contraseña está mal
        this.toast.error('Email o contraseña incorrectos');
        this.loading = false;
      },
    });
  }
}