import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Session Timeout Warning Modal -->
    <div *ngIf="showTimeoutWarning" class="timeout-overlay">
      <div class="timeout-modal">
        <div class="timeout-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <h2>Session Expiring Soon</h2>
        <p>Your session will expire in <strong>{{timeoutCountdown}}</strong> seconds due to inactivity.</p>
        <p class="timeout-subtext">For your security, you will be automatically logged out.</p>
        <div class="timeout-actions">
          <button class="btn btn-primary" (click)="extendSession()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            Stay Logged In
          </button>
          <button class="btn btn-outline" (click)="auth.logout()">Sign Out Now</button>
        </div>
      </div>
    </div>

    <nav class="navbar" *ngIf="auth.isLoggedIn() && !auth.getUser()?.firstLogin">
      <a class="logo" routerLink="/">
        <svg width="32" height="32" viewBox="0 0 100 100" class="logo-svg">
          <defs>
            <linearGradient id="nav-finedge-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#1e40af"/>
              <stop offset="100%" stop-color="#3b82f6"/>
            </linearGradient>
            <linearGradient id="nav-finedge-accent" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#10b981"/>
              <stop offset="100%" stop-color="#34d399"/>
            </linearGradient>
          </defs>
          <rect width="100" height="100" rx="24" fill="url(#nav-finedge-grad)"/>
          <path d="M32 72 L 32 30 L 72 30" fill="none" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M32 50 L 56 50" fill="none" stroke="url(#nav-finedge-accent)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="72" cy="72" r="8" fill="#10b981" />
        </svg>
        <span class="logo-text">FinEdge</span>
      </a>
      <div class="nav-links">
        <ng-container *ngIf="auth.getRole() === 'MANAGER'">
          <a class="nav-link" routerLink="/manager" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Dashboard
          </a>
          <a class="nav-link" routerLink="/manager/employees" routerLinkActive="active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Employees
          </a>
          <a class="nav-link" routerLink="/manager/customers" routerLinkActive="active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            Customers
          </a>
        </ng-container>
        <ng-container *ngIf="auth.getRole() === 'EMPLOYEE'">
          <a class="nav-link" routerLink="/employee" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Dashboard
          </a>
          <a class="nav-link" routerLink="/employee/customers" routerLinkActive="active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            Customers
          </a>
        </ng-container>
        <ng-container *ngIf="auth.getRole() === 'CUSTOMER'">
          <a class="nav-link" routerLink="/customer" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Dashboard
          </a>
          <a class="nav-link" routerLink="/customer/deposit" routerLinkActive="active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
            Deposit
          </a>
          <a class="nav-link" routerLink="/customer/withdraw" routerLinkActive="active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
            Withdraw
          </a>
          <a class="nav-link" routerLink="/customer/transfer" routerLinkActive="active" *ngIf="!auth.getUser()?.isMinor">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
            Transfer
          </a>
          <a class="nav-link" routerLink="/customer/transactions" routerLinkActive="active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            Statement
          </a>
          <a class="nav-link" routerLink="/customer/profile" routerLinkActive="active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Profile
          </a>
        </ng-container>
      </div>
      <div class="user-info">
        <div class="user-badge">
          <div class="user-avatar">{{getInitials()}}</div>
          <div class="user-details">
            <span class="user-name">{{auth.getUser()?.name || auth.getUser()?.username}}</span>
            <span class="user-role">{{getRoleLabel()}}</span>
          </div>
        </div>

        <button class="btn btn-sm" (click)="auth.logout()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Sign Out
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 20px;
      font-weight: 800;
      color: var(--text-dark);
      text-decoration: none;
      letter-spacing: -0.03em;
    }
    .logo-svg {
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      border-radius: 8px; /* matching the rx=24 / 100 */
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    .logo:hover .logo-svg {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
    }
    .logo-text {
      background: linear-gradient(135deg, #1e293b, #334155);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .nav-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .nav-link svg {
      opacity: 0.7;
      flex-shrink: 0;
    }
    .nav-link.active svg,
    .nav-link:hover svg {
      opacity: 1;
    }
    .user-badge {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .user-avatar {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      color: #fff;
      letter-spacing: 0.5px;
    }
    .user-details {
      display: flex;
      flex-direction: column;
    }
    .user-name {
      font-size: 13px;
      font-weight: 600;
      color: rgba(255,255,255,0.9);
      line-height: 1.2;
    }
    .user-role {
      font-size: 11px;
      color: rgba(255,255,255,0.45);
      font-weight: 400;
    }
    @media (max-width: 768px) {
      .user-details { display: none; }
    }
    .timeout-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.2s ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .timeout-modal {
      background: #fff;
      border-radius: 16px;
      padding: 32px 40px;
      text-align: center;
      max-width: 400px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s ease;
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .timeout-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: linear-gradient(135deg, #fef3c7, #fde68a);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      color: #d97706;
      animation: pulse 1.5s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    .timeout-modal h2 {
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 12px;
    }
    .timeout-modal p {
      font-size: 14px;
      color: #475569;
      margin: 0 0 8px;
    }
    .timeout-modal p strong {
      color: #dc2626;
      font-size: 18px;
    }
    .timeout-subtext {
      font-size: 12px !important;
      color: #94a3b8 !important;
    }
    .timeout-actions {
      display: flex;
      gap: 12px;
      margin-top: 24px;
      justify-content: center;
    }
    .timeout-actions .btn {
      padding: 10px 20px;
      font-size: 13px;
    }
    .timeout-actions .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

  `]
})
export class NavbarComponent implements OnInit, OnDestroy {
  showTimeoutWarning = false;
  timeoutCountdown = 60;
  private warningTimer: any = null;
  private countdownTimer: any = null;
  private readonly WARNING_BEFORE_MS = 60 * 1000; // Show warning 60 seconds before timeout
  private readonly SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

  constructor(public auth: AuthService) { }

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.startWarningTimer();
      // Reset timer on user activity
      ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(event => {
        window.addEventListener(event, () => this.resetWarningTimer(), { passive: true });
      });
    }
  }

  ngOnDestroy() {
    this.clearTimers();
  }

  private startWarningTimer() {
    this.clearTimers();
    const warningTime = this.SESSION_TIMEOUT_MS - this.WARNING_BEFORE_MS;
    this.warningTimer = setTimeout(() => {
      if (this.auth.isLoggedIn()) {
        this.showTimeoutWarning = true;
        this.timeoutCountdown = 60;
        this.startCountdown();
      }
    }, warningTime);
  }

  private startCountdown() {
    this.countdownTimer = setInterval(() => {
      this.timeoutCountdown--;
      if (this.timeoutCountdown <= 0) {
        this.clearTimers();
        this.auth.sessionExpiredLogout();
      }
    }, 1000);
  }

  private resetWarningTimer() {
    if (this.auth.isLoggedIn() && !this.showTimeoutWarning) {
      this.startWarningTimer();
    }
  }

  private clearTimers() {
    if (this.warningTimer) {
      clearTimeout(this.warningTimer);
      this.warningTimer = null;
    }
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  extendSession() {
    this.showTimeoutWarning = false;
    this.clearTimers();
    this.startWarningTimer();
  }

  getRoleLabel() {
    const role = this.auth.getRole();
    if (role === 'MANAGER') return 'Branch Manager';
    if (role === 'EMPLOYEE') return 'Bank Employee';
    if (role === 'CUSTOMER') return 'Customer';
    return role;
  }
  getInitials() {
    const name = this.auth.getUser()?.name || this.auth.getUser()?.username || '';
    const parts = name.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  }


}
