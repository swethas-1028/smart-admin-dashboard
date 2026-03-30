import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should store a token for valid credentials', () => {
    expect(service.login('admin', 'admin')).toBeTrue();
    expect(service.getToken()).toBe('dummy-token');
    expect(service.isLoggedIn()).toBeTrue();
  });

  it('should reject invalid credentials', () => {
    expect(service.login('user', 'wrong-password')).toBeFalse();
    expect(service.getToken()).toBeNull();
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should remove the token on logout', () => {
    service.login('admin', 'admin');

    service.logout();

    expect(service.getToken()).toBeNull();
    expect(service.isLoggedIn()).toBeFalse();
  });
});
