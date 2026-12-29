import { Routes } from '@angular/router';
import { authGuard } from '../core/guards';
import { AdminLoginComponent } from './login/admin-login.component';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { AdminPagesComponent } from './pages/admin-pages.component';
import { AdminPageEditorComponent } from './page-editor/admin-page-editor.component';
import { AdminMediaComponent } from './media/admin-media.component';
import { AdminSettingsComponent } from './settings/admin-settings.component';
import { AdminSubmissionsComponent } from './submissions/admin-submissions.component';
import { AdminProjectsComponent } from './projects/admin-projects.component';
import { AdminProjectEditorComponent } from './project-editor/admin-project-editor.component';

export const ADMIN_ROUTES: Routes = [
  { path: 'login', component: AdminLoginComponent },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'pages' },
      { path: 'pages', component: AdminPagesComponent },
      { path: 'pages/:id', component: AdminPageEditorComponent },
      { path: 'media', component: AdminMediaComponent },
      { path: 'settings', component: AdminSettingsComponent },
      { path: 'submissions', component: AdminSubmissionsComponent },
      { path: 'projects', component: AdminProjectsComponent },
      { path: 'projects/:id', component: AdminProjectEditorComponent },
    ],
  },
];
