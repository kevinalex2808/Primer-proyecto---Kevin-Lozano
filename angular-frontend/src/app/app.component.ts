import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header'; 
import { ToastComponent } from './shared/components/toast/toast'; 

// 👇 1. IMPORTAMOS LA MEMORIA DE LA SESIÓN
import { AuthStore } from './shared/services/auth-store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, ToastComponent],
  template: `
    <app-header></app-header>

    <app-toast-container></app-toast-container>

    <main>
      <router-outlet></router-outlet>
    </main>
  `,
})
export class AppComponent {
  
  // 👇 2. AL ARRANCAR LA APP, COMPROBAMOS SI HAY ALGUIEN LOGUEADO
  constructor(private readonly authStore: AuthStore) {
    if (this.authStore.token()) {
      this.authStore.loadMe().subscribe({
        // Si el token expiró o falla, hacemos limpieza
        error: () => this.authStore.clearSession(),
      });
    }
  }

}