import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
// 1. Importamos la herramienta para hacer peticiones HTTP
import { provideHttpClient, withFetch } from '@angular/common/http'; 

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), 
    provideRouter(routes),
    // 2. La añadimos a la lista de proveedores globales
    // Habilita las peticiones HTTP
    provideHttpClient(withFetch()), 
  ]
};