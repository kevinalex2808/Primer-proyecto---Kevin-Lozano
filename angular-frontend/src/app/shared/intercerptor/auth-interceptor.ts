import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // 1. Buscamos si tenemos un token guardado en la caja fuerte del navegador
  const token = localStorage.getItem('token');
  
  // 2. Si hay token y la petición aún no tiene la cabecera 'Authorization'
  if (token && !req.headers.has('Authorization')) {
    // 3. Clonamos la petición y le pegamos el token como un sello de "Bearer"
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  
  // 4. Dejamos que la petición siga su camino hacia Symfony
  return next(req);
};