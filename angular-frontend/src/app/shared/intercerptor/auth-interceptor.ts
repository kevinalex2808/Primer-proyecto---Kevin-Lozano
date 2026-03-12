import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from '../services/toast';
import { AuthStore } from '../services/auth-store';


export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const router = inject(Router);
  const store = inject(AuthStore);
  const toastService = inject(ToastService);

  // 1. Primero, le añadimos el token a la petición si el usuario está logueado
  const token = store.token();
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // 2. Luego, enviamos la petición y nos quedamos "vigilando" si hay un error 401
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si el servidor dice "No autorizado" (Token expirado o inválido)
      if (error.status === 401) {
        console.warn('Token expirado. Cerrando sesión...');
        
        // Vaciamos el store
        store.clearSession();
        
        // Mostramos el mensaje (Si tu método se llama distinto, por ejemplo .show(), cámbialo aquí)
        toastService.error('Tu sesión ha expirado, vuelve a conectarte'); 
        
        // Patada a la pantalla de login
        router.navigate(['/']);
      }
      
      return throwError(() => error);
    })
  );
};