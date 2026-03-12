import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from '../shared/services/auth-store';
import { ToastService } from '../shared/services/toast'; // Verifica que la ruta del toast sea correcta
import { catchError, map, of } from 'rxjs';

export const adminGuard: CanActivateFn = () => {
  const store = inject(AuthStore);
  const router = inject(Router);
  const toast = inject(ToastService);

  // 1. Si no hay ni token, a la calle (al login)
  if (!store.token()) {
    toast.info('Inicia sesión para continuar');
    return router.createUrlTree(['/login']);
  }

  // 2. Si ya sabemos que user es, miramos si eres Admin
  if (store.user()) {
    if (store.isAdmin()) return true; // ¡Pasa a la zona VIP!
    
    // Si somos un usuario normal intentando colarte...
    toast.error('No tienes permisos de administrador');
    return router.createUrlTree(['/tasks']);
  }

  // 3. Si recargamos la página y aún está cargando quienes somos, esperamos a Symfony
  return store.loadMe().pipe(
    map(() => {
      if (store.isAdmin()) return true;
      toast.error('No tienes permisos de administrador');
      return router.createUrlTree(['/tasks']);
    }),
    catchError(() => {
      toast.error('No se pudo verificar tus permisos');
      return of(router.createUrlTree(['/tasks']));
    })
  );
};