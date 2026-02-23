import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FrontNavbar } from '../navbar/navbar';
import { DoctorService } from '../../backoffice/core/services/doctor.service';

@Component({
  selector: 'app-doctor-registration',
  templateUrl: './doctor-registration.component.html',
  styleUrls: ['./doctor-registration.component.scss'],
  imports: [FrontNavbar, ReactiveFormsModule, CommonModule, RouterLink]
})
export class DoctorRegistrationComponent {
  form: FormGroup;
  loading = false;
  snackbarVisible = false;
  successMessage = '';
  errorMessage = '';
  showPassword = false;
  showConfirmPassword = false;
  cvFile: File | null = null;

  readonly specialties = [
    'Pédiatrie',
    'Néphrologie',
    'Médecine générale',
    'Cardiologie',
    'Dermatologie'
  ];

  constructor(
    private fb: FormBuilder,
    private doctorService: DoctorService
  ) {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      username: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)]],
      specialty: ['', Validators.required],
      yearsOfExperience: [null, [Validators.required, Validators.min(0)]],
      cv: [null, [Validators.required]]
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

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        this.form.get('cv')?.setErrors({ pdfOnly: true });
        this.form.get('cv')?.setValue(null);
        this.cvFile = null;
        input.value = '';
        return;
      }
      this.cvFile = file;
      this.form.patchValue({ cv: file });
      this.form.get('cv')?.updateValueAndValidity();
    }
  }

  onSubmit() {
    if (this.form.invalid || !this.cvFile) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const value = this.form.value;
    const doctorJson = JSON.stringify({
      fullName: value.fullName,
      email: value.email,
      password: value.password,
      phone: value.phone,
      specialty: value.specialty,
      yearsOfExperience: Number(value.yearsOfExperience)
    });

    const formData = new FormData();
    formData.append('doctor', new Blob([doctorJson], { type: 'application/json' }));
    formData.append('cv', this.cvFile);

    this.doctorService.registerWithCv(formData).subscribe({
      next: () => {
        this.loading = false;
        this.snackbarVisible = true;
        this.successMessage = 'Un email de confirmation a été envoyé. Votre candidature est en attente de validation par l\'administrateur.';
        this.form.reset({
          specialty: '',
          yearsOfExperience: null,
          cv: null
        });
        this.cvFile = null;
        setTimeout(() => this.snackbarVisible = false, 5000);
      },
      error: (err) => {
        this.loading = false;
        this.snackbarVisible = true;
        this.errorMessage = err.error?.message || err.error?.error || err.message || 'Erreur lors de l\'inscription.';
        setTimeout(() => this.snackbarVisible = false, 5000);
      }
    });
  }
}
