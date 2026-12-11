import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface PortalUser {
  id: string;
  username: string;
  roles: string[];
}

export interface NewPortalUser {
  username: string;
  password: string;
  role: string;
}

export interface NewPortalRegistration {
  username: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class PortalAuthService {
  constructor(private readonly http: HttpClient) {}

  initializeCsrf(): Observable<void> {
    return this.http.get<void>('/api/auth/csrf', { withCredentials: true });
  }

  signIn(username: string, password: string): Observable<PortalUser> {
    return this.http.post<PortalUser>(
      '/api/auth/login',
      { username, password },
      { withCredentials: true }
    );
  }

  registerAccount(registration: NewPortalRegistration): Observable<PortalUser> {
    return this.http.post<PortalUser>(
      '/api/auth/register',
      registration,
      { withCredentials: true }
    );
  }

  signOut(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}, { withCredentials: true });
  }

  currentUser(): Observable<PortalUser> {
    return this.http.get<PortalUser>('/api/auth/me', { withCredentials: true });
  }

  roles(): Observable<string[]> {
    return this.http.get<string[]>('/api/admin/roles', { withCredentials: true });
  }

  users(): Observable<PortalUser[]> {
    return this.http.get<PortalUser[]>('/api/admin/users', { withCredentials: true });
  }

  createUser(user: NewPortalUser): Observable<PortalUser> {
    return this.http.post<PortalUser>('/api/admin/users', user, { withCredentials: true });
  }
}
