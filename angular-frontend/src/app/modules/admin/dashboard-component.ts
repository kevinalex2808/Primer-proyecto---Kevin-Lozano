import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthStore } from '../../shared/services/auth-store';
import { ToastService } from '../../shared/services/toast';
import { AdminUser, AdminUsersApiService } from '../../shared/services/admin-users.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-component.html' 
})
export class AdminDashboardComponent implements OnInit {
  // Inyectamos servicios
  public readonly store = inject(AuthStore);
  private adminApi = inject(AdminUsersApiService);
  private toast = inject(ToastService);
  
  users: AdminUser[] = [];

  // Formulario reactivo
  newUserForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    nombre: new FormControl('', [Validators.required]),
    role: new FormControl('ROLE_USER', [Validators.required])
  });

 ngOnInit() {
  this.loadUsers(); // <-- Este es el "clic" que enciende la carga apenas entras
}

loadUsers() {
  console.log('Intentando cargar usuarios...'); // <--- AÑADE ESTO
  this.adminApi.getUsers().subscribe({
    next: (data) => {
      console.log('¡Datos recibidos del backend!', data); // <--- AÑADE ESTO
      this.users = data;
    },
    error: (err) => {
      console.error('El backend dio error:', err); // <--- AÑADE ESTO
      this.toast.error('Error al cargar la lista');
    }
  });
}

resetPassword(id: number) {
  // 1. Confirmación de seguridad para no resetear por error
  if (confirm('⚠️ ¿Estás seguro de que quieres generar una nueva contraseña para este usuario?')) {
    
    this.adminApi.resetPassword(id).subscribe({
      next: (res) => {
        // 2. Aquí capturamos 'password_temporal' que viene del JSON de tu backend
        const pass = res.password_temporal;

        // 3. Mostramos el Toast con la clave. 
        // TIP: Le damos un tiempo extendido (10000ms = 10 seg) para que de tiempo a copiarla.
        this.toast.success(`¡Éxito! Nueva clave temporal: ${pass}`, 10000);
        
        // 4. Refrescamos la lista por si hubo cambios de estado en la DB
        this.loadUsers(); 
      },
      error: (err) => {
        this.toast.error('No se pudo resetear la contraseña. Revisa la conexión.');
        console.error('Error en el reset:', err);
      }
    });
  }
}

  crearUsuario() {
    if (this.newUserForm.invalid) return;

    const formValues = this.newUserForm.value;
    const payload = {
      email: formValues.email!,
      password: formValues.password!,
      nombre: formValues.nombre!,
      roles: [formValues.role!] // Formato array para Symfony
    };

    this.adminApi.createUser(payload).subscribe({
      next: () => {
        this.toast.success('¡Usuario creado correctamente!');
        this.newUserForm.reset({ role: 'ROLE_USER' });
        this.loadUsers(); 
      },
      error: (err) => {
        this.toast.error('Error al crear el usuario');
        console.error(err);
      }
    });
  }
}