import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-card fade-in" style="max-width:460px">
        <h1>Change Password</h1>
        <p class="subtitle">For your security, please set a new password before proceeding</p>

        <div *ngIf="error" class="alert alert-error">{{error}}</div>
        <div *ngIf="success" class="alert alert-success">{{success}}</div>

        <div class="form-group">
          <label>Current / Temporary Password *</label>
          <input class="form-control" [type]="showOld ? 'text' : 'password'" [(ngModel)]="oldPassword"
                 placeholder="Enter current password" [class.is-invalid]="submitted && !oldPassword">
          <div class="error-text" *ngIf="submitted && !oldPassword">Current password is required</div>
        </div>

        <div class="form-group">
          <label>New Password *</label>
          <input class="form-control" [type]="showNew ? 'text' : 'password'" [(ngModel)]="newPassword"
                 placeholder="Create a strong password" (input)="onPasswordInput()"
                 [class.is-invalid]="submitted && strengthScore < 6">
        </div>

        <!-- Password Strength Meter -->
        <div class="pwd-strength" *ngIf="newPassword.length > 0">
          <div class="pwd-meter">
            <div class="pwd-meter-fill" [style.width]="(strengthScore / 6 * 100) + '%'"
                 [style.background]="strengthColor"></div>
          </div>
          <div class="pwd-label" [style.color]="strengthColor">{{strengthLabel}}</div>
          <div class="pwd-rules">
            <div [class]="hasMinLength ? 'pwd-rule pass' : 'pwd-rule fail'">
              <span class="pwd-icon">{{hasMinLength ? '✓' : '✗'}}</span> At least 8 characters
            </div>
            <div [class]="hasUpper ? 'pwd-rule pass' : 'pwd-rule fail'">
              <span class="pwd-icon">{{hasUpper ? '✓' : '✗'}}</span> At least 1 uppercase letter (A-Z)
            </div>
            <div [class]="hasLower ? 'pwd-rule pass' : 'pwd-rule fail'">
              <span class="pwd-icon">{{hasLower ? '✓' : '✗'}}</span> At least 1 lowercase letter (a-z)
            </div>
            <div [class]="hasDigit ? 'pwd-rule pass' : 'pwd-rule fail'">
              <span class="pwd-icon">{{hasDigit ? '✓' : '✗'}}</span> At least 1 digit (0-9)
            </div>
            <div [class]="hasSpecial ? 'pwd-rule pass' : 'pwd-rule fail'">
              <span class="pwd-icon">{{hasSpecial ? '✓' : '✗'}}</span> At least 1 special character
            </div>
            <div [class]="hasNoSpaces ? 'pwd-rule pass' : 'pwd-rule fail'">
              <span class="pwd-icon">{{hasNoSpaces ? '✓' : '✗'}}</span> No spaces allowed
            </div>
          </div>
        </div>

        <div class="form-group" style="margin-top:16px">
          <label>Confirm New Password *</label>
          <input class="form-control" [type]="showConfirm ? 'text' : 'password'" [(ngModel)]="confirmPassword"
                 placeholder="Re-enter new password" (keyup.enter)="change()"
                 [class.is-invalid]="submitted && confirmPassword && newPassword !== confirmPassword">
          <div class="error-text" *ngIf="confirmPassword && newPassword !== confirmPassword">Passwords do not match</div>
          <div *ngIf="confirmPassword && newPassword === confirmPassword && confirmPassword.length > 0"
               style="color:var(--success);font-size:12px;margin-top:4px">Passwords match</div>
        </div>

        <button class="btn btn-primary btn-lg" style="width:100%;margin-top:8px" (click)="change()" [disabled]="loading">
          {{loading ? 'Updating...' : 'Update Password & Continue'}}
        </button>
      </div>
    </div>
  `
})
export class ChangePasswordComponent {
  oldPassword = ''; newPassword = ''; confirmPassword = '';
  error = ''; success = ''; loading = false; submitted = false;
  showOld = false; showNew = false; showConfirm = false;

  // Strength checks
  hasMinLength = false; hasUpper = false; hasLower = false; hasDigit = false; hasSpecial = false; hasNoSpaces = true;
  strengthScore = 0; strengthLabel = ''; strengthColor = '';

  constructor(private auth: AuthService, private router: Router) { }

  onPasswordInput() {
    const p = this.newPassword;
    this.hasMinLength = p.length >= 8;
    this.hasUpper = /[A-Z]/.test(p);
    this.hasLower = /[a-z]/.test(p);
    this.hasDigit = /[0-9]/.test(p);
    this.hasSpecial = /[@#$%^&*!]/.test(p);
    this.hasNoSpaces = !p.includes(' ');

    this.strengthScore = [this.hasMinLength, this.hasUpper, this.hasLower, this.hasDigit, this.hasSpecial, this.hasNoSpaces]
      .filter(Boolean).length;

    if (this.strengthScore <= 1) { this.strengthLabel = 'Very Weak'; this.strengthColor = '#c0392b'; }
    else if (this.strengthScore <= 2) { this.strengthLabel = 'Weak'; this.strengthColor = '#e74c3c'; }
    else if (this.strengthScore <= 3) { this.strengthLabel = 'Fair'; this.strengthColor = '#f39c12'; }
    else if (this.strengthScore <= 4) { this.strengthLabel = 'Good'; this.strengthColor = '#27ae60'; }
    else if (this.strengthScore === 5) { this.strengthLabel = 'Strong'; this.strengthColor = '#1a8754'; }
    else { this.strengthLabel = 'Strong'; this.strengthColor = '#1a8754'; }
  }

  change() {
    this.submitted = true; this.error = '';
    this.oldPassword = this.oldPassword.trim();
    this.newPassword = this.newPassword.trim();
    this.confirmPassword = this.confirmPassword.trim();
    if (!this.oldPassword) { this.error = 'Current password is required'; return; }
    this.onPasswordInput();
    if (this.strengthScore < 6) { this.error = 'Password does not meet all requirements'; return; }
    if (this.newPassword !== this.confirmPassword) { this.error = 'Passwords do not match'; return; }
    if (this.oldPassword === this.newPassword) { this.error = 'New password cannot be the same as current password'; return; }

    this.loading = true;
    const user = this.auth.getUser();
    const role = user.role.toLowerCase();
    let body: any = { oldPassword: this.oldPassword, newPassword: this.newPassword };
    if (role === 'manager') body.username = user.username || user.id;
    else if (role === 'employee') body.employeeId = user.id;
    else if (role === 'customer') body.cifNumber = user.id;

    this.auth.changePassword(role, body).subscribe({
      next: () => {
        user.firstLogin = false;
        this.auth.setUser(user);
        if (role === 'manager') this.router.navigate(['/manager']);
        else if (role === 'employee') this.router.navigate(['/employee']);
        else if (role === 'customer') this.router.navigate(['/customer']);
      },
      error: (err: any) => { this.error = err.error?.error || 'Failed to update password'; this.loading = false; }
    });
  }
}
