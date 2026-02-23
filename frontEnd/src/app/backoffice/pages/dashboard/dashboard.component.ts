import { Component } from '@angular/core';
import { ImageService } from '../../core/services/image.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

type ImageKey = 'a1' | 'a2' | 'a3' | 'a4' | 'a5' | 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k' | 'l' | 'm' | 'n';

interface DashboardCard {
  title: string;
  route: string;
  image: ImageKey;
  description: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  constructor(public imageService: ImageService) {}

  // Configuration des cartes avec leurs routes et images
  cards: DashboardCard[] = [
    { title: 'Patient', route: '/patient', image: 'a2', description: 'Gestion des patients' },
    { title: 'Dossier Médical', route: '/dossier-medical', image: 'a3', description: 'Dossiers médicaux' },
    { title: 'Greffe Rénale', route: '/greffe-renale', image: 'a', description: 'Greffes rénales' },
    { title: 'Medical Follow up', route: '/medical-follow-up', image: 'a1', description: 'Suivi médical' },
    { title: 'Examen Biologique', route: '/examen-biologique', image: 'b', description: 'Examens biologiques' },
    { title: 'Résultat Biologique', route: '/resultat-biologique', image: 'c', description: 'Résultats biologiques' },
    { title: 'Exam & Analysis', route: '/exam-analysis', image: 'a2', description: 'Analyses' },
    { title: 'Prescription', route: '/prescription', image: 'd', description: 'Prescriptions' },
    { title: 'Medical Treatment', route: '/medical-treatment', image: 'n', description: 'Traitements médicaux' },
    { title: 'Traitement', route: '/traitement', image: 'e', description: 'Traitements' },
    { title: 'Hospitalisation', route: '/hospitalisation', image: 'f', description: 'Hospitalisations' },
    { title: 'Alerte', route: '/alerte', image: 'g', description: 'Alertes' },
    { title: 'Rapport Clinique', route: '/rapport-clinique', image: 'h', description: 'Rapports cliniques' },
    { title: 'Indicateur Clinique', route: '/indicateur-clinique', image: 'i', description: 'Indicateurs cliniques' },
    { title: 'Statistique Globale', route: '/statistique-globale', image: 'j', description: 'Statistiques' },
    { title: 'Utilisateur', route: '/utilisateur', image: 'k', description: 'Utilisateurs' },
    { title: 'Rôle', route: '/role', image: 'l', description: 'Rôles' },
    { title: 'Permission', route: '/permission', image: 'm', description: 'Permissions' }
  ];
}
