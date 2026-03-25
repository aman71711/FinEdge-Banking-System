import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-card fade-in">
        <div class="login-brand">
          <div class="brand-icon">
            <svg viewBox="0 0 100 100" fill="none">
              <defs>
                <linearGradient id="forgot-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#1e40af"/>
                  <stop offset="100%" stop-color="#3b82f6"/>
                </linearGradient>
                <linearGradient id="forgot-accent" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#10b981"/>
                  <stop offset="100%" stop-color="#34d399"/>
                </linearGradient>
              </defs>
              <rect width="100" height="100" rx="24" fill="url(#forgot-grad)"/>
              <path d="M32 72 L 32 30 L 72 30" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M32 50 L 56 50" stroke="url(#forgot-accent)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="72" cy="72" r="8" fill="#10b981" />
            </svg>
          </div>
          <h1>FinEdge</h1>
          <p class="brand-tagline">Account Recovery</p>
        </div>

        <div *ngIf="error" class="alert alert-error">{{error}}</div>
        <div *ngIf="success" class="alert alert-success">{{success}}</div>

        <div *ngIf="!success">
          <div class="form-group">
            <label>Account Type</label>
            <select class="form-control" [(ngModel)]="role" (change)="onRoleChange()"
                    [class.is-invalid]="submitted && !role">
              <option value="">— Select Account Type —</option>
              <option value="employee">Bank Employee</option>
              <option value="customer">Customer</option>
            </select>
            <div class="error-text" *ngIf="submitted && !role">Please select an account type</div>
          </div>

          <div *ngIf="role === 'customer'">
            <div class="form-group">
              <label>Customer ID (CIF Number) *</label>
              <input class="form-control" [(ngModel)]="cifNumber" placeholder="e.g. CIF1000001"
                     [class.is-invalid]="submitted && !cifNumber.trim()">
              <div class="error-text" *ngIf="submitted && !cifNumber.trim()">Customer ID is required</div>
            </div>
          </div>

          <div *ngIf="role === 'employee'">
            <div class="form-group">
              <label>Employee ID *</label>
              <input class="form-control" [(ngModel)]="employeeId" placeholder="e.g. EMP10001"
                     [class.is-invalid]="submitted && !employeeId.trim()">
              <div class="error-text" *ngIf="submitted && !employeeId.trim()">Employee ID is required</div>
            </div>
          </div>

          <div *ngIf="role" class="form-group">
            <label>Registered Email *</label>
            <input class="form-control" type="email" [(ngModel)]="email" placeholder="Enter your registered email"
                   [class.is-invalid]="submitted && !email.trim()">
            <div class="error-text" *ngIf="submitted && !email.trim()">Email is required</div>
          </div>

          <button *ngIf="role" class="btn btn-primary btn-lg" style="width:100%" (click)="resetPassword()" [disabled]="loading">
            {{loading ? 'Processing...' : 'Reset Password'}}
          </button>
        </div>

        <div *ngIf="success" style="text-align:center;margin-top:16px">
          <button class="btn btn-primary btn-lg" style="width:100%" (click)="goToLogin()">Back to Login</button>
        </div>

        <p style="text-align:center;margin-top:20px">
          <a style="color:var(--primary-light);cursor:pointer;font-size:13px;text-decoration:none" (click)="goToLogin()">Back to Sign In</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .login-brand {
      text-align: center;
      margin-bottom: 28px;
    }
    .brand-icon {
      margin-bottom: 24px;
      display: inline-block;
    }
    .brand-icon svg {
      width: 76px;
      height: 76px;
      border-radius: 18px;
      box-shadow: 0 12px 32px rgba(30, 64, 175, 0.35);
    }
    .login-brand h1 {
      font-size: 30px;
      font-weight: 800;
      color: var(--text-dark);
      margin: 0;
      letter-spacing: -0.03em;
    }
    .brand-tagline {
      font-size: 13px;
      color: var(--text-muted);
      margin-top: 4px;
      font-weight: 400;
      letter-spacing: 0.02em;
    }
  `]
})
export class ForgotPasswordComponent {
  role = '';
  cifNumber = ''; employeeId = ''; email = '';
  error = ''; success = ''; loading = false; submitted = false;

  constructor(private auth: AuthService, private router: Router) { }

  onRoleChange() { this.error = ''; this.submitted = false; this.success = ''; }

  resetPassword() {
    this.submitted = true; this.error = ''; this.success = '';

    if (!this.role) { this.error = 'Please select an account type'; return; }

    let body: any = { email: this.email.trim() };

    if (this.role === 'customer') {
      if (!this.cifNumber.trim()) { this.error = 'Customer ID is required'; return; }
      if (!this.email.trim()) { this.error = 'Email is required'; return; }
      body.cifNumber = this.cifNumber.trim();
    } else if (this.role === 'employee') {
      if (!this.employeeId.trim()) { this.error = 'Employee ID is required'; return; }
      if (!this.email.trim()) { this.error = 'Email is required'; return; }
      body.employeeId = this.employeeId.trim();
    }

    this.loading = true;
    this.auth.forgotPassword(this.role, body).subscribe({
      next: (res: any) => {
        this.success = res.message;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err.error?.error || 'Password reset failed. Please verify your details.';
        this.loading = false;
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
