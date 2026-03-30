import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService, type AdminUser, type UserRole, type UserStatus } from '../../../core/services/user.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-user-list',
  imports: [ReactiveFormsModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList {
  private readonly userService = inject(UserService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly notificationService = inject(NotificationService);

  readonly users = this.userService.users;
  readonly search = signal('');
  readonly sortBy = signal<'name' | 'role' | 'status'>('name');
  readonly currentPage = signal(1);
  readonly pageSize = 4;
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly pendingDeleteUser = signal<AdminUser | null>(null);
  readonly roles: UserRole[] = ['Admin', 'Manager', 'Analyst', 'Support'];
  readonly statuses: UserStatus[] = ['Active', 'Invited', 'Suspended'];

  readonly filteredUsers = computed(() => {
    const query = this.search().trim().toLowerCase();
    const sortedUsers = [...this.users()].sort((left, right) =>
      left[this.sortBy()].localeCompare(right[this.sortBy()]),
    );

    return sortedUsers.filter((user) =>
      [user.name, user.email, user.role, user.status].some((field) =>
        field.toLowerCase().includes(query),
      ),
    );
  });
  readonly paginatedUsers = computed(() => {
    const page = this.currentPage();
    const start = (page - 1) * this.pageSize;
    return this.filteredUsers().slice(start, start + this.pageSize);
  });
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize)),
  );

  readonly userForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['Analyst' as UserRole, Validators.required],
    status: ['Active' as UserStatus, Validators.required],
  });

  editingUserId: number | null = null;

  constructor() {
    this.loadUsers();
  }

  saveUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);

    const formValue = this.userForm.getRawValue();
    const payload = {
      name: formValue.name.trim(),
      email: formValue.email.trim(),
      role: formValue.role,
      status: formValue.status,
      lastActive: formValue.status === 'Invited' ? 'Pending setup' : 'Just now',
    };

    if (this.editingUserId !== null) {
      this.userService.updateUser({ id: this.editingUserId, ...payload }).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.notificationService.show('User updated successfully.', 'success');
          this.resetForm();
        },
        error: () => {
          this.isSaving.set(false);
          this.notificationService.show('Unable to update the user.', 'error');
        },
      });
    } else {
      this.userService.addUser(payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.notificationService.show('User created successfully.', 'success');
          this.resetForm();
        },
        error: () => {
          this.isSaving.set(false);
          this.notificationService.show('Unable to create the user.', 'error');
        },
      });
    }
  }

  editUser(user: AdminUser): void {
    this.editingUserId = user.id;
    this.userForm.setValue({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
  }

  requestDelete(user: AdminUser): void {
    this.pendingDeleteUser.set(user);
  }

  confirmDelete(): void {
    const user = this.pendingDeleteUser();

    if (!user) {
      return;
    }

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.pendingDeleteUser.set(null);
        if (this.editingUserId === user.id) {
          this.resetForm();
        }
        this.notificationService.show('User deleted successfully.', 'success');
      },
      error: () => {
        this.pendingDeleteUser.set(null);
        this.notificationService.show('Unable to delete the user.', 'error');
      },
    });
  }

  cancelDelete(): void {
    this.pendingDeleteUser.set(null);
  }

  resetForm(): void {
    this.editingUserId = null;
    this.userForm.reset(this.createEmptyForm());
  }

  changeSort(sortBy: 'name' | 'role' | 'status'): void {
    this.sortBy.set(sortBy);
    this.currentPage.set(1);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(1, page - 1));
  }

  nextPage(): void {
    this.currentPage.update((page) => Math.min(this.totalPages(), page + 1));
  }

  protected hasControlError(controlName: 'name' | 'email', errorKey: string): boolean {
    const control = this.userForm.get(controlName);
    return !!control && control.touched && control.hasError(errorKey);
  }

  private createEmptyForm(): {
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
  } {
    return {
      name: '',
      email: '',
      role: 'Analyst',
      status: 'Active',
    };
  }

  private loadUsers(): void {
    this.isLoading.set(true);
    this.userService.getUsers().subscribe({
      next: () => {
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.notificationService.show('Failed to load users.', 'error');
      },
    });
  }
}
