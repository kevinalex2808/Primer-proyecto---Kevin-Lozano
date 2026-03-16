import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthStore } from '../../shared/services/auth-store';
import { ToastService } from '../../shared/services/toast';
import { AdminUser, AdminUsersApiService } from '../../shared/services/admin-users.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './dashboard-component.html' 
})
export class AdminDashboardComponent implements OnInit {
  public readonly store = inject(AuthStore);
  private adminApi = inject(AdminUsersApiService);
  private toast = inject(ToastService);
  private router = inject(Router);
  
  users: AdminUser[] = [];

  // 👇 1. AÑADIMOS 'apellidos' AL FORMULARIO
  newUserForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    nombre: new FormControl('', [Validators.required]),
    apellidos: new FormControl('', [Validators.required]), // 👈 Nuevo campo requerido
    role: new FormControl('ROLE_USER', [Validators.required])
  });

  searchTerm: string = '';

  // 👇 2. ACTUALIZAMOS EL FILTRO PARA QUE BUSQUE TAMBIÉN POR APELLIDOS
  get filteredUsers() {
    if (!this.searchTerm) return this.users; 
    
    const term = this.searchTerm.toLowerCase();
    return this.users.filter(u => 
      u.email.toLowerCase().includes(term) || 
      (u.nombre && u.nombre.toLowerCase().includes(term)) ||
      (u.apellidos && u.apellidos.toLowerCase().includes(term)) || // 👈 Ahora busca por apellidos
      (u.roles.includes('ROLE_ADMIN') ? 'admin' : 'usuario').includes(term)
    );
  }

  logout() {
    this.store.clearSession();
    this.router.navigateByUrl('/');
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.adminApi.getUsers().subscribe({
      next: (data) => this.users = data,
      error: () => this.toast.error('Error al cargar la lista')
    });
  }

  resetPassword(user: AdminUser) {
    if (confirm(`⚠️ ¿Generar una nueva contraseña para ${user.email}?`)) {
      this.adminApi.resetPassword(user.id).subscribe({
        next: (res) => {
          const pass = res.password_temporal;
          this.copiarAlPortapapeles(pass, user.email);
          this.loadUsers(); 
        },
        error: () => this.toast.error('No se pudo resetear la contraseña.')
      });
    }
  }

  private async copiarAlPortapapeles(texto: string, email: string) {
    try {
      await navigator.clipboard.writeText(texto);
      this.toast.success(`🔑 Copiada clave de ${email}: ${texto}`, 10000);
      console.log('✅ Copiado con API moderna');
    } catch (err) {
      console.warn('⚠️ Usando plan B para copiar...');
      const textArea = document.createElement('textarea');
      textArea.value = texto;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      textArea.style.top = '0';
      
      document.body.appendChild(textArea);
      textArea.select();
      
      try {
        document.execCommand('copy');
        this.toast.success(`🔑 Copiada clave de ${email}: ${texto}`, 10000);
      } catch (fallbackErr) {
        this.toast.error(`La clave es: ${texto} (cópiala a mano)`, 15000);
      } finally {
        document.body.removeChild(textArea);
      }
    }
  }

  eliminarUsuario(id: number) {
    if (confirm('⚠️ ¡CUIDADO! ¿Estás seguro de que quieres eliminar a este usuario permanentemente?')) {
      this.adminApi.deleteUser(id).subscribe({
        next: () => {
          this.toast.success('Usuario eliminado correctamente');
          this.loadUsers();
        },
        error: () => this.toast.error('Error al eliminar el usuario')
      });
    }
  }

  crearUsuario() {
    if (this.newUserForm.invalid) return;

    // 👇 3. AÑADIMOS LOS APELLIDOS AL PAYLOAD QUE SE ENVÍA A SYMFONY
    const payload = {
      email: this.newUserForm.value.email!,
      password: this.newUserForm.value.password!,
      nombre: this.newUserForm.value.nombre!,
      apellidos: this.newUserForm.value.apellidos!, // 👈 Se envía al backend
      roles: [this.newUserForm.value.role!]
    };

    this.adminApi.createUser(payload).subscribe({
      next: () => {
        this.toast.success('¡Usuario creado correctamente!');
        this.newUserForm.reset({ role: 'ROLE_USER' });
        this.loadUsers(); 
      },
      error: () => this.toast.error('Error al crear el usuario')
    });
  }
}