import { Component, OnInit, OnDestroy, AfterViewInit, PLATFORM_ID, Inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { PatientService, Patient } from './patient.service';
import { PatientFormComponent } from './patient-form.component';
import { FrontNavbar } from '../navbar/navbar';

@Component({
  selector: 'app-patient-list',
  templateUrl: './patient-list.component.html',
  styleUrls: ['./patient-list.component.scss'],
  standalone: true,
  imports: [CommonModule, PatientFormComponent, FrontNavbar]
})
export class PatientListComponent implements OnInit, OnDestroy, AfterViewInit {
  patients: Patient[] = [];
  selectedPatient: Patient | null = null;
  showForm = false;
  loading = false;
  error = '';
  private isBrowser: boolean;
  private retryCount = 0;
  private maxRetries = 3;
  private destroy$ = new Subject<void>();

  constructor(
    private patientService: PatientService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit() {
    // Réinitialiser complètement l'état
    this.resetState();
    
    // Écouter les événements de navigation pour recharger les données
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event: NavigationEnd) => {
        if (event.urlAfterRedirects === '/patient-list' || event.urlAfterRedirects.includes('/patient-list')) {
          this.resetState();
          if (this.isBrowser) {
            this.loading = true;
            this.waitForTokenAndLoad();
          }
        }
      });
    
    // Charger les données immédiatement
    if (this.isBrowser) {
      this.loading = true;
      this.waitForTokenAndLoad();
    }
  }

  private resetState() {
    this.retryCount = 0;
    this.error = '';
    this.patients = [];
    this.loading = false;
    this.selectedPatient = null;
    this.showForm = false;
  }

  ngAfterViewInit() {
    // Ne plus appeler loadPatients ici pour éviter les doubles appels
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private waitForTokenAndLoad() {
    // Ne pas vérifier hasLoaded ici car on veut toujours charger lors de la navigation
    const token = localStorage.getItem('token');
    const parentId = localStorage.getItem('parentId') || localStorage.getItem('id');
    
    if (token && parentId) {
      this.loadPatients();
    } else if (this.retryCount < this.maxRetries) {
      this.retryCount++;
      console.log(`Attente du token/parentId... tentative ${this.retryCount}/${this.maxRetries}`);
      setTimeout(() => {
        this.waitForTokenAndLoad();
        this.cdr.detectChanges();
      }, 300);
    } else {
      this.loading = false;
      this.error = 'Session expirée. Veuillez vous reconnecter.';
      this.cdr.detectChanges();
      console.error('Token ou parentId non trouvé après plusieurs tentatives');
    }
  }

  loadPatients() {
    if (!this.isBrowser) {
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }
    
    const parentIdStr = localStorage.getItem('parentId') || localStorage.getItem('id');
    
    if (!parentIdStr || isNaN(Number(parentIdStr))) {
      this.loading = false;
      this.error = 'Impossible de charger les patients. Veuillez vous reconnecter.';
      this.cdr.detectChanges();
      console.error('parentId manquant:', parentIdStr);
      return;
    }

    this.loading = true;
    this.error = '';
    const parentId = parseInt(parentIdStr, 10);
    console.log('Chargement des patients pour parentId:', parentId);
    
    this.patientService.getPatientsByParentId(parentId).subscribe({
      next: (data) => {
        this.patients = data || [];
        this.loading = false;
        this.cdr.detectChanges(); // Forcer la détection de changement
        console.log('Patients chargés:', data?.length || 0);
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur lors du chargement des patients.';
        this.cdr.detectChanges(); // Forcer la détection de changement
        console.error('Erreur chargement patients:', err);
      }
    });
  }

  refreshPatients() {
    this.retryCount = 0;
    this.loadPatients();
  }

  addPatient() {
    this.selectedPatient = null;
    this.showForm = true;
  }

  editPatient(patient: Patient) {
    this.selectedPatient = { ...patient };
    this.showForm = true;
  }

  deletePatient(patient: Patient) {
    if (confirm(`Supprimer ${patient.name} ?`)) {
      this.patientService.deletePatient(patient.id!).subscribe(() => {
        this.loadPatients();
      });
    }
  }

  onFormClose(reload: boolean | Event) {
    this.showForm = false;
    if (typeof reload === 'boolean' && reload) {
      this.loadPatients();
    }
  }
}
