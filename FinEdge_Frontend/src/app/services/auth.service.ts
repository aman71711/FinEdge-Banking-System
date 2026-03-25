import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:8765/api/auth';
  private currentUser = new BehaviorSubject<any>(null);
  currentUser$ = this.currentUser.asObservable();

  private inactivityTimer: any = null;
  private readonly SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

  constructor(private http: HttpClient, private router: Router, private ngZone: NgZone) {
    const user = localStorage.getItem('bms_user');
    const token = localStorage.getItem('bms_token');
    if (user && token && !this.isTokenExpired()) {
      this.currentUser.next(JSON.parse(user));
      this.startInactivityTimer();
    } else if (user || token) {
      // Token expired or missing — clear stale data
      this.clearSession();
    }

    // Listen for user activity to reset inactivity timer
    if (typeof window !== 'undefined') {
      ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(event => {
        window.addEventListener(event, () => this.resetInactivityTimer(), { passive: true });
      });
    }
  }

  login(role: string, credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/${role}/login`, credentials);
  }

  verifyLoginOtp(otpToken: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-otp`, { otpToken, otp });
  }

  sendTransactionOtp(userId: string, action?: string, amount?: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/transaction/send-otp`, { userId, action, amount });
  }

  setUser(user: any) {
    if (user.token) {
      localStorage.setItem('bms_token', user.token);
    }
    localStorage.setItem('bms_user', JSON.stringify(user));
    this.currentUser.next(user);
    this.startInactivityTimer();
  }

  getUser() { return this.currentUser.value; }
  getRole() { return this.currentUser.value?.role; }
  isLoggedIn() { return !!this.currentUser.value && !this.isTokenExpired(); }

  getToken(): string | null {
    return localStorage.getItem('bms_token');
  }

  isTokenExpired(): boolean {
    const token = localStorage.getItem('bms_token');
    if (!token) return true;

    try {
      // Decode JWT payload (second segment)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiryMs = payload.exp * 1000; // JWT exp is in seconds
      return Date.now() >= expiryMs;
    } catch {
      return true;
    }
  }

  getTokenExpiryTime(): number | null {
    const token = localStorage.getItem('bms_token');
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000;
    } catch {
      return null;
    }
  }

  changePassword(role: string, body: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/${role}/change-password`, body);
  }

  forgotPassword(role: string, body: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/${role}/forgot-password`, body);
  }

  logout() {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  sessionExpiredLogout() {
    this.clearSession();
    this.router.navigate(['/login'], { queryParams: { sessionExpired: 'true' } });
  }

  private clearSession() {
    localStorage.removeItem('bms_token');
    localStorage.removeItem('bms_user');
    this.currentUser.next(null);
    this.stopInactivityTimer();
  }

  private startInactivityTimer() {
    this.stopInactivityTimer();
    this.ngZone.runOutsideAngular(() => {
      this.inactivityTimer = setTimeout(() => {
        this.ngZone.run(() => {
          if (this.currentUser.value) {
            this.sessionExpiredLogout();
          }
        });
      }, this.SESSION_TIMEOUT_MS);
    });
  }

  private resetInactivityTimer() {
    if (this.currentUser.value) {
      // Also check if JWT token itself has expired
      if (this.isTokenExpired()) {
        this.sessionExpiredLogout();
        return;
      }
      this.startInactivityTimer();
    }
  }

  private stopInactivityTimer() {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }
  }
}
