import { Routes } from '@angular/router';
import { LandingPageComponent } from './modules/landing-page-component/landing-page-component';
import { TasksPageComponent } from './modules/tasks-page-component/tasks-page-component';
import { LoginComponent } from './modules/auth/login-component/login-component';
import { RegisterComponent } from './modules/auth/register-component/register-component';
import { PerfilComponent } from './pages/perfil/perfil';
import { AdminDashboardComponent } from './modules/admin/dashboard-component'; // Importamos la nueva Sala VIP (ajusta la ruta con el truco si VS Code se queja)

// 👇 3. Importamos a nuestros dos seguratas (ajusta la ruta con el truco si VS Code se queja)
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  { path: '', component: LandingPageComponent },
  { path: 'tasks', component: TasksPageComponent, canActivate: [authGuard] },//¡Puerta protegida! Solo pasas si tienes sesión (authGuard)
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'admin', component: AdminDashboardComponent, canActivate: [authGuard, adminGuard] }, //¡Puerta VIP! Solo pasas si tienes sesión Y además eres jefe (adminGuard)
  { path: 'perfil', component: PerfilComponent }
];