import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { NavbarComponent } from './navbar'; 
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing'; // 👈 IMPORTAMOS LA HERRAMIENTA OFICIAL
import { By } from '@angular/platform-browser';
import { AuthStore } from '../../services/auth-store';
import { NotificationService } from '../../services/notification.service';
import { of } from 'rxjs';

fdescribe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;
  
  // Vamos a usar el router de verdad, así que lo guardamos en una variable para poder espiarlo
  let router: Router; 
  let mockAuthStore: any;
  let mockNotifService: any;

  beforeEach(waitForAsync(() => {
    // Simulamos el AuthStore (Sesión)
    mockAuthStore = {
      token: jasmine.createSpy('token').and.returnValue('token-falso'),
      isAdmin: jasmine.createSpy('isAdmin').and.returnValue(false),
      user: jasmine.createSpy('user').and.returnValue({ email: 'test@test.com' }),
      clearSession: jasmine.createSpy('clearSession'),
      loadMe: jasmine.createSpy('loadMe').and.returnValue(of({})) 
    };

    // Simulamos el NotificationService (Buzón)
    mockNotifService = {
      historial: jasmine.createSpy('historial').and.returnValue([]),
      marcarTodasComoLeidas: jasmine.createSpy('marcarTodasComoLeidas'),
      limpiarHistorial: jasmine.createSpy('limpiarHistorial')
    };

    TestBed.configureTestingModule({
      // 👇 Usamos RouterTestingModule para que Angular maneje todos los enlaces sin quejarse
      imports: [NavbarComponent, RouterTestingModule.withRoutes([])], 
      providers: [
        { provide: AuthStore, useValue: mockAuthStore },
        { provide: NotificationService, useValue: mockNotifService }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    
    // Obtenemos el Router oficial que inyectó RouterTestingModule
    router = TestBed.inject(Router);
    // Le ponemos un espía a la función navigate para ver a dónde nos manda
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));

    fixture.detectChanges();
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('NO debe mostrar el enlace "Panel Admin" si NO es administrador', () => {
    mockAuthStore.isAdmin.and.returnValue(false);
    fixture.detectChanges(); 

    const adminLink = fixture.debugElement.query(By.css('a[routerLink="/admin"]'));
    expect(adminLink).toBeNull(); 
  });

  it('SÍ debe mostrar el enlace "Panel Admin" si ES administrador', () => {
    mockAuthStore.isAdmin.and.returnValue(true);
    fixture.detectChanges(); 

    const adminLink = fixture.debugElement.query(By.css('a[routerLink="/admin"]'));
    expect(adminLink).toBeTruthy(); 
  });

  it('debería navegar a "/" y limpiar la sesión al hacer logout', async () => {
    component.logout();

    // Comprobamos usando nuestra variable "router" que tiene el espía
    expect(router.navigate).toHaveBeenCalledWith(['/']);
    
    await fixture.whenStable();
    
    expect(mockAuthStore.clearSession).toHaveBeenCalled();
  });
});