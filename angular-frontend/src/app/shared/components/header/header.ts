import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-header',
  standalone: true,
  // Importamos CommonModule para el *ngIf y RouterLink para los enlaces
  imports: [CommonModule, RouterLink, RouterLinkActive],
    templateUrl: './header.html', 
  styleUrl: './header.css' // Nos aseguramos de que el archivo .css exista (aunque esté vacío)

})
export class HeaderComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  // Método para saber si mostrar "Entrar" o "Cerrar Sesión"
  isLoggedIn(): boolean {
    return !!this.auth.getToken();
  }

  // Método para salir de la app
  onLogout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}