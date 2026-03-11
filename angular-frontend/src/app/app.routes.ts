import { Routes } from '@angular/router';
import { LandingPageComponent } from './modules/landing-page-component/landing-page-component';
import { TasksPageComponent } from './modules/tasks-page-component/tasks-page-component';
// 1. Importamos los nuevos componentes de Auth
import { LoginComponent } from './modules/auth/login-component/login-component';
import { RegisterComponent } from './modules/auth/register-component/register-component';

// 👇 2. Importamos la nueva Sala VIP (ajusta la ruta con el truco si VS Code se queja)
import { AdminDashboardComponent } from './modules/admin/dashboard-component';

// 👇 3. Importamos a nuestros dos seguratas (ajusta la ruta con el truco si VS Code se queja)
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  { path: '', component: LandingPageComponent },
  
  // 👇 4. ¡Puerta protegida! Solo pasas si tienes sesión (authGuard)
  { path: 'tasks', component: TasksPageComponent, canActivate: [authGuard] },
  
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // 👇 5. ¡Puerta VIP! Solo pasas si tienes sesión Y además eres jefe (adminGuard)
  { path: 'admin', component: AdminDashboardComponent, canActivate: [authGuard, adminGuard] }
];