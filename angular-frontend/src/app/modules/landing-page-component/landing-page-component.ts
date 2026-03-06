import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router'; 
import { CommonModule } from '@angular/common'; // 👈 Necesario para usar *ngIf
import { PageTitleComponent } from '../../shared/components/page-title/page-title';
import { AuthService } from '../../shared/services/auth-service'; // 👈 Importamos tu servicio

@Component({
  selector: 'app-landing-page-component',
  standalone: true,
  // Añadimos CommonModule aquí abajo
  imports: [RouterModule, PageTitleComponent, CommonModule], 
  templateUrl: './landing-page-component.html',
  styleUrl: './landing-page-component.css'
})
export class LandingPageComponent {
  // Inyectamos el servicio de autenticación
  private auth = inject(AuthService);

  // Esta función nos dirá en el HTML si el usuario está dentro o fuera
  isLoggedIn(): boolean {
    return !!this.auth.getToken();
  }
}