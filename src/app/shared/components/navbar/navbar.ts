import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly currentUser = this.authService.currentUser;
  protected readonly userInitials = () =>
    this.currentUser()?.username.slice(0, 2).toUpperCase() ?? 'SA';

  logout(): void {
    this.authService.logout();
    void this.router.navigate(['/auth/login']);
  }
}
