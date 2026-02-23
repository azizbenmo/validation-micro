import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FrontNavbar } from '../navbar/navbar';

@Component({
  selector: 'app-front-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FrontNavbar],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit, OnDestroy {
  stats = [
    { icon: '👶', number: '500+', label: 'Enfants suivis', target: 500 },
    { icon: '👨‍⚕️', number: '30+', label: 'Médecins spécialistes', target: 30 },
    { icon: '🏥', number: '15+', label: 'Centres partenaires', target: 15 },
    { icon: '📊', number: '1000+', label: 'Consultations par mois', target: 1000 }
  ];

  private observer?: IntersectionObserver;

  ngOnInit() {
    this.setupNumberAnimation();
  }

  ngOnDestroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private setupNumberAnimation() {
    // Désactiver l'animation côté serveur (SSR)
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const statCard = entry.target as HTMLElement;
          const numberElement = statCard.querySelector('.stat-number') as HTMLElement;
          if (numberElement && !numberElement.classList.contains('animated')) {
            this.animateNumber(numberElement);
            numberElement.classList.add('animated');
          }
        }
      });
    }, {
      threshold: 0.5
    });
    // Observe all stat cards after a short delay to ensure DOM is ready
    setTimeout(() => {
      document.querySelectorAll('.stat-card').forEach(card => {
        this.observer?.observe(card);
      });
    }, 100);
  }

  private animateNumber(element: HTMLElement) {
    const originalText = element.textContent || '';
    const match = originalText.match(/(\d+)(\+?)/);
    if (!match) return;

    const target = parseInt(match[1]);
    const suffix = match[2] || '';
    const duration = 2000; // 2 seconds
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    let step = 0;

    // Start from 0
    element.textContent = '0' + suffix;

    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.floor(increment * step), target);
      element.textContent = current + suffix;
      
      if (step >= steps) {
        clearInterval(timer);
        element.textContent = target + suffix;
      }
    }, duration / steps);
  }
}