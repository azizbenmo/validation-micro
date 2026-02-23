import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FrontNavbar } from '../navbar/navbar';
import { ParentService, ParentRegistrationDto } from './parent.service';

@Component({
  selector: 'app-parent-registration',
  templateUrl: './parent-registration.component.html',
  styleUrls: ['./parent-registration.component.scss'],
  imports: [FrontNavbar, ReactiveFormsModule, CommonModule, RouterLink]
})
export class ParentRegistrationComponent {
  form: FormGroup;
  loading = false;
  snackbarVisible = false;
  successMessage = '';
  errorMessage = '';
  showPassword = false;
  showConfirmPassword = false;

  constructor(private fb: FormBuilder, private parentService: ParentService, private router: Router) {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      username: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    if (!password || !confirmPassword) {
      return null;
    }
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  hasError(control: string, error: string) {
    const formControl = this.form.get(control);
    if (control === 'confirmPassword' && error === 'passwordMismatch') {
      return this.form.hasError('passwordMismatch') && formControl?.touched;
    }
    return formControl?.hasError(error) && (formControl?.dirty || formControl?.touched);
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.successMessage = '';
    this.errorMessage = '';
    const parent: ParentRegistrationDto = {
      fullName: this.form.get('fullName')?.value,
      username: this.form.get('username')?.value,
      email: this.form.get('email')?.value,
      password: this.form.get('password')?.value,
      phone: this.form.get('phone')?.value
    };
    this.parentService.registerParent(parent).subscribe({
      next: () => {
        this.loading = false;
        this.snackbarVisible = true;
        this.successMessage = 'Un email de confirmation a été envoyé. Veuillez vérifier votre boîte de réception.';
        this.errorMessage = '';
        this.form.reset();
        setTimeout(() => {
          this.snackbarVisible = false;
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        this.loading = false;
        this.snackbarVisible = true;
        this.successMessage = '';
        this.errorMessage = err.error?.message || 'Erreur lors de l\'inscription. Veuillez réessayer.';
        setTimeout(() => this.snackbarVisible = false, 5000);
      }
    });
  }
}
