import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';

import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should attach the bearer token when one exists', () => {
    localStorage.setItem('token', 'dummy-token');

    const request = new HttpRequest('GET', '/api/dashboard');
    const next = jasmine.createSpy('next').and.callFake((forwardedReq: HttpRequest<unknown>) => {
      expect(forwardedReq.headers.get('Authorization')).toBe('Bearer dummy-token');
      return forwardedReq;
    });

    interceptor(request, next);

    expect(next).toHaveBeenCalled();
  });

  it('should pass the request through unchanged when no token exists', () => {
    localStorage.removeItem('token');

    const request = new HttpRequest('GET', '/api/dashboard');
    const next = jasmine.createSpy('next').and.callFake((forwardedReq: HttpRequest<unknown>) => {
      expect(forwardedReq.headers.has('Authorization')).toBeFalse();
      return forwardedReq;
    });

    interceptor(request, next);

    expect(next).toHaveBeenCalledWith(request);
  });
});
