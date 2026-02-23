import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FrontNavbar } from '../navbar/navbar';
import { AuthService } from '../../backoffice/core/services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  standalone: true,
  imports: [FrontNavbar, ReactiveFormsModule, CommonModule, RouterLink]
})
export class ForgotPasswordComponent {
  form: FormGroup;
  loading = false;
  snackbarVisible = false;
  successMessage = '';
  errorMessage = '';
  isSuccess = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  hasError(control: string, error: string) {
    const formControl = this.form.get(control);
    return formControl?.hasError(error) && (formControl?.dirty || formControl?.touched);
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.isSuccess = false;

    const email = this.form.get('email')?.value;
    this.authService.forgotPassword(email)
      .pipe(
        catchError((err) => {
          this.loading = false;
          this.snackbarVisible = true;
          this.isSuccess = false;
          
          if (err.status === 403) {
            this.errorMessage = 'Accès refusé. Veuillez vérifier la configuration du serveur ou contacter l\'administrateur.';
          } else if (err.status === 404) {
            this.errorMessage = 'Aucun compte associé à cet email.';
          } else if (err.status === 0) {
            this.errorMessage = 'Impossible de contacter le serveur. Réessayez plus tard.';
          } else {
            this.errorMessage = err.error?.message || 'Une erreur est survenue. Veuillez réessayer.';
          }
          
          setTimeout(() => this.snackbarVisible = false, 6000);
          return of(null);
        })
      )
      .subscribe((response) => {
        if (response) {
          this.loading = false;
          this.snackbarVisible = true;
          this.isSuccess = true;
          this.successMessage = 'Un lien de réinitialisation a été envoyé à votre adresse email.';
          this.errorMessage = '';
          this.form.reset();
          setTimeout(() => this.snackbarVisible = false, 6000);
        }
      });
  }
}
