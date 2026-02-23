import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DoctorService, DoctorPending } from '../../core/services/doctor.service';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-admin-doctor-review',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-doctor-review.component.html',
  styleUrl: './admin-doctor-review.component.scss'
})
export class AdminDoctorReviewComponent implements OnInit {
  doctors: DoctorPending[] = [];
  loading = false;
  errorMessage = '';
  processingId: number | null = null;
  // Recherche + pagination
  searchTerm = '';
  page = 0;
  size = 10;
  totalPages = 0;
  totalElements = 0;
  private searchTimeout: any;

  constructor(
    private doctorService: DoctorService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  private runInZone(fn: () => void): void {
    this.ngZone.run(() => fn());
  }

  loadDoctors(): void {
    this.runInZone(() => {
      this.loading = true;
      this.errorMessage = '';
      this.cdr.detectChanges();
    });
    this.doctorService.searchDoctors(this.searchTerm, this.page, this.size).pipe(
      finalize(() => {
        this.runInZone(() => {
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
    ).subscribe({
      next: (resp: any) => {
        this.runInZone(() => {
          const content = Array.isArray(resp?.content) ? resp.content : Array.isArray(resp) ? resp : [];
          this.totalPages = Number.isFinite(resp?.totalPages) ? resp.totalPages : 0;
          this.totalElements = Number.isFinite(resp?.totalElements) ? resp.totalElements : content.length;
          this.doctors = content ?? [];
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        // Fallback: liste simple
        this.doctorService.getDoctors().pipe(
          finalize(() => {
            this.runInZone(() => {
              this.loading = false;
              this.cdr.detectChanges();
            });
          })
        ).subscribe({
          next: (list) => {
            this.runInZone(() => {
              this.doctors = list ?? [];
              this.totalPages = 1;
              this.totalElements = this.doctors.length;
              this.cdr.detectChanges();
            });
          },
          error: (e2) => {
            this.runInZone(() => {
              this.errorMessage = e2.error?.message || e2.message || 'Erreur lors du chargement.';
              this.doctors = [];
              this.cdr.detectChanges();
            });
          }
        });
      }
    });
  }

  getCvUrl(doctor: DoctorPending): string {
    return this.doctorService.getDoctorCvUrl(doctor.id);
  }

  viewCv(doctor: DoctorPending): void {
    window.open(this.getCvUrl(doctor), '_blank', 'noopener,noreferrer');
  }

  accept(doctor: DoctorPending): void {
    this.runInZone(() => {
      this.processingId = doctor.id;
      this.cdr.detectChanges();
    });
    this.doctorService.acceptDoctor(doctor.id).subscribe({
      next: () => {
        this.runInZone(() => {
          this.doctors = this.doctors.filter(d => d.id !== doctor.id);
          this.processingId = null;
          this.cdr.detectChanges();
        });
        this.loadDoctors();
      },
      error: (err) => {
        this.runInZone(() => {
          this.errorMessage = err.error?.message || err.message || 'Erreur lors de l\'acceptation.';
          this.processingId = null;
          this.cdr.detectChanges();
        });
      }
    });
  }

  reject(doctor: DoctorPending): void {
    this.runInZone(() => {
      this.processingId = doctor.id;
      this.cdr.detectChanges();
    });
    this.doctorService.rejectDoctor(doctor.id).subscribe({
      next: () => {
        this.runInZone(() => {
          this.doctors = this.doctors.filter(d => d.id !== doctor.id);
          this.processingId = null;
          this.cdr.detectChanges();
        });
        this.loadDoctors();
      },
      error: (err) => {
        this.runInZone(() => {
          this.errorMessage = err.error?.message || err.message || 'Erreur lors du refus.';
          this.processingId = null;
          this.cdr.detectChanges();
        });
      }
    });
  }

  isProcessing(doctor: DoctorPending): boolean {
    return this.processingId === doctor.id;
  }

  onSearch(term: string): void {
    this.searchTerm = term || '';
    this.page = 0;
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => this.loadDoctors(), 300);
  }

  nextPage(): void {
    if (!this.loading && this.page + 1 < this.totalPages) {
      this.page += 1;
      this.loadDoctors();
    }
  }

  prevPage(): void {
    if (!this.loading && this.page > 0) {
      this.page -= 1;
      this.loadDoctors();
    }
  }

  changeSize(newSize: number): void {
    const n = Number(newSize);
    if (!isNaN(n) && n > 0 && n <= 100) {
      this.size = n;
      this.page = 0;
      this.loadDoctors();
    }
  }
}
