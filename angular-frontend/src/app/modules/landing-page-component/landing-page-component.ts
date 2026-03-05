import { Component } from '@angular/core';
import { RouterModule } from '@angular/router'; // Añadimos esto (Necesario para usar routerLink)
import { PageTitleComponent } from '../../shared/components/page-title/page-title';

@Component({
  selector: 'app-landing-page-component',
  imports: [RouterModule, PageTitleComponent],
  templateUrl: './landing-page-component.html',
  styleUrl: './landing-page-component.css'
})
export class LandingPageComponent {

}
