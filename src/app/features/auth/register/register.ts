import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import type { UserRole } from '../../../core/services/user.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  readonly isSubmitting = signal(false);
  readonly roles: UserRole[] = ['Manager', 'Analyst', 'Support'];

  readonly registerForm = this.formBuilder.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    role: ['Analyst' as UserRole, Validators.required],
  });

  register(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    this.authService.register(this.registerForm.getRawValue()).subscribe({
      next: (result) => {
        this.isSubmitting.set(false);

        if (result.success) {
          this.notificationService.show(
            'Account created successfully. You can sign in now.',
            'success',
          );
          void this.router.navigate(['/auth/login']);
          return;
        }

        this.notificationService.show(
          result.reason ?? 'Unable to create account.',
          'error',
        );
      },
      error: () => {
        this.isSubmitting.set(false);
        this.notificationService.show('Unable to create account.', 'error');
      },
    });
  }

  protected hasControlError(
    controlName: 'username' | 'email' | 'password',
    errorKey: string,
  ): boolean {
    const control = this.registerForm.get(controlName);
    return !!control && control.touched && control.hasError(errorKey);
  }
}
