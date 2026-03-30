import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly notificationService = inject(NotificationService);

  readonly isSubmitting = signal(false);

  readonly loginForm = this.formBuilder.nonNullable.group({
    username: ['admin', [Validators.required, Validators.minLength(3)]],
    password: ['admin', [Validators.required, Validators.minLength(4)]],
  });

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    const { username, password } = this.loginForm.getRawValue();

    this.auth.login(username, password).subscribe({
      next: (success) => {
        this.isSubmitting.set(false);

        if (success) {
          this.notificationService.show('Login successful. Welcome back.', 'success');
          void this.router.navigate(['/dashboard']);
          return;
        }

        this.notificationService.show('Invalid credentials. Try the demo account.', 'error');
      },
      error: () => {
        this.isSubmitting.set(false);
        this.notificationService.show('Login failed due to an unexpected error.', 'error');
      },
    });
  }

  protected hasControlError(controlName: 'username' | 'password', errorKey: string): boolean {
    const control = this.loginForm.get(controlName);
    return !!control && control.touched && control.hasError(errorKey);
  }
}
