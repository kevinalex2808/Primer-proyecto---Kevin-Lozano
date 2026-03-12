import { Component, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router'; // Inyectamos Router
import { AuthStore } from '../../services/auth-store';
import { NotificationService } from '../../services/notification.service'; 

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html'
})
export class NavbarComponent {
  public readonly store = inject(AuthStore);
  public readonly notifService = inject(NotificationService); 
  private readonly router = inject(Router); // 👈 Inyección del Router confirmada

  public isMenuOpen = false;
  isDarkMode = false;
  showNotifications = false;
  
  get notificaciones() {
    return this.notifService.historial();
  }

  get unreadCount() {
    return this.notificaciones.filter(n => !n.leida).length;
  }

  // --- ACCIONES ---

  toggleMenu() { this.isMenuOpen = !this.isMenuOpen; }
  closeMenu() { this.isMenuOpen = false; }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    document.documentElement.classList.toggle('dark', this.isDarkMode);
  }

  toggleNotifications() { 
    this.showNotifications = !this.showNotifications; 
  }

  marcarComoLeidas() {
    this.notifService.marcarTodasComoLeidas();
  }

  borrarTodas() {
    this.notifService.limpiarHistorial();
    this.showNotifications = false;
  }

  // 👇 FUNCIÓN LOGOUT REPARADA
  logout() {
    // 1. Cerramos el menú visualmente
    this.closeMenu();
    
    // 2. Navegamos PRIMERO a la raíz. 
    // Usamos .then() para asegurar que la sesión se limpie SOLO cuando la navegación haya arrancado.
    this.router.navigate(['/']).then(() => {
      this.store.clearSession();
      console.log('Navegación completada y sesión cerrada con éxito.');
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.notif-container') && this.showNotifications) {
      this.showNotifications = false;
    }
  }
}