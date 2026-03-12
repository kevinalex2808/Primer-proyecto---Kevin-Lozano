import { Component, HostListener, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/components/toast/toast'; 
import { NavbarComponent } from './shared/components/navbar/navbar'; 
import { ToastService } from './shared/services/toast'; 

import { AuthStore } from './shared/services/auth-store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent, NavbarComponent],
template: `
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
    
    <app-navbar></app-navbar>

    <app-toast-container></app-toast-container>

    <main>
      <router-outlet></router-outlet>
    </main>

  </div>
`,
})
export class AppComponent {
  
  // Inyectamos el router y el servicio de notificaciones
  private router = inject(Router);
  private toast = inject(ToastService);
  
  private temporizador: any;
  
  // 💡 Tiempo oficial de inactividad: 15 minutos (15 * 60 * 1000 milisegundos)
  private readonly TIEMPO_MAXIMO = 15 * 60 * 1000; 

  // 👇 1. AL ARRANCAR LA APP
  constructor(private readonly authStore: AuthStore) {
    if (this.authStore.token()) {
      this.authStore.loadMe().subscribe({
        // Si el token expiró en el servidor, limpiamos sesión local
        error: () => this.authStore.clearSession(),
      });
    }

    // Arrancamos el vigilante
    this.reiniciarTemporizador();
  }

  // 👇 2. LOS DETECTIVES SILENCIOSOS
  @HostListener('window:mousemove')
  @HostListener('window:keydown')
  @HostListener('window:click')
  reiniciarTemporizador() {
    // Si no hay sesión, no hacemos nada
    if (!this.authStore.token()) return; 

    // Cancelamos la cuenta atrás anterior
    if (this.temporizador) {
      clearTimeout(this.temporizador);
    }

    // Iniciamos la nueva cuenta atrás de 15 minutos en silencio
    this.temporizador = setTimeout(() => {
      this.cerrarSesionPorInactividad();
    }, this.TIEMPO_MAXIMO); 
  }

  // 👇 3. LA GUILLOTINA
  private cerrarSesionPorInactividad() {
    this.authStore.clearSession(); // Borramos sesión local
    this.toast.warning('⏳ Tu sesión ha expirado por inactividad. Vuelve a iniciar sesión.'); 
    this.router.navigate(['/']); // Redirigimos a la portada
  }

}