import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserMenuComponent } from './user-menu/user-menu.component';
import { AuthService } from '../../backoffice/core/services/auth.service';

@Component({
  selector: 'app-front-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, UserMenuComponent],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class FrontNavbar implements OnInit {
  menuOpen = false;
  isLoggedIn = false;
  isParent = false;

  constructor(private authService: AuthService) { }

  ngOnInit() {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      this.isParent = role === 'PARENT' || role === 'parent';

      this.authService.user$.subscribe(user => {
        this.isLoggedIn = !!user;
      });
    }
  }

  toggleMenu() { this.menuOpen = !this.menuOpen; }

  logout() {
    this.authService.logout();
  }
}