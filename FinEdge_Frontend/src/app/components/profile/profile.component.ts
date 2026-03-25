import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CustomerService } from '../../services/customer.service';
import { INDIAN_CITIES } from '../../data/indian-cities';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container fade-in">
      <div class="page-header">
        <div>
          <h1>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            My Profile
          </h1>
          <div class="page-subtitle" *ngIf="customer">{{customer.customerName}} &mdash; {{customer.cifNumber}}</div>
        </div>
      </div>
      <div *ngIf="error" class="alert alert-error">{{error}}</div>

      <!-- Success Modal -->
      <div *ngIf="showSuccessModal" class="modal-overlay" (click)="showSuccessModal=false">
        <div class="receipt-card" (click)="$event.stopPropagation()">
          <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;box-shadow:0 4px 14px rgba(16,185,129,0.3)">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2 style="color:var(--text-primary);margin-bottom:8px">Profile Updated Successfully</h2>
          <p style="color:var(--text-muted);font-size:14px;margin-bottom:20px">Your profile information has been saved.</p>
          <button class="btn btn-primary btn-lg" (click)="showSuccessModal=false" style="min-width:120px">Done</button>
        </div>
      </div>

      <div *ngIf="customer" class="card">
        <!-- Read-only Fields -->
        <div class="card-header"><h2>Account Information</h2></div>
        <div class="form-row">
          <div class="form-group"><label>CIF Number</label><input class="form-control" [value]="customer.cifNumber" readonly></div>
          <div class="form-group"><label>Account Number</label><input class="form-control" [value]="customer.accountNumber" readonly></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Aadhaar Number</label><input class="form-control" [value]="customer.aadhaarNumber" readonly></div>
          <div class="form-group"><label>PAN Number</label><input class="form-control" [value]="customer.panNumber" readonly></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Account Type</label><input class="form-control" [value]="customer.accountType" readonly></div>
          <div class="form-group"><label>Date of Birth</label><input class="form-control" [value]="customer.dob" readonly></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>IFSC Code</label><input class="form-control" [value]="customer.ifscCode" readonly></div>
          <div class="form-group"><label>Gender</label><input class="form-control" [value]="customer.gender" readonly></div>
        </div>

        <hr style="border-color:var(--border-light);margin:24px 0">

        <div *ngIf="customer.isMinor" class="alert alert-error" style="margin-bottom:16px">
          Minor accounts can only be updated by bank staff. Please visit your nearest branch.
        </div>

        <!-- Editable Fields -->
        <div class="card-header"><h2>Personal Information {{customer.isMinor ? '(View Only)' : ''}}</h2></div>

        <div style="padding:12px 16px;background:linear-gradient(135deg,#f8f9fa,#e9ecef);border-radius:8px;margin-bottom:16px;border-left:4px solid var(--primary)">
          <div style="display:flex;align-items:center;gap:8px;color:var(--text-muted);font-size:13px">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            <span>To update your <strong>Name</strong> or <strong>Phone Number</strong>, please visit your nearest branch with valid ID proof or contact customer support.</span>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Full Name <span style="color:var(--text-muted);font-weight:400">(Contact branch to update)</span></label>
            <input class="form-control" [value]="customer.customerName" readonly style="background:#f5f5f5;cursor:not-allowed">
          </div>
          <div class="form-group">
            <label>Email Address *</label>
            <input class="form-control" [(ngModel)]="customer.email" [readonly]="customer.isMinor"
                   [class.is-invalid]="submitted && !validEmail()">
            <div class="error-text" *ngIf="submitted && !validEmail()">Enter a valid email address</div>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Phone Number <span style="color:var(--text-muted);font-weight:400">(Contact branch to update)</span></label>
            <input class="form-control" [value]="customer.phone" readonly style="background:#f5f5f5;cursor:not-allowed">
          </div>
          <div class="form-group">
            <label>City *</label>
            <div class="autocomplete-wrapper">
              <input class="form-control" [(ngModel)]="cityQuery" [readonly]="customer.isMinor" placeholder="Type to search city..." autocomplete="off"
                     (input)="onCityInput()" (focus)="onCityInput()" (blur)="closeCityDropdown()">
              <div class="autocomplete-dropdown" *ngIf="showCityDropdown && filteredCities.length > 0">
                <div class="autocomplete-item" *ngFor="let c of filteredCities" (mousedown)="selectCity(c)">{{c}}</div>
              </div>
              <div class="autocomplete-dropdown" *ngIf="showCityDropdown && filteredCities.length === 0 && cityQuery.length >= 2">
                <div class="autocomplete-no-result">No matching city found</div>
              </div>
            </div>
          </div>
        </div>
        <div class="form-group">
          <label>Address * <span style="font-weight:400;color:var(--text-muted)">({{customer.address?.length || 0}}/200)</span></label>
          <textarea class="form-control" [(ngModel)]="customer.address" rows="3" [readonly]="customer.isMinor" maxlength="200"
                    [class.is-invalid]="submitted && !validAddress()"></textarea>
          <div class="error-text" *ngIf="submitted && !validAddress()">10-200 characters, no special symbols</div>
        </div>

        <button *ngIf="!customer.isMinor" class="btn btn-primary btn-lg" (click)="save()" [disabled]="loading">
          {{loading ? 'Saving...' : 'Update Profile'}}
        </button>
      </div>

      <!-- Change Password Section -->
      <div class="card" style="margin-top:24px">
        <div class="card-header">
          <h2>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px;margin-right:6px"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Change Password
          </h2>
        </div>
        <div *ngIf="pwdError" class="alert alert-error">{{pwdError}}</div>
        <div *ngIf="pwdSuccess" class="alert alert-success">{{pwdSuccess}}</div>
        <div class="form-row">
          <div class="form-group">
            <label>Current Password *</label>
            <input class="form-control" type="password" [(ngModel)]="oldPassword" placeholder="Enter current password">
          </div>
          <div class="form-group">
            <label>New Password *</label>
            <input class="form-control" type="password" [(ngModel)]="newPassword" placeholder="Min 8 chars, upper+lower+digit+special">
          </div>
        </div>
        <div class="form-group" style="max-width:calc(50% - 7px)">
          <label>Confirm New Password *</label>
          <input class="form-control" type="password" [(ngModel)]="confirmPassword" placeholder="Re-enter new password">
          <div class="error-text" *ngIf="confirmPassword && newPassword !== confirmPassword">Passwords do not match</div>
          <div *ngIf="confirmPassword && newPassword === confirmPassword && confirmPassword.length > 0"
               style="color:var(--success);font-size:12px;margin-top:4px">Passwords match</div>
        </div>
        <button class="btn btn-accent btn-lg" (click)="changePassword()" [disabled]="pwdLoading">
          {{pwdLoading ? 'Updating...' : 'Change Password'}}
        </button>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  customer: any = null; error = ''; message = ''; loading = false; submitted = false;
  showSuccessModal = false;

  // Change password fields
  oldPassword = ''; newPassword = ''; confirmPassword = '';
  pwdError = ''; pwdSuccess = ''; pwdLoading = false;

  cities = INDIAN_CITIES;
  cityQuery = ''; filteredCities: string[] = []; showCityDropdown = false;

  constructor(private auth: AuthService, private svc: CustomerService) { }
  ngOnInit() {
    const cif = this.auth.getUser()?.id;
    if (cif) {
      this.svc.getProfile(cif).subscribe({
        next: (c: any) => {
          this.customer = c;
          this.cityQuery = c.city || '';
        },
        error: (e: any) => {
          this.error = e.error?.error || 'Failed to load profile';
        }
      });
    }
  }

  onCityInput() {
    const q = this.cityQuery.toLowerCase().trim();
    this.customer.city = this.cityQuery;
    if (q.length >= 1) {
      this.filteredCities = this.cities.filter(c => c.toLowerCase().startsWith(q)).slice(0, 15);
      if (this.filteredCities.length === 0) {
        this.filteredCities = this.cities.filter(c => c.toLowerCase().includes(q)).slice(0, 15);
      }
      this.showCityDropdown = true;
    } else { this.filteredCities = []; this.showCityDropdown = false; }
  }
  selectCity(city: string) { this.customer.city = city; this.cityQuery = city; this.showCityDropdown = false; }
  closeCityDropdown() { setTimeout(() => this.showCityDropdown = false, 200); }

  validName() { return this.customer.customerName && /^[a-zA-Z]+(\s[a-zA-Z]+)*$/.test(this.customer.customerName.trim()) && this.customer.customerName.trim().length >= 2 && this.customer.customerName.trim().length <= 50; }
  validEmail() { return this.customer.email && /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(this.customer.email.trim()); }
  validPhone() {
    if (!this.customer.phone) return false;
    const phone = this.customer.phone.trim();
    if (!/^[6-9]\d{9}$/.test(phone)) return false;
    // Check if all digits are the same
    if (/^(\d)\1{9}$/.test(phone)) return false;
    // Check if any digit appears more than 6 times
    const digitCount: { [key: string]: number } = {};
    for (const d of phone) digitCount[d] = (digitCount[d] || 0) + 1;
    if (Object.values(digitCount).some(c => c > 6)) return false;
    return true;
  }
  validAddress() { return this.customer.address && this.customer.address.trim().length >= 10 && this.customer.address.trim().length <= 200 && !/[<>{}\[\]|\\^~`]/.test(this.customer.address); }

  save() {
    this.submitted = true; this.error = ''; this.message = '';
    if (!this.validEmail()) { this.error = 'Please enter a valid email address'; return; }
    if (!this.validAddress()) { this.error = 'Address must be 10-200 characters'; return; }
    this.loading = true;
    // Trim all editable fields before sending
    this.customer.email = this.customer.email.trim();
    this.customer.city = this.cityQuery ? this.cityQuery.trim() : (this.customer.city || '').trim();
    this.customer.address = this.customer.address ? this.customer.address.trim() : '';
    this.svc.updateProfile(this.customer.cifNumber, this.customer).subscribe({
      next: () => { this.showSuccessModal = true; this.loading = false; this.submitted = false; },
      error: (e: any) => { this.error = e.error?.error || 'Update failed. Please try again.'; this.loading = false; }
    });
  }

  changePassword() {
    this.pwdError = ''; this.pwdSuccess = '';
    this.oldPassword = this.oldPassword.trim();
    this.newPassword = this.newPassword.trim();
    this.confirmPassword = this.confirmPassword.trim();
    if (!this.oldPassword) { this.pwdError = 'Current password is required'; return; }
    if (!this.newPassword || this.newPassword.length < 8) { this.pwdError = 'New password must be at least 8 characters'; return; }
    if (!/[A-Z]/.test(this.newPassword)) { this.pwdError = 'Password must contain at least 1 uppercase letter'; return; }
    if (!/[a-z]/.test(this.newPassword)) { this.pwdError = 'Password must contain at least 1 lowercase letter'; return; }
    if (!/[0-9]/.test(this.newPassword)) { this.pwdError = 'Password must contain at least 1 digit'; return; }
    if (!/[@#$%^&*!]/.test(this.newPassword)) { this.pwdError = 'Password must contain at least 1 special character'; return; }
    if (this.newPassword.includes(' ')) { this.pwdError = 'Password must not contain spaces'; return; }
    if (this.newPassword !== this.confirmPassword) { this.pwdError = 'Passwords do not match'; return; }
    if (this.oldPassword === this.newPassword) { this.pwdError = 'New password cannot be the same as current password'; return; }

    this.pwdLoading = true;
    const body = { cifNumber: this.auth.getUser()?.id, oldPassword: this.oldPassword, newPassword: this.newPassword };
    this.auth.changePassword('customer', body).subscribe({
      next: () => {
        this.pwdSuccess = 'Password changed successfully';
        this.oldPassword = ''; this.newPassword = ''; this.confirmPassword = '';
        this.pwdLoading = false;
        setTimeout(() => this.pwdSuccess = '', 4000);
      },
      error: (err: any) => { this.pwdError = err.error?.error || 'Failed to change password'; this.pwdLoading = false; }
    });
  }
}
