import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { FrontNavbar } from '../navbar/navbar';
import { ProfileService, Profile } from '../../core/services/profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, FrontNavbar],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit, OnDestroy {
  profile: Profile | null = null;
  loading = true;
  error = '';
  private destroy$ = new Subject<void>();

  constructor(
    private profileService: ProfileService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Réinitialiser les variables pour permettre le rechargement à chaque navigation
    this.resetState();
    
    // Écouter les événements de navigation pour recharger les données
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event: NavigationEnd) => {
        if (event.urlAfterRedirects === '/profile' || event.urlAfterRedirects.includes('/profile')) {
          this.resetState();
          this.loadProfile();
        }
      });
    
    this.loadProfile();
  }

  private resetState() {
    this.profile = null;
    this.error = '';
    this.loading = true;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProfile(): void {
    this.loading = true;
    this.error = '';
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.profile = data;
        this.loading = false;
        this.cdr.detectChanges(); // Forcer la détection de changement
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 401) {
          this.error = 'Session expirée. Veuillez vous reconnecter.';
          this.cdr.detectChanges();
          setTimeout(() => this.router.navigate(['/login']), 2000);
        } else {
          this.error = err.error?.message || 'Impossible de charger le profil.';
          this.cdr.detectChanges(); // Forcer la détection de changement
        }
      }
    });
  }

  get roleLabel(): string {
    if (!this.profile?.role) return '';
    const labels: Record<string, string> = {
      PARENT: 'Parent',
      DOCTOR: 'Médecin',
      ADMIN: 'Administrateur',
      PATIENT: 'Patient'
    };
    return labels[this.profile.role] || this.profile.role;
  }

  get displayName(): string {
    return this.profile?.fullName || this.profile?.username || '—';
  }
}
