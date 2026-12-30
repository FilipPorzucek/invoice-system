import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { AdminUserEditDialogComponent } from '../dialogs/admin-user-edit-dialog/admin-user-edit-dialog.component';
import { UserService } from '../../core/services/user.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    CardModule,
    TagModule,
    TooltipModule,
    DialogModule,
    InputTextModule,
    DropdownModule,
    CalendarModule,
    AdminUserEditDialogComponent,
    RouterLink
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  private userService = inject(UserService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  users: any[] = [];
  isLoading = true;
  isSubmitting = false;

  editDialogVisible = false;
  passwordDialogVisible = false;
  deleteDialogVisible = false;
  selectedUser: any = null;

  passwordError: string | null = null;
  deleteError: string | null = null;

  roles = [
    { label: 'Pracownik (EMPLOYEE)', value: 'EMPLOYEE' },
    { label: 'Księgowa (ACCOUNTANT)', value: 'ACCOUNTANT' },
    { label: 'Manager (MANAGER)', value: 'MANAGER' },
    { label: 'Administrator (ADMIN)', value: 'ADMIN' }
  ];

  editForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    role: ['', Validators.required],
    dateOfBirth: [null]
  });

  passwordForm: FormGroup = this.fb.group({
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Błąd podczas pobierania użytkowników:', err);
        this.isLoading = false;
      }
    });
  }

  get employeeCount(): number {
    return this.countByRole('EMPLOYEE');
  }

  get accountantCount(): number {
    return this.countByRole('ACCOUNTANT');
  }

  get managerCount(): number {
    return this.countByRole('MANAGER');
  }

  get adminCount(): number {
    return this.countByRole('ADMIN');
  }

  private countByRole(role: string): number {
    return this.users.filter(user => user.role === role).length;
  }

  goToCreateUser() {
    this.router.navigate(['/admin/users/create']);
  }

  openEditDialog(user: any) {
    this.selectedUser = user;
    this.editDialogVisible = true;
  }

  openPasswordDialog(user: any) {
    this.selectedUser = user;
    this.passwordError = null;
    this.passwordForm.reset();
    this.passwordDialogVisible = true;
  }

  submitPasswordChange() {
    this.passwordError = null;
    if (this.passwordForm.invalid || !this.selectedUser) {
      return;
    }

    const { newPassword, confirmPassword } = this.passwordForm.value;
    if (newPassword !== confirmPassword) {
      this.passwordError = 'Podane hasła nie są takie same.';
      return;
    }

    const userId = this.selectedUser.userId ?? this.selectedUser.id;
    this.isSubmitting = true;

    this.userService.changeUserPassword(userId, newPassword).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.passwordDialogVisible = false;
      },
      error: (err) => {
        console.error('Błąd podczas zmiany hasła:', err);
        this.passwordError = 'Nie udało się zmienić hasła.';
        this.isSubmitting = false;
      }
    });
  }

  openDeleteDialog(user: any) {
    this.selectedUser = user;
    this.deleteError = null;
    this.deleteDialogVisible = true;
  }

  confirmDeleteUser() {
    if (!this.selectedUser) {
      return;
    }

    const userId = this.selectedUser.userId ?? this.selectedUser.id;
    this.deleteError = null;
    this.isSubmitting = true;

    this.userService.deleteUser(userId).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.deleteDialogVisible = false;
        this.loadUsers();
      },
      error: (err) => {
        console.error('Błąd podczas usuwania konta:', err);
        this.deleteError = 'Nie udało się usunąć konta użytkownika.';
        this.isSubmitting = false;
      }
    });
  }
}
