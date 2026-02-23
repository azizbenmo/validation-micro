import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DoctorService } from '../../core/services/doctor.service';

const PDF_MIME = 'application/pdf';

function pdfFileValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const file = control.value as File | null;
    if (!file) return { required: true };
    if (file.type !== PDF_MIME) return { pdfOnly: true };
    return null;
  };
}

@Component({
  selector: 'app-doctor-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './doctor-registration.component.html',
  styleUrl: './doctor-registration.component.scss'
})
export class DoctorRegistrationComponent {
  form: FormGroup;
  cvFile: File | null = null;
  loading = false;
  successMessage = '';
  errorMessage = '';
  snackbarVisible = false;

  readonly specialties = [
    'Pédiatrie',
    'Néphrologie',
    'Médecine générale',
    'Cardiologie',
    'Dermatologie',
    'Autre'
  ];

  constructor(
    private fb: FormBuilder,
    private doctorService: DoctorService
  ) {
    this.form = this.fb.group({
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      phone: ['', [Validators.required]],
      specialty: ['', [Validators.required]],
      yearsOfExperience: [null as number | null, [Validators.required, Validators.min(0), Validators.max(50)]],
      cv: [null as File | null, [Validators.required, pdfFileValidator()]]
    });
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      if (file.type !== PDF_MIME) {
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

  submit(): void {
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
        this.showSnackbar('Candidature envoyée avec succès. En attente de validation par l\'admin.', 'success');
        this.form.reset({
          fullName: '',
          email: '',
          password: '',
          phone: '',
          specialty: '',
          yearsOfExperience: null,
          cv: null
        });
        this.cvFile = null;
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.message || err.error?.error || err.message || 'Erreur lors de l\'envoi de la candidature.';
        this.showSnackbar(msg, 'error');
      }
    });
  }

  private showSnackbar(message: string, type: 'success' | 'error'): void {
    this.snackbarVisible = true;
    if (type === 'success') this.successMessage = message;
    else this.errorMessage = message;
    setTimeout(() => {
      this.snackbarVisible = false;
      this.successMessage = '';
      this.errorMessage = '';
    }, 5000);
  }

  hasError(controlName: string, errorCode: string): boolean {
    const c = this.form.get(controlName);
    return !!(c?.hasError(errorCode) && c?.touched);
  }
}
