import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FrontNavbar } from '../navbar/navbar';
import { AuthService } from '../../backoffice/core/services/auth.service';
import { ParentService } from '../../backoffice/core/services/parent.service';
import { catchError } from 'rxjs/operators';
import { of, throwError } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [FrontNavbar, ReactiveFormsModule, CommonModule, RouterLink]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  snackbarVisible = false;
  errorMessage = '';
  showPassword = false;
  rememberMe = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private parentService: ParentService
  ) {
    this.form = this.fb.group({
      usernameOrEmail: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  hasError(control: string, error: string) {
    const formControl = this.form.get(control);
    return formControl?.hasError(error) && (formControl?.dirty || formControl?.touched);
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleRememberMe() {
    this.rememberMe = !this.rememberMe;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const credentials = {
      usernameOrEmail: this.form.get('usernameOrEmail')?.value,
      password: this.form.get('password')?.value
    };
    this.authService.login(credentials)
      .pipe(
        catchError((err) => {
          this.loading = false;
          console.error('Erreur de connexion:', err);
          
          // Gestion spécifique des erreurs
          if (err.status === 401) {
            this.errorMessage = 'Identifiants incorrects. Veuillez réessayer.';
          } else if (err.status === 400) {
            // Erreur 400 - peut être plusieurs causes
            const errorMsg = err.error?.message || '';
            if (errorMsg.includes('Query did not return a unique result') || 
                errorMsg.includes('2 results were returned')) {
              this.errorMessage = 'Erreur: Plusieurs comptes trouvés avec cet identifiant. Veuillez contacter l\'administrateur.';
            } else if (errorMsg.includes('Bad Request')) {
              this.errorMessage = err.error?.message || 'Requête invalide. Vérifiez vos identifiants.';
            } else {
              this.errorMessage = err.error?.message || 'Erreur lors de la connexion. Veuillez réessayer.';
            }
          } else if (err.status === 0) {
            this.errorMessage = "Impossible de contacter le serveur. Veuillez réessayer plus tard.";
          } else if (err.error && typeof err.error === 'string' && err.error.toLowerCase().includes('unauthorized')) {
            this.errorMessage = 'Identifiants incorrects. Veuillez réessayer.';
          } else {
            this.errorMessage = err.error?.message || 'Erreur lors de la connexion. Veuillez réessayer.';
          }
          
          // Afficher le message dans le snackbar (pas d'alert)
          this.snackbarVisible = true;
          setTimeout(() => this.snackbarVisible = false, 7000);
          return of(null);
        })
      )
      .subscribe((response) => {
        console.log('Réponse de connexion:', response);
        if (response) {
          this.loading = false;
          // Token
          if (response.token) {
            localStorage.setItem('token', response.token);
          }

          // Metadata (Stockage même si ID absent du JSON initial)
          if (response.username) localStorage.setItem('username', response.username);
          if (response.email) localStorage.setItem('email', response.email);
          if (response.fullName) localStorage.setItem('fullName', response.fullName);
          if (response.birthDate) localStorage.setItem('birthDate', response.birthDate);
          if (response.gender) localStorage.setItem('gender', response.gender);

          // ID Fallback - essayer plusieurs sources
          let rawId = response.id || response.userId || response.parentId;
          
          // Si pas d'ID dans la réponse, essayer de le décoder du token JWT
          if (!rawId && response.token) {
            try {
              const payload = JSON.parse(atob(response.token.split('.')[1]));
              console.log('Payload JWT:', payload);
              rawId = payload.id || payload.userId || payload.parentId;
              // Ne prendre sub que s'il est numérique
              if (!rawId && payload.sub && !isNaN(Number(payload.sub))) {
                rawId = payload.sub;
              }
              if (rawId) {
                console.log('ID extrait du token JWT:', rawId);
              }
            } catch (e) {
              console.warn('Impossible de décoder le token JWT:', e);
            }
          }
          
          if (rawId && !isNaN(Number(rawId))) {
            localStorage.setItem('parentId', rawId.toString());
            console.log('parentId stocké:', rawId);
          } else {
            console.warn('Aucun parentId numérique trouvé dans la réponse');
          }

          // Role
          let userRole = '';
          if (response.role) {
            userRole = response.role;
          } else if (response.roles && Array.isArray(response.roles)) {
            userRole = response.roles[0];
          }
          if (userRole) {
            localStorage.setItem('role', userRole);
          }

          // Logic de redirection et récupération d'ID pour les PARENT
          if (userRole?.toUpperCase() === 'PARENT') {
            const storedParentId = localStorage.getItem('parentId');
            if (storedParentId && !isNaN(Number(storedParentId))) {
              console.log('ID Parent déjà présent:', storedParentId);
              this.router.navigate(['/home']);
            } else {
              const searchTag = response.username || credentials.usernameOrEmail;
              console.log('Recherche du parent avec:', searchTag);
              this.parentService.getParents().subscribe({
                next: (parents) => {
                  console.log('Liste des parents reçue:', parents.length, 'parents');
                  const parent = parents.find(p => 
                    p.username === searchTag || 
                    p.email === searchTag ||
                    p.username?.toLowerCase() === searchTag?.toLowerCase() ||
                    p.email?.toLowerCase() === searchTag?.toLowerCase()
                  );
                  if (parent && parent.id) {
                    localStorage.setItem('parentId', parent.id.toString());
                    console.log('ID Parent récupéré et stocké:', parent.id);
                  } else {
                    console.warn('Parent non trouvé. Parents disponibles:', parents.map(p => p.username));
                    alert('Attention: Impossible de récupérer votre identifiant parent. Contactez l\'administrateur.');
                  }
                  this.router.navigate(['/home']);
                },
                error: (err) => {
                  console.error('Erreur récupération liste parents:', err);
                  alert('Erreur lors de la récupération des informations. Veuillez réessayer.');
                  this.router.navigate(['/home']);
                }
              });
            }
          } else if (userRole?.toUpperCase() === 'DOCTOR') {
            this.router.navigate(['/dashboard-layout/dashboard']);
          } else {
            this.router.navigate(['/home']);
          }
        }
      });
  }
}
