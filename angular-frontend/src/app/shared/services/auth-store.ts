import { Injectable, computed, signal } from '@angular/core';
import { AuthenticatedUser } from '../interfaces/auth';
import { AuthService } from './auth-service';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly storageKey = 'token';

  // "Signals": Variables reactivas que avisan a la app cuando cambian
  readonly token = signal<string | null>(null);
  readonly user = signal<AuthenticatedUser | null>(null);

  // "Computed": Variables calculadas automáticamente
  readonly isLoggedIn = computed(() => !!this.token()); // ¿Hay token? -> True
  readonly isAdmin = computed(() => this.user()?.roles?.includes('ROLE_ADMIN') ?? false);

  constructor(private readonly authApi: AuthService) {
    // Al arrancar, miramos si había un token guardado de antes en el navegador
    const fromStorage = localStorage.getItem(this.storageKey);
    if (fromStorage) this.token.set(fromStorage);
  }

  // Guarda el token al hacer login
  setSession(token: string): void {
    this.token.set(token);
    localStorage.setItem(this.storageKey, token);
  }

  // Guarda los datos del usuario (email, roles...)
  setUser(user: AuthenticatedUser | null): void {
    this.user.set(user);
  }

  // Borra todo al hacer logout
  clearSession(): void {
    this.token.set(null);
    this.user.set(null);
    localStorage.removeItem(this.storageKey);
  }

  // Va al backend a preguntar "¿Quién soy?" y guarda el resultado
  loadMe() {
    return this.authApi.me().pipe(tap((u) => this.user.set(u)));
  }
}