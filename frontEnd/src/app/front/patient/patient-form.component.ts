import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PatientService, Patient } from './patient.service';

import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FrontNavbar } from '../navbar/navbar';

@Component({
  selector: 'app-patient-form',
  templateUrl: './patient-form.component.html',
  styleUrls: ['./patient-form.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FrontNavbar]
})
export class PatientFormComponent implements OnChanges {
  @Input() patient: Patient | null = null;
  @Output() close = new EventEmitter<boolean>();
  form: FormGroup;

  constructor(private fb: FormBuilder, private patientService: PatientService) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      birthDate: ['', Validators.required],
      gender: ['', Validators.required],

    });
  }

  ngOnChanges() {
    if (this.patient) {
      this.form.patchValue({
        fullName: this.patient.fullName || this.patient.name || '',
        birthDate: this.patient.birthDate || '',
        gender: this.patient.gender || '',

      });
    } else {
      this.form.reset();
    }
  }

  submit() {
    if (this.form.invalid) return;

    if (typeof window === 'undefined') return;
    const parentIdStr = localStorage.getItem('parentId');
    if (!parentIdStr || isNaN(Number(parentIdStr))) {
      console.error('parentId manquant ou invalide:', parentIdStr);
      console.log('Contenu localStorage:', {
        token: localStorage.getItem('token') ? 'présent' : 'absent',
        parentId: localStorage.getItem('parentId'),
        username: localStorage.getItem('username'),
        role: localStorage.getItem('role')
      });
      alert("Session expirée ou ID parent manquant. Veuillez vous déconnecter et vous reconnecter.");
      return;
    }
    const parentId = parseInt(parentIdStr, 10);

    const data = this.form.value;

    if (this.patient && this.patient.id) {
      const updatePayload: any = {
        ...this.patient,
        fullName: data.fullName,
        birthDate: data.birthDate,
        gender: data.gender,
      };
      this.patientService.updatePatient(this.patient.id, updatePayload).subscribe(() => this.close.emit(true));
    } else {
      // Pour une création, on génère des identifiants techniques
      const safeUsername = `patient_${Date.now()}`;
      const payload: any = {
        username: safeUsername,
        email: `${safeUsername}@auto.pedia.tn`,
        password: 'Patient@123',
        fullName: data.fullName,
        birthDate: data.birthDate,
        gender: data.gender,
        parentId: parentId,
      };
      this.patientService.registerPatient(payload).subscribe({
        next: () => this.close.emit(true),
        error: (err) => {
          console.error('Erreur inscription patient:', err);
          alert("Une erreur est survenue lors de l'enregistrement.");
        }
      });
    }
  }
}
