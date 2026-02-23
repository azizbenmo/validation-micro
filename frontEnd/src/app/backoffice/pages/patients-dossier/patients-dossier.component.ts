import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientDossierService } from '../../../services/dossier-medical/patient-dossier.service';
import { Patient } from '../../../models/dossier-medical/patient';

@Component({
  selector: 'app-patients-dossier',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './patients-dossier.component.html',
  styleUrl: './patients-dossier.component.scss',
})
export class PatientsDossierComponent implements OnInit {
  patients: Patient[] = [];

  constructor(private patientService: PatientDossierService) {}

  ngOnInit(): void {
    this.patientService.getAll().subscribe((data) => {
      this.patients = data;
    });
  }
}
