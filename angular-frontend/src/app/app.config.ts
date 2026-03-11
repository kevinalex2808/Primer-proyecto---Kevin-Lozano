import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

// 👇 1. Añadimos 'withInterceptors' a esta importación que ya tenías
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http'; 

import { routes } from './app.routes';
import { authInterceptor } from './shared/intercerptor/auth-interceptor';

// 👇 2. Importamos a nuestro "portero automático" (el interceptor)


export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), 
    provideRouter(routes),
    // 👇 3. Enchufamos el interceptor aquí dentro
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor]) 
    ), 
  ]
};