import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../backoffice/core/services/auth.service';
import { FrontNavbar } from '../navbar/navbar';

@Component({
    selector: 'app-verify-email',
    standalone: true,
    imports: [CommonModule, RouterModule, FrontNavbar],
    templateUrl: './verify-email.component.html',
    styleUrl: './verify-email.component.scss'
})
export class VerifyEmailComponent implements OnInit {
    loading = true;
    status: 'success' | 'invalid' | 'expired' | 'error' = 'success';
    errorMessage = '';

    constructor(
        private route: ActivatedRoute,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            const token = params['token'];
            if (token) {
                this.verifyToken(token);
            } else {
                this.loading = false;
                this.status = 'invalid';
            }
        });
    }

    verifyToken(token: string): void {
        this.authService.verifyEmail(token).subscribe({
            next: () => {
                this.status = 'success';
                this.loading = false;
            },
            error: (err) => {
                this.loading = false;
                const msg = err.error?.message || '';
                if (msg.includes('expiré') || msg.toLowerCase().includes('expired')) {
                    this.status = 'expired';
                } else if (msg.includes('invalide') || msg.toLowerCase().includes('invalid')) {
                    this.status = 'invalid';
                } else {
                    this.status = 'error';
                    this.errorMessage = msg || 'Une erreur est survenue lors de la vérification.';
                }
            }
        });
    }
}
