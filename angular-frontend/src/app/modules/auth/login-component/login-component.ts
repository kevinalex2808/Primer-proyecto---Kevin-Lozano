import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http'; // 👈 1. IMPORTAR ESTO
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
  showPassword = false;

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private router: Router,
    private store: AuthStore,
    private toast: ToastService,
    private http: HttpClient // 👈 2. INYECTAR ESTO AQUÍ
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  // 👇 3. ESTA ES LA FUNCIÓN QUE LANZA EL BOTÓN DEL HTML
  pedirNuevaPassword() {
    const email = prompt('Introduce tu correo electrónico para recibir una nueva contraseña:');
    
    // Si el usuario no escribe nada o cancela, no hacemos nada
    if (!email) return;

    // Validación básica de email
    if (!email.includes('@')) {
      this.toast.error('Por favor, introduce un correo válido.');
      return;
    }

    this.http.post('http://localhost:8000/api/auth/forgot-password', { email })
      .subscribe({
        next: () => {
          // Usamos tu servicio de Toast para que quede bonito
          this.toast.success('Si el correo existe, recibirás una nueva contraseña en Mailtrap.');
        },
        error: (err) => {
          this.toast.error('Error al procesar la solicitud.');
          console.error(err);
        }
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