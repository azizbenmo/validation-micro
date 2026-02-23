import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { finalize } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import { ImageService } from '../../core/services/image.service';
import { Users } from '../../core/services/users';

@Component({
  selector: 'app-utilisateur',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './utilisateur.component.html',
  styleUrl: './utilisateur.component.scss'
})
export class UtilisateurComponent implements OnInit {
  /** Rôles proposés dans le select (à adapter si le backend en a d'autres) */
  Roles: string[] = ['ADMIN', 'DOCTOR', 'PARENT', 'PATIENT', 'USER'];

  form: FormGroup;
  /** Liste exposée au template via async pipe pour mise à jour fiable */
  users$ = new BehaviorSubject<any[]>([]);
  showForm = false;
  loading = false;
  errorMessage = '';
  editingUser: any | null = null;
  /** Recherche + pagination */
  searchTerm = '';
  page = 0;
  size = 10;
  totalPages = 0;
  totalElements = 0;
  private searchTimeout: any;

  constructor(
    private fb: FormBuilder,
    private usersService: Users,
    public imageService: ImageService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private ngZone: NgZone
  ) {
    this.form = this.fb.group({
      username: [''],
      password: [''],
      email: [''],
      role: ['', Validators.required],  // obligatoire : l'utilisateur doit choisir le rôle
      active: [true]
    });
  }

  ngOnInit(): void {
    this.loadUsers();
    // Recharger la liste à chaque navigation vers cette page (au cas où le composant est réutilisé)
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) => {
        if (e.urlAfterRedirects === '/utilisateur' || e.urlAfterRedirects.endsWith('/utilisateur')) {
          this.loadUsers();
        }
      });
  }

  private loadUsers(): void {
    const runInZone = (fn: () => void) => {
      this.ngZone.run(() => fn());
    };
    runInZone(() => {
      this.loading = true;
      this.errorMessage = '';
      this.cdr.detectChanges();
    });
    this.usersService.getUsersPaged(this.searchTerm, this.page, this.size).pipe(
      finalize(() => {
        runInZone(() => {
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
    ).subscribe({
      next: (data) => {
        const resp: any = data || {};
        const list = Array.isArray(resp.content) ? resp.content : Array.isArray(resp) ? resp : [];
        this.totalPages = Number.isFinite(resp.totalPages) ? resp.totalPages : 0;
        this.totalElements = Number.isFinite(resp.totalElements) ? resp.totalElements : list.length;
        runInZone(() => {
          this.users$.next(list || []);
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Erreur chargement utilisateurs', err);
        // Fallback legacy
        this.usersService.getUsers().pipe(
          finalize(() => {
            runInZone(() => {
              this.loading = false;
              this.cdr.detectChanges();
            });
          })
        ).subscribe({
          next: (legacy) => {
            runInZone(() => {
              this.users$.next(Array.isArray(legacy) ? legacy : []);
              this.totalPages = 1;
              this.totalElements = this.users$.value.length;
              this.cdr.detectChanges();
            });
          },
          error: () => {
            runInZone(() => {
              this.errorMessage = 'Erreur lors du chargement des utilisateurs.';
              this.users$.next([]);
              this.totalPages = 0;
              this.totalElements = 0;
              this.cdr.detectChanges();
            });
          }
        });
      }
    });
  }

  onSearch(term: string) {
    this.searchTerm = term || '';
    this.page = 0;
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => this.loadUsers(), 300);
  }

  nextPage() {
    if (!this.loading && this.page + 1 < this.totalPages) {
      this.page += 1;
      this.loadUsers();
    }
  }

  prevPage() {
    if (!this.loading && this.page > 0) {
      this.page -= 1;
      this.loadUsers();
    }
  }

  changeSize(newSize: number) {
    const n = Number(newSize);
    if (!isNaN(n) && n > 0 && n <= 100) {
      this.size = n;
      this.page = 0;
      this.loadUsers();
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.form.valid) {
      console.log('Payload envoyé pour création', this.form.value);
      this.errorMessage = '';
      const payload = {
        ...(this.editingUser || {}),
        ...this.form.value
      };

      const request$ = this.editingUser
        ? this.usersService.updateUser(payload)
        : this.usersService.addUser(payload);

      request$.subscribe({
        next: (result) => {
          console.log('Utilisateur sauvegardé', result);
          this.loadUsers();
          this.form.reset({ role: '', active: true });
          this.showForm = false;
          this.editingUser = null;
        },
        error: (err) => {
          console.error('Erreur sauvegarde utilisateur', err);
          this.errorMessage = this.editingUser
            ? 'Erreur lors de la mise à jour de l’utilisateur.'
            : 'Erreur lors de l’ajout de l’utilisateur.';
        }
      });
    }
  }

  editUser(user: any) {
    this.editingUser = user;
    this.showForm = true;
    this.form.patchValue({
      username: user.username,
      password: '', // on ne pré-remplit pas le mot de passe
      email: user.email,
      role: user.role || '',
      active: user.active
    });
  }

  deleteUser(user: any) {
    const id = user.userId ?? user.id;
    if (id == null) return;
    if (!confirm('Supprimer cet utilisateur ?')) return;
    this.errorMessage = '';
    this.usersService.deleteUser(id).subscribe({
      next: () => {
        this.loadUsers();
      },
      error: (err) => {
        console.error('Erreur suppression utilisateur', err);
        this.errorMessage = 'Erreur lors de la suppression de l’utilisateur.';
      }
    });
  }
}
