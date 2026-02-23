import { Component } from '@angular/core';
import { ImageService } from '../../core/services/image.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  dossierMenuOpen = false;

  constructor(public imageService: ImageService) {}

  toggleDossierMenu() {
    this.dossierMenuOpen = !this.dossierMenuOpen;
  }

  closeDossierMenu() {
    this.dossierMenuOpen = false;
  }
}
