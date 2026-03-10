import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header'; 
import { ToastComponent } from './shared/components/toast/toast'; 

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
export class AppComponent {}