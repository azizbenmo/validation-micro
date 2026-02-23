import { Component, OnInit, OnDestroy, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../backoffice/core/services/auth.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-user-menu',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './user-menu.component.html',
    styleUrl: './user-menu.component.scss'
})
export class UserMenuComponent implements OnInit, OnDestroy {
    isDropdownOpen = false;
    user: any = null;
    private userSub!: Subscription;

    constructor(
        private authService: AuthService,
        private router: Router,
        private eRef: ElementRef
    ) { }

    ngOnInit() {
        this.userSub = this.authService.user$.subscribe(user => {
            this.user = user;
        });
    }

    ngOnDestroy() {
        if (this.userSub) {
            this.userSub.unsubscribe();
        }
    }

    toggleDropdown() {
        this.isDropdownOpen = !this.isDropdownOpen;
    }

    @HostListener('document:click', ['$event'])
    clickout(event: any) {
        if (!this.eRef.nativeElement.contains(event.target)) {
            this.isDropdownOpen = false;
        }
    }

    logout() {
        this.isDropdownOpen = false;
        this.authService.logout();
    }
}
