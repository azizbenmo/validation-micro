import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FrontNavbar } from '../navbar/navbar';
import { AuthService } from '../../backoffice/core/services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
  standalone: true,
  imports: [FrontNavbar, ReactiveFormsModule, CommonModule, RouterLink]
})
export class ResetPasswordComponent implements OnInit {
  form: FormGroup;
  loading = false;
  snackbarVisible = false;
  successMessage = '';
  errorMessage = '';
  isSuccess = false;
  token: string | null = null;
  tokenInvalid = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token');
    if (!this.token || !this.token.trim()) {
      this.tokenInvalid = true;
    }
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPassword = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');
    if (!newPassword || !confirmPassword) return null;
    return newPassword.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  hasError(control: string, error: string) {
    const formControl = this.form.get(control);
    if (control === 'confirmPassword' && error === 'passwordMismatch') {
      return this.form.hasError('passwordMismatch') && formControl?.touched;
    }
    return formControl?.hasError(error) && (formControl?.dirty || formControl?.touched);
  }

  onSubmit() {
    if (this.form.invalid || !this.token || this.tokenInvalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.form.hasError('passwordMismatch')) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.isSuccess = false;

    const newPassword = this.form.get('newPassword')?.value;
    this.authService.resetPassword(this.token, newPassword)
      .pipe(
        catchError((err) => {
          this.loading = false;
          this.snackbarVisible = true;
          this.isSuccess = false;
          if (err.status === 403) {
            this.errorMessage = 'Accès refusé. Veuillez vérifier la configuration du serveur ou contacter l\'administrateur.';
          } else if (err.status === 400) {
            this.errorMessage = 'Lien expiré ou invalide. Demandez un nouveau lien.';
          } else if (err.status === 0) {
            this.errorMessage = 'Impossible de contacter le serveur.';
          } else {
            this.errorMessage = (err.error && err.error.message) ? err.error.message : 'Une erreur est survenue. Veuillez réessayer.';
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
          this.successMessage = 'Mot de passe réinitialisé. Redirection vers la connexion...';
          this.errorMessage = '';
          setTimeout(() => this.router.navigate(['/login']), 2000);
        }
      });
  }
}
