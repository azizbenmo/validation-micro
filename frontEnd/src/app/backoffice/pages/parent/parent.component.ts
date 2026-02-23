import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Parent, ParentService } from '../../core/services/parent.service';
import { Patient, PatientCreate, PatientService } from '../../core/services/patient.service';
import { ImageService } from '../../core/services/image.service';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-parent',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './parent.component.html',
  styleUrl: './parent.component.scss'
})
export class ParentComponent implements OnInit {
  form: FormGroup;
  formEnfant: FormGroup;
  parents: Parent[] = [];
  enfants: Patient[] = [];
  showForm = false;
  showFormEnfant = false;
  showDetailParent = false;
  selectedParent: Parent | null = null;
  loading = false;
  loadingEnfants = false;
  errorMessage = '';
  errorMessageEnfant = '';
  editingParent: Parent | null = null;
  page = 0;
  size = 10;
  totalPages = 0;
  totalElements = 0;
  searchTerm = '';
  private searchTimeout: any;
  // Recherche globale Patients
  searchPatientTerm = '';
  pPage = 0;
  pSize = 10;
  pTotalPages = 0;
  pTotalElements = 0;
  pLoading = false;
  pError = '';
  patientsGlobal: Patient[] = [];
  private pSearchTimeout: any;

  constructor(
    private fb: FormBuilder,
    private parentService: ParentService,
    private patientService: PatientService,
    public imageService: ImageService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      fullName: ['', Validators.required],
      phone: ['', Validators.required],
      address: ['', Validators.required]
    });

    this.formEnfant = this.fb.group({
      username: ['', Validators.required],
      fullName: ['', Validators.required],
      birthDate: ['', Validators.required],
      gender: ['', Validators.required],
      // doctorId n'est plus obligatoire
      doctorId: ['']
    });
  }

  ngOnInit(): void {
    this.runInZone(() => {
      const resolved = this.route.snapshot.data['parentsPage'];
      if (resolved && typeof resolved === 'object' && resolved.content) {
        try {
          const data = resolved.content;
          this.page = resolved.page ?? 0;
          this.size = resolved.size ?? 10;
          this.totalPages = resolved.totalPages ?? 0;
          this.totalElements = resolved.totalElements ?? 0;
          this.parents = (data || []).map((parent: any) => this.mapParent(parent));

          if (this.parents.length > 0) {
            this.cdr.detectChanges();
            return;
          }
        } catch (e) {
          console.error('Error processing resolved parents:', e);
        }
      }
      this.loadParentsPaged();
    });
  }

  private mapParent(parent: any): Parent {
    const safeParent = { ...parent };
    delete safeParent.children;
    if (safeParent.user) {
      safeParent.username = safeParent.user.username;
      safeParent.email = safeParent.user.email;
      safeParent.id = safeParent.user.id;
    }
    return {
      ...safeParent,
      id: safeParent.id || safeParent.parent_id,
      username: safeParent.username || safeParent.user?.username,
      email: safeParent.email || safeParent.user?.email,
      fullName: safeParent.fullName || safeParent.full_name,
      phone: safeParent.phone || safeParent.phone_number,
      address: safeParent.address
    };
  }

  private loadParents(): void {
    this.runInZone(() => {
      this.loading = true;
      this.errorMessage = '';
      this.cdr.detectChanges();
    });
    this.parentService.getParents().pipe(
      finalize(() => {
        this.runInZone(() => {
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
    ).subscribe({
      next: (data) => {
        this.runInZone(() => {
          try {
            this.parents = (data || []).map((parent: any) => this.mapParent(parent));
          } catch {
            this.parents = [];
            this.errorMessage = 'Erreur lors du traitement des parents.';
          }
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        this.runInZone(() => {
          console.error('Erreur chargement parents:', err);
        });

        // Cas particulier: JSON cassé ("Http failure during parsing")
        if (err && err.message && err.message.includes('Http failure during parsing')) {
          this.runInZone(() => console.warn('Tentative de récupération des parents via texte brut.'));
          this.parentService.getParentsRaw().subscribe({
            next: (text) => {
              this.runInZone(() => {
                try {
                  const cleaned = text.replace(/"children":\[[\s\S]*?\]/g, '"children":[]');
                  const parsed = JSON.parse(cleaned);

                  this.parents = (parsed || []).map((parent: any) => this.mapParent(parent));
                  this.errorMessage = '';
                } catch {
                  this.parents = [];
                  this.errorMessage = 'Erreur lors du chargement des parents.';
                }
                this.loading = false;
                this.cdr.detectChanges();
              });
            },
            error: (rawErr) => {
              this.runInZone(() => {
                console.error('Erreur lors de la récupération brute des parents:', rawErr);
                this.errorMessage = 'Erreur lors du chargement des parents.';
                this.parents = [];
                this.loading = false;
                this.cdr.detectChanges();
              });
            }
          });
        } else {
          this.runInZone(() => {
            this.errorMessage = 'Erreur lors du chargement des parents.';
            this.parents = [];
            this.cdr.detectChanges();
          });
        }
      }
    });
  }

  private loadParentsPaged(): void {
    this.runInZone(() => {
      this.loading = true;
      this.errorMessage = '';
      this.cdr.detectChanges();
    });
    this.parentService.searchParents(this.searchTerm, this.page, this.size).pipe(
      finalize(() => {
        this.runInZone(() => {
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
    ).subscribe({
      next: (resp) => {
        this.runInZone(() => {
          const data = resp?.content ?? [];
          this.totalPages = resp?.totalPages ?? 0;
          this.totalElements = resp?.totalElements ?? 0;
          try {
            this.parents = data.map((parent: any) => this.mapParent(parent));
            if (this.parents.length === 0 && !this.searchTerm) {
              // Si la recherche paginée est vide et sans filtre, tenter le chargement direct
              this.loadParents();
            }
          } catch {
            this.parents = [];
            this.errorMessage = 'Erreur lors du traitement des parents.';
          }
          this.cdr.detectChanges();
        });
      },
      error: () => {
        this.loadParents();
      }
    });
  }

  onSearch(term: string): void {
    this.searchTerm = term || '';
    this.page = 0;
    this.resetChildrenView();
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.loadParentsPaged();
    }, 300);
  }

  nextPage(): void {
    if (this.page + 1 < this.totalPages) {
      this.page += 1;
      this.resetChildrenView();
      this.loadParentsPaged();
    }
  }

  prevPage(): void {
    if (this.page > 0) {
      this.page -= 1;
      this.resetChildrenView();
      this.loadParentsPaged();
    }
  }

  changeSize(newSize: number): void {
    const n = Number(newSize);
    if (!isNaN(n) && n > 0 && n <= 100) {
      this.size = n;
      this.page = 0;
      this.resetChildrenView();
      this.loadParentsPaged();
    }
  }

  private resetChildrenView(): void {
    this.showDetailParent = false;
    this.selectedParent = null;
    this.enfants = [];
    this.loadingEnfants = false;
    this.errorMessageEnfant = '';
  }

  private runInZone(fn: () => void): void {
    this.ngZone.run(() => fn());
  }

  // Recherche globale Patients
  onSearchPatients(term: string): void {
    this.searchPatientTerm = term || '';
    this.pPage = 0;
    if (this.pSearchTimeout) clearTimeout(this.pSearchTimeout);
    this.pSearchTimeout = setTimeout(() => this.loadPatientsGlobal(), 300);
  }

  loadPatientsGlobal(): void {
    this.runInZone(() => {
      this.pLoading = true;
      this.pError = '';
      this.cdr.detectChanges();
    });
    this.patientService.searchPatients(this.searchPatientTerm, this.pPage, this.pSize).pipe(
      finalize(() => {
        this.runInZone(() => {
          this.pLoading = false;
          this.cdr.detectChanges();
        });
      })
    ).subscribe({
      next: (resp: any) => {
        this.runInZone(() => {
          const content = Array.isArray(resp?.content) ? resp.content : [];
          this.pTotalPages = Number.isFinite(resp?.totalPages) ? resp.totalPages : 0;
          this.pTotalElements = Number.isFinite(resp?.totalElements) ? resp.totalElements : content.length;
          this.patientsGlobal = content.map((e: any) => ({
            id: e.id,
            username: e.username || e.user?.username,
            email: e.email || e.user?.email,
            fullName: e.fullName || e.full_name,
            birthDate: e.birthDate || e.birth_date,
            gender: e.gender,
            doctorId: e.doctor?.id ?? e.doctorId ?? e.doctor_id ?? null,
            parentId: e.parent?.id ?? e.parentId ?? e.parent_id ?? null
          }));
          this.cdr.detectChanges();
        });
      },
      error: () => {
        this.runInZone(() => {
          this.patientsGlobal = [];
          this.pTotalPages = 0;
          this.pTotalElements = 0;
          this.pError = 'Erreur chargement patients (global).';
          this.cdr.detectChanges();
        });
      }
    });
  }

  nextPatientsPage(): void {
    if (!this.pLoading && this.pPage + 1 < this.pTotalPages) {
      this.pPage += 1;
      this.loadPatientsGlobal();
    }
  }

  prevPatientsPage(): void {
    if (!this.pLoading && this.pPage > 0) {
      this.pPage -= 1;
      this.loadPatientsGlobal();
    }
  }

  changePatientsSize(val: number): void {
    const n = Number(val);
    if (!isNaN(n) && n > 0 && n <= 100) {
      this.pSize = n;
      this.pPage = 0;
      this.loadPatientsGlobal();
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Pour la création, ne pas inclure l'id
    if (this.editingParent && this.editingParent.id) {
      // Mise à jour
      const payload: Parent = {
        username: this.form.value.username,
        email: this.form.value.email,
        fullName: this.form.value.fullName,
        phone: this.form.value.phone,
        address: this.form.value.address,
        id: this.editingParent.id
      };
      console.log('Mise à jour parent:', payload);
      const request$ = this.parentService.updateParent(this.editingParent.id, payload);
      request$.subscribe({
        next: () => {
          this.loadParents();
          this.form.reset();
          this.showForm = false;
          this.editingParent = null;
        },
        error: (err) => {
          console.error('Erreur:', err);
          console.error('Erreur détaillée:', JSON.stringify(err.error));
          this.errorMessage = err.error?.message || err.error?.error || err.message ||
            (this.editingParent ? 'Erreur lors de la mise à jour du parent.' : 'Erreur lors de l\'ajout du parent.');
        }
      });
      return;
    }

    // Création
    const payload = {
      username: this.form.value.username,
      email: this.form.value.email,
      password: this.form.value.password,
      fullName: this.form.value.fullName,
      phone: this.form.value.phone,
      address: this.form.value.address
    };
    console.log('Création parent:', payload);
    const request$ = this.parentService.registerParent(payload as Parent);

    request$.subscribe({
      next: () => {
        this.loadParents();
        this.form.reset();
        this.showForm = false;
        this.editingParent = null;
      },
      error: () => {
        this.errorMessage = this.editingParent
          ? 'Erreur lors de la mise à jour du parent.'
          : 'Erreur lors de l’ajout du parent.';
      }
    });
  }

  editParent(parent: Parent): void {
    this.editingParent = parent;
    this.showForm = true;
    this.form.patchValue({
      username: parent.username,
      email: parent.email,
      password: '', // Ne pas pré-remplir le mot de passe
      fullName: parent.fullName,
      phone: parent.phone,
      address: parent.address
    });
  }

  deleteParent(parent: Parent): void {
    if (!parent.id) {
      return;
    }
    if (!confirm('Supprimer ce parent ?')) {
      return;
    }
    this.errorMessage = '';
    this.parentService.deleteParent(parent.id).subscribe({
      next: () => this.loadParents(),
      error: () => {
        this.errorMessage = 'Erreur lors de la suppression du parent.';
      }
    });
  }

  viewParentDetail(parent: Parent): void {
    // Vérifier l'ID du parent (peut être dans différents formats)
    const parentId = parent.id || (parent as any).parent_id;

    if (!parentId) {
      console.error('Parent sans ID:', parent);
      this.errorMessage = 'Erreur : le parent n\'a pas d\'ID.';
      return;
    }

    // S'assurer que le parent a un id numérique
    const normalizedParent = {
      ...parent,
      id: Number(parentId)
    };

    this.selectedParent = normalizedParent;
    this.showDetailParent = true;
    this.showForm = false;
    this.errorMessageEnfant = '';
    console.log('Affichage détail parent:', normalizedParent);
    console.log('Parent ID:', normalizedParent.id, 'Type:', typeof normalizedParent.id);
    this.loadEnfants(normalizedParent.id);
  }

  closeDetailParent(): void {
    this.showDetailParent = false;
    this.selectedParent = null;
    this.enfants = [];
    this.showFormEnfant = false;
  }

  private loadEnfants(parentId: number): void {
    this.loadingEnfants = true;
    this.errorMessageEnfant = '';
    this.patientService.getPatientsByParentId(parentId).pipe(
      finalize(() => { this.loadingEnfants = false; })
    ).subscribe({
      next: (data) => {
        console.log('Réponse brute enfants:', data);
        // Normaliser les données : on récupère les infos de Patient + relations éventuelles
        this.enfants = (data || [])
          // si le backend renvoie tous les patients, on filtre par parent
          .filter((enfant: any) => {
            if (enfant.parent && enfant.parent.id) {
              return Number(enfant.parent.id) === Number(parentId);
            }
            if (enfant.parentId || enfant.parent_id) {
              return Number(enfant.parentId || enfant.parent_id) === Number(parentId);
            }
            return false; // n'affiche pas les patients sans parent
          })
          .map((enfant: any) => ({
            id: enfant.id,
            // utilisateur
            username: enfant.username || enfant.user?.username,
            email: enfant.email || enfant.user?.email,
            // patient
            fullName: enfant.fullName || enfant.full_name,
            birthDate: enfant.birthDate || enfant.birth_date,
            gender: enfant.gender,
            // relations
            doctorId: enfant.doctor?.id ?? enfant.doctorId ?? enfant.doctor_id ?? null,
            doctorName: enfant.doctor?.fullName || enfant.doctor?.full_name,
            parentId:
              enfant.parent?.id ?? enfant.parentId ?? enfant.parent_id ?? parentId,
            parentName:
              enfant.parent?.fullName ||
              enfant.parent?.full_name ||
              this.selectedParent?.fullName ||
              ''
          }));
      },
      error: (err) => {
        console.error('Erreur chargement enfants:', err);

        // Cas particulier: JSON cassé ("Http failure during parsing")
        if (err && err.message && err.message.includes('Http failure during parsing')) {
          console.warn('Tentative de récupération des enfants via texte brut.');
          this.patientService.getPatientsByParentIdRaw(parentId).subscribe({
            next: (text) => {
              try {
                console.log('Réponse /patients brute (texte):', text);
                // Nettoyer les champs children cassés dans parent pour obtenir un JSON valide
                const cleaned = text.replace(/"children":\[[\s\S]*?\]/g, '"children":[]');
                const parsed = JSON.parse(cleaned);

                this.enfants = (parsed || [])
                  .filter((enfant: any) => {
                    if (enfant.parent && enfant.parent.id) {
                      return Number(enfant.parent.id) === Number(parentId);
                    }
                    if (enfant.parentId || enfant.parent_id) {
                      return Number(enfant.parentId || enfant.parent_id) === Number(parentId);
                    }
                    return true;
                  })
                  .map((enfant: any) => ({
                    id: enfant.id,
                    fullName: enfant.fullName || enfant.full_name,
                    birthDate: enfant.birthDate || enfant.birth_date,
                    gender: enfant.gender,
                    doctorId: enfant.doctor?.id ?? enfant.doctorId ?? enfant.doctor_id ?? null,
                    parentId:
                      enfant.parent?.id ?? enfant.parentId ?? enfant.parent_id ?? parentId
                  }));

                console.log('Enfants (fallback texte) chargés:', this.enfants);
                this.errorMessageEnfant = '';
              } catch (e) {
                console.error('Échec du parsing manuel des enfants:', e);
                this.enfants = [];
                this.errorMessageEnfant = 'Erreur lors du chargement des enfants.';
              }
            },
            error: (rawErr) => {
              console.error('Erreur lors de la récupération brute des enfants:', rawErr);
              this.errorMessageEnfant = 'Erreur lors du chargement des enfants.';
              this.enfants = [];
            }
          });
        } else {
          this.errorMessageEnfant = 'Erreur lors du chargement des enfants.';
          this.enfants = [];
        }
      }
    });
  }

  submitEnfant(): void {
    if (this.formEnfant.invalid) {
      this.formEnfant.markAllAsTouched();
      console.error('Formulaire invalide:', this.formEnfant.errors);
      this.errorMessageEnfant = 'Veuillez remplir tous les champs requis.';
      return;
    }

    if (!this.selectedParent?.id) {
      console.error('Aucun parent sélectionné');
      this.errorMessageEnfant = 'Erreur : aucun parent sélectionné.';
      return;
    }

    // Vérifier que la date est au bon format (YYYY-MM-DD)
    let birthDate = this.formEnfant.value.birthDate;
    if (birthDate && birthDate.includes('T')) {
      birthDate = birthDate.split('T')[0];
    }
    if (!birthDate) {
      this.errorMessageEnfant = 'La date de naissance est requise.';
      return;
    }

    // S'assurer que parentId est un nombre
    const parentId = Number(this.selectedParent.id);

    if (isNaN(parentId) || parentId <= 0) {
      console.error('Parent ID invalide:', this.selectedParent.id);
      this.errorMessageEnfant = 'Erreur : ID du parent invalide.';
      return;
    }

    // doctorId est optionnel
    const rawDoctorId = this.formEnfant.value.doctorId;
    const doctorId =
      rawDoctorId !== null &&
        rawDoctorId !== undefined &&
        String(rawDoctorId).trim() !== ''
        ? Number(rawDoctorId)
        : null;

    // Générer les infos utilisateur minimales pour satisfaire les contraintes backend (User non nul)
    const username = String(this.formEnfant.value.username || '').trim();
    const safeUsername = username !== '' ? username : `patient_${Date.now()}`;
    const generatedEmail = `${safeUsername.toLowerCase()}@auto.local`;
    const generatedPassword = 'Patient@123'; // mot de passe technique, non utilisé côté UI

    // Adapter le payload : correspond exactement à PatientRegistrationDto
    const payload: PatientCreate = {
      username: safeUsername,
      email: generatedEmail,
      password: generatedPassword,
      fullName: String(this.formEnfant.value.fullName).trim(),
      birthDate: birthDate,
      gender: String(this.formEnfant.value.gender).trim(),
      parentId: parentId,
      doctorId: doctorId !== null && !isNaN(doctorId) ? doctorId : null
    };

    console.log('=== CRÉATION PATIENT ===');
    console.log('Parent sélectionné:', this.selectedParent);
    console.log('Parent ID (type):', typeof parentId, parentId);
    console.log('Doctor ID (type):', typeof doctorId, doctorId);
    console.log('Payload complet:', JSON.stringify(payload, null, 2));
    console.log('========================');

    this.errorMessageEnfant = '';
    this.patientService.registerPatient(payload).subscribe({
      next: (response) => {
        console.log('Patient créé avec succès:', response);
        if (this.selectedParent?.id) {
          this.loadEnfants(this.selectedParent.id);
        }
        this.formEnfant.reset();
        this.showFormEnfant = false;
        this.errorMessageEnfant = '';
      },
      error: (err: any) => {
        console.error('Erreur création patient:', err);
        console.error('Status:', err.status);
        console.error('Erreur complète:', JSON.stringify(err, null, 2));

        // Même si le backend renvoie 500, il a déjà pu insérer l'enfant.
        // On tente donc de recharger la liste des enfants et on évite
        // d'afficher un message bloquant.
        if (this.selectedParent?.id) {
          this.loadEnfants(this.selectedParent.id);
        }

        if (err.status && err.status >= 500) {
          // On log simplement côté console pour débogage backend,
          // mais on ne casse pas l'UX côté front.
          this.errorMessageEnfant = '';
        } else if (err.error) {
          if (err.error.message) {
            this.errorMessageEnfant = err.error.message;
          } else if (err.error.error) {
            this.errorMessageEnfant = err.error.error;
          } else if (typeof err.error === 'string') {
            this.errorMessageEnfant = err.error;
          } else {
            this.errorMessageEnfant = 'Erreur serveur. Vérifiez les logs du backend.';
          }
        } else {
          this.errorMessageEnfant = 'Erreur lors de l\'ajout de l\'enfant. Vérifiez votre connexion.';
        }
      }
    });
  }

  deleteEnfant(enfant: Patient): void {
    if (!enfant.id) {
      return;
    }
    if (!confirm('Supprimer cet enfant ?')) {
      return;
    }
    this.errorMessageEnfant = '';
    this.patientService.deletePatient(enfant.id).subscribe({
      next: () => {
        if (this.selectedParent?.id) {
          this.loadEnfants(this.selectedParent.id);
        }
      },
      error: () => {
        this.errorMessageEnfant = 'Erreur lors de la suppression de l\'enfant.';
      }
    });
  }

  trackParentId(_: number, p: Parent) {
    return p.id;
  }

  trackChildId(_: number, c: Patient) {
    return c.id;
  }
}

