import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { tap } from 'rxjs';
import { ApiService } from './api.service';
import { AdminUser } from './models';

const TOKEN_KEY = 'ts2i_admin_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly token = signal<string | null>(this.readToken());
  readonly user = signal<AdminUser | null>(null);
  readonly isAuthenticated = computed(() => !!this.token());

  login(email: string, password: string) {
    return this.api.login(email, password).pipe(
      tap((res) => {
        this.token.set(res.token);
        this.user.set(res.user);
        this.writeToken(res.token);
      }),
    );
  }

  loadMe() {
    return this.api.me().pipe(tap((u) => this.user.set(u)));
  }

  logout(): void {
    this.token.set(null);
    this.user.set(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  private readToken(): string | null {
    return isPlatformBrowser(this.platformId)
      ? localStorage.getItem(TOKEN_KEY)
      : null;
  }

  private writeToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(TOKEN_KEY, token);
    }
  }
}
