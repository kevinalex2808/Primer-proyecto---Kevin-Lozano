import { Component, inject, HostListener, OnInit } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthStore } from '../../services/auth-store';
import { NotificationService } from '../../services/notification.service'; 

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html'
})
export class NavbarComponent implements OnInit {
  // Inyectamos nuestros servicios globales
  public readonly store = inject(AuthStore);
  public readonly notifService = inject(NotificationService); 
  private readonly router = inject(Router); 

  // Variables para controlar qué menús están abiertos o cerrados
  public isMenuOpen = false; // Menú móvil (hamburguesa)
  public showNotifications = false; // Panel de notificaciones
  public isDarkMode = false; // Estado del modo oscuro
  public isProfileMenuOpen = false; // Menú del avatar del usuario

  // Función que se ejecuta automáticamente al cargar el componente
  ngOnInit() {
    // Revisamos si el navegador ya estaba en modo oscuro y actualizamos el botón
    this.isDarkMode = document.documentElement.classList.contains('dark');
    
    // 👇 SOLUCIÓN A LA "AMNESIA" DE F5:
    // Si recargamos la página (F5), Angular pierde la foto en memoria.
    // Esto fuerza a preguntar al Backend quién es el usuario para recuperar su foto.
    if (this.store.isLoggedIn()) {
      this.store.loadMe().subscribe();
    }
  }

  // Obtenemos el historial de notificaciones desde el servicio
  get notificaciones() {
    return this.notifService.historial();
  }

  // Filtramos cuántas notificaciones no se han leído para mostrar el globito rojo
  get unreadCount() {
    return this.notificaciones.filter(n => !n.leida).length;
  }

  // Función para evitar que la página haga scroll detrás del menú móvil cuando está abierto
  private toggleBodyScroll(disable: boolean) {
    if (disable) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  // Abre y cierra el menú hamburguesa (móviles)
  toggleMenu() { 
    this.isMenuOpen = !this.isMenuOpen; 
    // Si abro el menú, cierro las notificaciones para que no se pisen
    if (this.isMenuOpen) this.showNotifications = false;
    this.toggleBodyScroll(this.isMenuOpen);
  }

  // Cierra el menú hamburguesa y reactiva el scroll
  closeMenu() { 
    this.isMenuOpen = false; 
    this.toggleBodyScroll(false);
  }

  // Cambia entre modo claro y oscuro añadiendo o quitando la clase 'dark' al HTML
  toggleDarkMode() {
    const htmlTag = document.documentElement;
    if (htmlTag.classList.contains('dark')) {
      htmlTag.classList.remove('dark');
      localStorage.setItem('tema_app', 'light');
      this.isDarkMode = false;
    } else {
      htmlTag.classList.add('dark');
      localStorage.setItem('tema_app', 'dark');
      this.isDarkMode = true;
    }
  }

  // Abre y cierra el panel de notificaciones
  toggleNotifications() { 
    this.showNotifications = !this.showNotifications; 
    
    if (this.showNotifications) {
      this.isProfileMenuOpen = false; // Cierra el menú del perfil si estaba abierto
      this.isMenuOpen = false; // Cierra el menú móvil si estaba abierto
    }
    
    // Si estamos en móvil, bloqueamos el scroll del fondo
    if (window.innerWidth < 768) {
      this.toggleBodyScroll(this.showNotifications);
    }
  }

  marcarComoLeidas() {
    this.notifService.marcarTodasComoLeidas();
  }

  borrarTodas() {
    this.notifService.limpiarHistorial();
    this.showNotifications = false;
    this.toggleBodyScroll(false); 
  }

  // Abre y cierra el menú del avatar (Mi Perfil, Cerrar sesión)
  toggleProfileMenu() {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
    if (this.isProfileMenuOpen) this.showNotifications = false;
  }

  closeProfileMenu() {
    this.isProfileMenuOpen = false;
  }

  // Función para cerrar sesión: limpia el store, redirige al login y reactiva el scroll
  logout() {
    this.closeMenu();
    this.closeProfileMenu(); 
    this.showNotifications = false;
    this.toggleBodyScroll(false); 
    
    this.router.navigate(['/']).then(() => {
      this.store.clearSession(); // Borramos el token del navegador
      console.log('Sesión cerrada con éxito.');
    });
  }

  // HostListener escucha clics en toda la pantalla. 
  // Nos sirve para cerrar menús si el usuario hace clic fuera de ellos.
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    
    // Si el clic NO fue dentro del contenedor de notificaciones, lo cerramos
    if (!target.closest('.notif-container') && this.showNotifications) {
      this.showNotifications = false;
      if (window.innerWidth < 768) this.toggleBodyScroll(false); 
    }
    
    // Si el clic NO fue dentro del menú del perfil, lo cerramos
    if (!target.closest('.profile-menu-container') && this.isProfileMenuOpen) {
      this.isProfileMenuOpen = false;
    }
  }
}