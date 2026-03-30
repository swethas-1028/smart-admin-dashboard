import { TestBed } from '@angular/core/testing';

import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a user', () => {
    service.addUser({
      name: 'Test User',
      email: 'test@smartadmin.io',
      role: 'Support',
      status: 'Invited',
      lastActive: 'Just now',
    });

    expect(service.users()[0].email).toBe('test@smartadmin.io');
  });
});
