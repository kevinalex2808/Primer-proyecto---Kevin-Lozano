import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router'; 
import { CommonModule } from '@angular/common';
import { AuthService } from '../../shared/services/auth-service';

@Component({
  selector: 'app-landing-page-component',
  standalone: true,
  // Limpiamos PageTitleComponent para quitar el Warning NG8113
  imports: [RouterModule, CommonModule], 
  templateUrl: './landing-page-component.html',
  styleUrl: './landing-page-component.css'
})
export class LandingPageComponent {
  private auth = inject(AuthService);

  isLoggedIn(): boolean {
    return !!this.auth.getToken();
  }
}