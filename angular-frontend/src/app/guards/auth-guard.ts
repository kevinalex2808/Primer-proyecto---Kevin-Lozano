import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from '../shared/services/auth-store';
import { ToastService } from '../shared/services/toast';

export const authGuard: CanActivateFn = () => {
  const store = inject(AuthStore);
  const router = inject(Router);
  const toast = inject(ToastService);

  // Si hay sesión (hay token)... pasas
  if (store.isLoggedIn()) {
    return true;
  }

  // Si no hay sesión... ¡al login!
  toast.info('Inicia sesión para continuar');
  return router.createUrlTree(['/login']);
};
