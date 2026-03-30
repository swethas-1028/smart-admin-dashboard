import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router } from '@angular/router';

import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => authGuard(...guardParameters));
  let navigateSpy: jasmine.Spy;

  beforeEach(() => {
    navigateSpy = jasmine.createSpy('navigate').and.resolveTo(true);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            isLoggedIn: () => true,
          },
        },
        {
          provide: Router,
          useValue: {
            navigate: navigateSpy,
          },
        },
      ],
    });
  });

  it('should allow navigation for authenticated users', () => {
    expect(executeGuard({} as never, {} as never)).toBeTrue();
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should redirect unauthenticated users to the login route', () => {
    TestBed.overrideProvider(AuthService, {
      useValue: {
        isLoggedIn: () => false,
      },
    });

    expect(executeGuard({} as never, {} as never)).toBeFalse();
    expect(navigateSpy).toHaveBeenCalledWith(['/auth/login']);
  });
});
