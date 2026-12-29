import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { langGuard } from './core/guards';
import { SettingsService } from './core/settings.service';
import { PageHostComponent } from './pages/page-host/page-host.component';
import { ProjectDetailComponent } from './pages/project-detail/project-detail.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';

/**
 * Where an unprefixed URL lands. Resolved per navigation, so changing the
 * default language in the admin takes effect without a rebuild.
 */
const toDefaultLanguage = (): string => `/${inject(SettingsService).defaultLanguage()}`;

/** Page slugs are French on purpose: FR is the primary audience (docs/DECISIONS.md). */
const page = (path: string, slug: string) => ({ path, component: PageHostComponent, data: { slug } });

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: toDefaultLanguage },
  {
    path: ':lang',
    canActivate: [langGuard],
    // Re-check on every navigation, not only when :lang changes: /ar/admin is
    // allowed with Arabic switched off, /ar/laser is not.
    runGuardsAndResolvers: 'always',
    children: [
      page('', 'home'),
      page('solutions', 'solutions'),
      page('laser', 'laser'),
      page('realisations', 'realisations'),
      { path: 'realisations/:slug', component: ProjectDetailComponent },
      page('a-propos', 'a-propos'),
      page('contact', 'contact'),
      {
        path: 'admin',
        loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
      },
      { path: '**', component: NotFoundComponent },
    ],
  },
  { path: '**', redirectTo: toDefaultLanguage },
];
