import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './tokens';
import {
  AdminUser,
  Locale,
  MediaAsset,
  PageData,
  Project,
  ProjectDetail,
  SiteSettings,
  Submission,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL) + '/api';

  // ── Public ────────────────────────────────────────────────
  getSettings(): Observable<SiteSettings> {
    return this.http.get<SiteSettings>(`${this.base}/settings`);
  }
  getPage(slug: string): Observable<PageData> {
    return this.http.get<PageData>(`${this.base}/pages/${slug}`);
  }
  submit(kind: string, data: Record<string, unknown>, locale: Locale) {
    return this.http.post<{ id: string; success: boolean }>(
      `${this.base}/submissions`,
      { kind, data, locale },
    );
  }
  getProjects(opts: { category?: string; featured?: boolean; limit?: number } = {}) {
    const q = new URLSearchParams();
    if (opts.category) q.set('category', opts.category);
    if (opts.featured) q.set('featured', 'true');
    if (opts.limit) q.set('limit', String(opts.limit));
    const qs = q.toString();
    return this.http.get<Project[]>(`${this.base}/projects${qs ? '?' + qs : ''}`);
  }
  getProject(slug: string) {
    return this.http.get<ProjectDetail>(`${this.base}/projects/${slug}`);
  }

  // ── Auth ──────────────────────────────────────────────────
  login(email: string, password: string) {
    return this.http.post<{ token: string; user: AdminUser }>(
      `${this.base}/auth/login`,
      { email, password },
    );
  }
  me() {
    return this.http.get<AdminUser>(`${this.base}/auth/me`);
  }
  changePassword(currentPassword: string, newPassword: string) {
    return this.http.post(`${this.base}/auth/change-password`, {
      currentPassword,
      newPassword,
    });
  }

  // ── Admin: pages & sections ───────────────────────────────
  adminPages() {
    return this.http.get<PageData[]>(`${this.base}/admin/pages`);
  }
  adminPage(id: string) {
    return this.http.get<PageData>(`${this.base}/admin/pages/${id}`);
  }
  updatePage(id: string, dto: Partial<PageData>) {
    return this.http.patch(`${this.base}/admin/pages/${id}`, dto);
  }
  addSection(pageId: string, dto: { type: string; content: any }) {
    return this.http.post(`${this.base}/admin/pages/${pageId}/sections`, dto);
  }
  updateSection(
    sectionId: string,
    dto: { content?: any; isVisible?: boolean; type?: string },
  ) {
    return this.http.patch(
      `${this.base}/admin/pages/sections/${sectionId}`,
      dto,
    );
  }
  deleteSection(sectionId: string) {
    return this.http.delete(`${this.base}/admin/pages/sections/${sectionId}`);
  }
  reorderSections(pageId: string, orderedIds: string[]) {
    return this.http.patch(
      `${this.base}/admin/pages/${pageId}/sections/reorder`,
      { orderedIds },
    );
  }

  // ── Admin: settings ───────────────────────────────────────
  adminSettings() {
    return this.http.get<SiteSettings>(`${this.base}/admin/settings`);
  }
  saveSetting(key: string, value: Record<string, unknown>) {
    return this.http.put(`${this.base}/admin/settings/${key}`, { value });
  }

  // ── Admin: media ──────────────────────────────────────────
  listMedia() {
    return this.http.get<MediaAsset[]>(`${this.base}/admin/media`);
  }
  uploadMedia(file: File) {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<MediaAsset>(`${this.base}/admin/media`, form);
  }
  deleteMedia(id: string) {
    return this.http.delete(`${this.base}/admin/media/${id}`);
  }

  // ── Admin: submissions & newsletter ───────────────────────
  listSubmissions(kind?: string, status?: string) {
    const q = new URLSearchParams();
    if (kind) q.set('kind', kind);
    if (status) q.set('status', status);
    const qs = q.toString();
    return this.http.get<Submission[]>(
      `${this.base}/admin/submissions${qs ? '?' + qs : ''}`,
    );
  }
  submissionCounts() {
    return this.http.get<{ total: number; unread: number }>(
      `${this.base}/admin/submissions/counts`,
    );
  }
  updateSubmission(id: string, status: string) {
    return this.http.patch(`${this.base}/admin/submissions/${id}`, { status });
  }
  deleteSubmission(id: string) {
    return this.http.delete(`${this.base}/admin/submissions/${id}`);
  }

  // ── Admin: projects (réalisations) ────────────────────────
  adminProjects() {
    return this.http.get<Project[]>(`${this.base}/admin/projects`);
  }
  adminProject(id: string) {
    return this.http.get<Project>(`${this.base}/admin/projects/${id}`);
  }
  createProject(dto: Partial<Project>) {
    return this.http.post<Project>(`${this.base}/admin/projects`, dto);
  }
  updateProject(id: string, dto: Partial<Project>) {
    return this.http.patch<Project>(`${this.base}/admin/projects/${id}`, dto);
  }
  deleteProject(id: string) {
    return this.http.delete(`${this.base}/admin/projects/${id}`);
  }
  reorderProjects(orderedIds: string[]) {
    return this.http.patch<Project[]>(`${this.base}/admin/projects/reorder`, { orderedIds });
  }
}
