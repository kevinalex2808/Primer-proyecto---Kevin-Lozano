import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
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
  public readonly store = inject(AuthStore);
  private adminApi = inject(AdminUsersApiService);
  private toast = inject(ToastService);
  private router = inject(Router);
  
  users: AdminUser[] = [];

  newUserForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    nombre: new FormControl('', [Validators.required]),
    role: new FormControl('ROLE_USER', [Validators.required])
  });

  logout() {
    this.store.clearSession();
    this.router.navigateByUrl('/');
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.adminApi.getUsers().subscribe({
      next: (data) => {
        this.users = data;
      },
      error: () => {
        this.toast.error('Error al cargar la lista');
      }
    });
  }

  resetPassword(id: number) {
    if (confirm('⚠️ ¿Estás seguro de que quieres generar una nueva contraseña para este usuario?')) {
      this.adminApi.resetPassword(id).subscribe({
        next: (res) => {
          const pass = res.password_temporal;
          this.toast.success(`¡Éxito! Nueva clave temporal: ${pass}`, 10000);
          this.loadUsers(); 
        },
        error: () => {
          this.toast.error('No se pudo resetear la contraseña.');
        }
      });
    }
  }

  // <--- NUEVA FUNCIÓN DE ELIMINAR USUARIO --->
  eliminarUsuario(id: number) {
    if (confirm('⚠️ ¡CUIDADO! ¿Estás seguro de que quieres eliminar a este usuario permanentemente?')) {
      this.adminApi.deleteUser(id).subscribe({
        next: () => {
          this.toast.success('Usuario eliminado correctamente');
          this.loadUsers(); // Refrescamos la tabla al instante
        },
        error: (err: any) => {
          this.toast.error('Error al eliminar el usuario');
          console.error(err);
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
      roles: [formValues.role!]
    };

    this.adminApi.createUser(payload).subscribe({
      next: () => {
        this.toast.success('¡Usuario creado correctamente!');
        this.newUserForm.reset({ role: 'ROLE_USER' });
        this.loadUsers(); 
      },
      error: () => {
        this.toast.error('Error al crear el usuario');
      }
    });
  }
}