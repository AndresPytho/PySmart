import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { DataService } from '../../services/data.service';

// Custom validator for password matching
export const passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('newPassword');
  const confirmPassword = control.get('confirmPassword');
  return password && confirmPassword && password.value !== confirmPassword.value ? { passwordMismatch: true } : null;
};

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, DatePipe, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  private dataService = inject(DataService);
  private fb = inject(FormBuilder);
  
  user = this.dataService.user;
  editProfileModalOpen = signal(false);
  changePasswordModalOpen = signal(false);

  profileForm = this.fb.group({
    name: [this.user().name, Validators.required],
    email: [this.user().email, [Validators.required, Validators.email]]
  });

  passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  }, { validators: passwordMatchValidator });

  // Edit Profile Modal
  openEditProfileModal() {
    this.profileForm.patchValue({
      name: this.user().name,
      email: this.user().email,
    });
    this.editProfileModalOpen.set(true);
  }

  closeEditProfileModal() {
    this.editProfileModalOpen.set(false);
  }

  onSaveProfile() {
    if (this.profileForm.valid) {
      this.dataService.updateUser(this.profileForm.value as { name: string, email: string });
      this.closeEditProfileModal();
      alert('Perfil actualizado con éxito.');
    } else {
      this.profileForm.markAllAsTouched();
    }
  }

  // Change Password Modal
  openChangePasswordModal() {
    this.passwordForm.reset();
    this.changePasswordModalOpen.set(true);
  }

  closeChangePasswordModal() {
    this.changePasswordModalOpen.set(false);
  }

  async onSavePassword() {
    if (this.passwordForm.valid) {
      const success = await this.dataService.updatePassword(this.passwordForm.value.newPassword!);
       if (success) {
        this.closeChangePasswordModal();
        alert('Contraseña cambiada con éxito.');
       } else {
         alert('Error al cambiar la contraseña.');
       }
    } else {
       this.passwordForm.markAllAsTouched();
    }
  }
}
