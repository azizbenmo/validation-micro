import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { DashboardLayoutComponent } from './backoffice/layout/dashboard-layout.component';
import { DashboardComponent } from './backoffice/pages/dashboard/dashboard.component';
import { MedicalFollowUpComponent } from './backoffice/pages/medical-follow-up/medical-follow-up.component';
import { ExamAnalysisComponent } from './backoffice/pages/exam-analysis/exam-analysis.component';
import { AddMedicalTreatmentComponent } from './backoffice/pages/medical-treatment/add-medical-treatment.component';
import { HospitalisationComponent } from './backoffice/pages/hospitalisation/hospitalisation.component';
import { DossierMedicalComponent } from './backoffice/pages/dossier-medical/dossier-medical.component';
import { GreffeRenaleComponent } from './backoffice/pages/greffe-renale/greffe-renale.component';
import { ExamenBiologiqueComponent } from './backoffice/pages/examen-biologique/examen-biologique.component';
import { ResultatBiologiqueComponent } from './backoffice/pages/resultat-biologique/resultat-biologique.component';
import { PrescriptionComponent } from './backoffice/pages/prescription/prescription.component';
import { TraitementComponent } from './backoffice/pages/traitement/traitement.component';
import { AlerteComponent } from './backoffice/pages/alerte/alerte.component';
import { PatientsDossierComponent } from './backoffice/pages/patients-dossier/patients-dossier.component';
import { RapportCliniqueComponent } from './backoffice/pages/rapport-clinique/rapport-clinique.component';
import { IndicateurCliniqueComponent } from './backoffice/pages/indicateur-clinique/indicateur-clinique.component';
import { StatistiqueGlobaleComponent } from './backoffice/pages/statistique-globale/statistique-globale.component';
import { UtilisateurComponent } from './backoffice/pages/utilisateur/utilisateur.component';
import { RoleComponent } from './backoffice/pages/role/role.component';
import { PermissionComponent } from './backoffice/pages/permission/permission.component';
import { ParentComponent } from './backoffice/pages/parent/parent.component';
import { AdminDoctorReviewComponent } from './backoffice/pages/admin-doctor-review/admin-doctor-review.component';
import { DoctorService } from './backoffice/core/services/doctor.service';
import { ParentService } from './backoffice/core/services/parent.service';

import { DoctorRegistrationComponent as DoctorBackComponent } from './backoffice/pages/doctor-registration/doctor-registration.component';
/*import { SignIn } from './frontoffice/auth/sign-in/sign-in';
import { SignUp } from './frontoffice/auth/sign-up/sign-up';
*/

// Front Office imports
import { Home } from './front/home/home';
import { DoctorRegistrationComponent } from './front/doctor-registration/doctor-registration.component';
import { ParentRegistrationComponent } from './front/parent-registration/parent-registration.component';
import { LoginComponent } from './front/login/login.component';
import { ForgotPasswordComponent } from './front/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './front/reset-password/reset-password.component';
import { PatientListComponent } from './front/patient/patient-list.component';
import { PatientFormComponent } from './front/patient/patient-form.component';
import { ProfileComponent } from './front/profile/profile.component';
import { VerifyEmailComponent } from './front/verify-email/verify-email.component';

import { of, switchMap, catchError, map } from 'rxjs';

export const routes: Routes = [
  // Page d'accueil
  {
    path: '',
    component: Home,
  },
  {
    path: 'home',
    component: Home,
  },


  // Pages d'authentification
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'verify-email',
    component: VerifyEmailComponent,
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordComponent,
  },
  {
    path: 'reset-password',
    component: ResetPasswordComponent,
  },
  {
    path: 'doctor-registration',
    component: DoctorRegistrationComponent,
  },
  {
    path: 'parent-registration',
    component: ParentRegistrationComponent,
  },

  {
    path: 'patient-list',
    component: PatientListComponent,
  },
  {
    path: 'patient-form',
    component: PatientFormComponent,
  },
  {
    path: 'profile',
    component: ProfileComponent,
  },
  {
    path: 'settings',
    component: ProfileComponent,
  },
  // Pages de gestion des patients (exemples)

  // Routes du backoffice sous dashboard-layout
  {
    path: 'dashboard-layout',
    component: DashboardLayoutComponent,
    //canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'dossier-medical', component: DossierMedicalComponent },
      { path: 'patients-dossier', component: PatientsDossierComponent },
      { path: 'greffe-renale', component: GreffeRenaleComponent },
      { path: 'medical-follow-up', component: MedicalFollowUpComponent },
      { path: 'examen-biologique', component: ExamenBiologiqueComponent },
      { path: 'resultat-biologique', component: ResultatBiologiqueComponent },
      { path: 'exam-analysis', component: ExamAnalysisComponent },
      { path: 'prescription', component: PrescriptionComponent },
      { path: 'medical-treatment', component: AddMedicalTreatmentComponent },
      { path: 'traitement', component: TraitementComponent },
      { path: 'hospitalisation', component: HospitalisationComponent },
      { path: 'alerte', component: AlerteComponent },
      { path: 'rapport-clinique', component: RapportCliniqueComponent },
      { path: 'indicateur-clinique', component: IndicateurCliniqueComponent },
      { path: 'statistique-globale', component: StatistiqueGlobaleComponent },
      { path: 'doctor-registrationback', component: DoctorBackComponent },
      {
        path: 'utilisateur',
        component: UtilisateurComponent,
      },
      // parent reste enfant car il a un resolve spécifique
      {
        path: 'parent',
        component: ParentComponent,
        resolve: {
          parentsPage: () =>
            inject(ParentService).searchParents(null, 0, 10).pipe(
              catchError((err) => {
                const msg = err?.message || '';
                if (msg.includes('Http failure during parsing')) {
                  return inject(ParentService).getParentsRaw().pipe(
                    map((text: string) => {
                      const cleaned = text.replace(/"children":\[[\s\S]*?\]/g, '"children":[]');
                      try {
                        const parsed = JSON.parse(cleaned);
                        const content = Array.isArray(parsed) ? parsed : [];
                        return {
                          content,
                          page: 0,
                          size: 10,
                          totalElements: content.length,
                          totalPages: 1,
                          sort: 'user.createdAt,desc',
                          hasNext: false,
                          hasPrevious: false
                        };
                      } catch {
                        return {
                          content: [],
                          page: 0,
                          size: 10,
                          totalElements: 0,
                          totalPages: 0,
                          sort: 'user.createdAt,desc',
                          hasNext: false,
                          hasPrevious: false
                        };
                      }
                    })
                  );
                }
                return of({
                  content: [],
                  page: 0,
                  size: 10,
                  totalElements: 0,
                  totalPages: 0,
                  sort: 'user.createdAt,desc',
                  hasNext: false,
                  hasPrevious: false
                });
              })
            ),
        }
      },
      {
        path: 'admin-doctor-review',
        component: AdminDoctorReviewComponent,
        resolve: {
          doctors: () => inject(DoctorService).getDoctors()
        }
      },
      { path: 'role', component: RoleComponent },
      { path: 'permission', component: PermissionComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },


];
