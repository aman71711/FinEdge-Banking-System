import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerService } from '../../services/customer.service';
import { AuthService } from '../../services/auth.service';
import { INDIAN_CITIES } from '../../data/indian-cities';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container fade-in">
      <div class="page-header"><h1>{{editing ? 'Edit' : 'Add'}} Customer</h1></div>

      <div *ngIf="error" class="alert alert-error">{{error}}</div>
      <div *ngIf="success" class="alert alert-success">{{success}}</div>

      <!-- Receipt after creation -->
      <div *ngIf="receipt" class="receipt-card">
        <h2>Account Opened Successfully</h2>
        <div class="receipt-field"><span class="label">CIF Number</span><span class="value">{{receipt.cifNumber}}</span></div>
        <div class="receipt-field"><span class="label">Account Number</span><span class="value">{{receipt.accountNumber}}</span></div>
        <div class="receipt-field"><span class="label">Customer Name</span><span class="value">{{receipt.customerName}}</span></div>
        <div class="receipt-field"><span class="label">Temp Password</span><span class="value" style="color:var(--danger);font-size:15px;letter-spacing:1px">{{receipt.tempPassword}}</span></div>
        <div style="margin-top:12px;padding:10px;background:var(--warning-bg);border-radius:6px;font-size:12px;color:var(--warning);text-align:left">
          Important: Please note down the temporary password. The customer must change it on first login.
        </div>
        <br>
        <div style="display:flex;gap:12px;justify-content:center">
          <button class="btn btn-accent" (click)="goBack()">Back to List</button>
          <button class="btn btn-outline" (click)="receipt=null;resetForm()">Add Another</button>
        </div>
      </div>

      <!-- Form -->
      <div *ngIf="!receipt" class="card">
        <div class="card-header" style="margin-bottom:16px"><h2>Personal Details</h2></div>
        <div class="form-row">
          <div class="form-group">
            <label>Customer Name *</label>
            <input class="form-control" [(ngModel)]="form.customerName" placeholder="Full name (letters & spaces only)" maxlength="50"
                   [class.is-invalid]="submitted && !validName()">
            <div class="error-text" *ngIf="submitted && !validName()">2-50 chars, letters & spaces only</div>
          </div>
          <div class="form-group">
            <label>Email *</label>
            <input class="form-control" [(ngModel)]="form.email" placeholder="email@example.com"
                   [class.is-invalid]="submitted && !validEmail()">
            <div class="error-text" *ngIf="submitted && !validEmail()">Enter valid email</div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Phone *</label>
            <input class="form-control" [(ngModel)]="form.phone" placeholder="10 digits, starts with 6-9" maxlength="10"
                   (keypress)="allowOnlyDigits($event)"
                   [class.is-invalid]="submitted && !validPhone()">
            <div class="error-text" *ngIf="submitted && !validPhone()">10 digits starting with 6/7/8/9, no digit can repeat more than 6 times</div>
          </div>
          <div class="form-group">
            <label>Date of Birth *</label>
            <input class="form-control" type="date" [(ngModel)]="form.dob" (change)="calcAge()"
                   [max]="maxDate" [class.is-invalid]="submitted && !validDob()">
            <div class="error-text" *ngIf="submitted && !validDob()">Age must be 10-100 years</div>
            <div *ngIf="calcedAge >= 0" style="margin-top:4px;font-size:12px;color:var(--text-muted)">Age: {{calcedAge}} years {{calcedAge < 18 ? '(Minor)' : ''}}</div>
          </div>
        </div>

        <div *ngIf="calcedAge >= 10 && calcedAge < 18" class="form-group">
          <label>Guardian Name * (Required for minors)</label>
          <input class="form-control" [(ngModel)]="form.guardianName" placeholder="Guardian's full name (letters & spaces only)" maxlength="50"
                 [class.is-invalid]="submitted && calcedAge < 18 && !validGuardianName()">
          <div class="error-text" *ngIf="submitted && calcedAge < 18 && !validGuardianName()">{{ guardianNameError() }}</div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Gender *</label>
            <select class="form-control" [(ngModel)]="form.gender" [class.is-invalid]="submitted && !form.gender"><option value="">-- Select --</option><option>Male</option><option>Female</option><option>Other</option></select>
          </div>
          <div class="form-group">
            <label>Marital Status *</label>
            <select class="form-control" [(ngModel)]="form.maritalStatus" [class.is-invalid]="submitted && !form.maritalStatus"><option value="">-- Select --</option><option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option></select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>City *</label>
            <div class="autocomplete-wrapper">
              <input class="form-control" [(ngModel)]="cityQuery" placeholder="Type to search city..." autocomplete="off"
                     (input)="onCityInput()" (focus)="onCityInput()" (blur)="closeCityDropdown()"
                     [class.is-invalid]="submitted && !form.city">
              <div class="autocomplete-dropdown" *ngIf="showCityDropdown && filteredCities.length > 0">
                <div class="autocomplete-item" *ngFor="let c of filteredCities" (mousedown)="selectCity(c)">{{c}}</div>
              </div>
              <div class="autocomplete-dropdown" *ngIf="showCityDropdown && filteredCities.length === 0 && cityQuery.length >= 2">
                <div class="autocomplete-no-result">No matching city found — you can still type any city name</div>
              </div>
            </div>
          </div>
          <div class="form-group">
            <label>Account Type * {{calcedAge < 18 ? '(Savings only for minors)' : ''}}</label>
            <select class="form-control" [(ngModel)]="form.accountType" [disabled]="calcedAge >= 10 && calcedAge < 18">
              <option value="">-- Select --</option><option>Savings</option><option *ngIf="calcedAge >= 18 || calcedAge < 0">Current</option>
            </select>
          </div>
        </div>

        <div *ngIf="!editing" style="margin-top:8px">
          <div class="card-header" style="margin-bottom:16px"><h2>Account & Identity Details</h2></div>
        </div>

        <div class="form-row" *ngIf="!editing">
          <div class="form-group">
            <label>Initial Balance * (₹)</label>
            <input class="form-control" type="number" [(ngModel)]="form.balance"
                   [placeholder]="form.accountType === 'Current' ? 'Min ₹5,000' : 'Min ₹1,000'"
                   step="0.01"
                   [class.is-invalid]="submitted && !validBalance()">
            <div class="error-text" *ngIf="submitted && !validBalance()">{{balanceValidationMessage()}}</div>
          </div>
          <div class="form-group">
            <label>IFSC Code *</label>
            <input class="form-control" [(ngModel)]="form.ifscCode" placeholder="e.g. SBIN0001234" maxlength="11"
                   style="text-transform:uppercase" [class.is-invalid]="submitted && !validIfsc()">
            <div class="error-text" *ngIf="submitted && !validIfsc()">Format: 4 letters + 0 + 6 alphanumeric</div>
          </div>
        </div>

        <div class="form-row" *ngIf="!editing">
          <div class="form-group">
            <label>Aadhaar Number *</label>
            <input class="form-control" [(ngModel)]="form.aadhaarNumber" placeholder="12 digits (cannot start with 0 or 1)" maxlength="12"
                   (keypress)="allowOnlyDigits($event)"
                   [class.is-invalid]="submitted && !validAadhaar()">
            <div class="error-text" *ngIf="submitted && !validAadhaar()">12 digits, must start with 2-9</div>
          </div>
          <div class="form-group">
            <label>PAN Number *</label>
            <input class="form-control" [(ngModel)]="form.panNumber" placeholder="e.g. ABCDE1234F" maxlength="10"
                   style="text-transform:uppercase" [class.is-invalid]="submitted && !validPan()">
            <div class="error-text" *ngIf="submitted && !validPan()">Format: 5 letters + 4 digits + 1 letter</div>
          </div>
        </div>

        <div class="form-group">
          <label>Address * <span style="font-weight:400;color:var(--text-muted)">({{form.address?.length || 0}}/200)</span></label>
          <textarea class="form-control" [(ngModel)]="form.address" rows="3" placeholder="Full address (10-200 characters)" maxlength="200"
                    [class.is-invalid]="submitted && !validAddress()"></textarea>
          <div class="error-text" *ngIf="submitted && !validAddress()">10-200 characters, no special symbols like &lt; &gt; {{ '{' }} {{ '}' }}</div>
        </div>

        <div style="display:flex;gap:12px;margin-top:8px">
          <button class="btn btn-accent btn-lg" (click)="save()" [disabled]="loading">{{loading ? 'Saving...' : (editing ? 'Update' : 'Create Account')}}</button>
          <button class="btn btn-outline btn-lg" (click)="goBack()">Cancel</button>
        </div>
      </div>
    </div>
  `
})
export class CustomerFormComponent implements OnInit {
  readonly MAX_INITIAL_BALANCE = 9999999999999.99;
  form: any = {}; editing = false; submitted = false; loading = false;
  error = ''; success = ''; receipt: any = null; calcedAge = -1;
  maxDate = this.getMaxDobDate();

  cities = INDIAN_CITIES;
  cityQuery = ''; filteredCities: string[] = []; showCityDropdown = false;

  onCityInput() {
    const q = this.cityQuery.toLowerCase().trim();
    this.form.city = this.cityQuery;
    if (q.length >= 1) {
      this.filteredCities = this.cities.filter(c => c.toLowerCase().startsWith(q)).slice(0, 15);
      if (this.filteredCities.length === 0) {
        this.filteredCities = this.cities.filter(c => c.toLowerCase().includes(q)).slice(0, 15);
      }
      this.showCityDropdown = true;
    } else {
      this.filteredCities = [];
      this.showCityDropdown = false;
    }
  }
  selectCity(city: string) { this.form.city = city; this.cityQuery = city; this.showCityDropdown = false; }
  closeCityDropdown() { setTimeout(() => this.showCityDropdown = false, 200); }

  constructor(private svc: CustomerService, public auth: AuthService, private route: ActivatedRoute, private router: Router) { }

  private getMaxDobDate(): string {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 10);
    return d.toISOString().split('T')[0];
  }

  ngOnInit() {
    const cif = this.route.snapshot.paramMap.get('cif');
    if (cif) {
      this.editing = true;
      this.svc.getByCif(cif).subscribe((c: any) => { this.form = c; this.cityQuery = c.city || ''; this.calcAge(); });
    } else { this.resetForm(); }
  }

  resetForm() {
    this.form = {
      customerName: '', email: '', phone: '', dob: '', gender: '', maritalStatus: '', city: '', accountType: 'Savings',
      balance: 1000, aadhaarNumber: '', panNumber: '', ifscCode: '', address: '', guardianName: ''
    };
    this.submitted = false; this.calcedAge = -1; this.cityQuery = '';
  }

  calcAge() {
    if (this.form.dob) {
      const dob = new Date(this.form.dob);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
      this.calcedAge = age;
      if (age >= 10 && age < 18) this.form.accountType = 'Savings';
    }
  }

  // Validators
  validName() { return this.form.customerName && /^[a-zA-Z]+(\s[a-zA-Z]+)*$/.test(this.form.customerName.trim()) && this.form.customerName.trim().length >= 2 && this.form.customerName.trim().length <= 50; }
  validGuardianName() {
    if (!this.form.guardianName) return false;
    const gName = this.form.guardianName.trim();
    const cName = this.form.customerName?.trim();
    if (cName && gName.toLowerCase() === cName.toLowerCase()) return false;
    return /^[a-zA-Z]+(\s[a-zA-Z]+)*$/.test(gName) && gName.length >= 2 && gName.length <= 50;
  }
  guardianNameError() {
    if (!this.form.guardianName || this.form.guardianName.trim().length === 0) return 'Guardian name is required';
    const gName = this.form.guardianName.trim();
    const cName = this.form.customerName?.trim();
    if (cName && gName.toLowerCase() === cName.toLowerCase()) return 'Guardian name cannot be same as customer name';
    if (gName.length < 2 || gName.length > 50) return 'Guardian name must be 2-50 characters';
    if (!/^[a-zA-Z]+(\s[a-zA-Z]+)*$/.test(gName)) return 'Guardian name must contain only letters and single spaces';
    return '';
  }
  validEmail() { return this.form.email && /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(this.form.email.trim()); }
  validPhone() {
    if (!this.form.phone) return false;
    const phone = this.form.phone.trim();
    if (!/^[6-9]\d{9}$/.test(phone)) return false;
    // Check if all digits are the same
    if (/^(\d)\1{9}$/.test(phone)) return false;
    // Check if any digit appears more than 6 times
    const digitCount: { [key: string]: number } = {};
    for (const d of phone) digitCount[d] = (digitCount[d] || 0) + 1;
    if (Object.values(digitCount).some(c => c > 6)) return false;
    return true;
  }
  validDob() { return this.calcedAge >= 10 && this.calcedAge <= 100; }
  validAadhaar() { return this.form.aadhaarNumber && /^[2-9]\d{11}$/.test(this.form.aadhaarNumber.trim()); }
  validPan() { return this.form.panNumber && /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(this.form.panNumber.toUpperCase()); }
  validIfsc() { return this.form.ifscCode && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(this.form.ifscCode.toUpperCase()); }
  allowOnlyDigits(event: KeyboardEvent) { if (!/[0-9]/.test(event.key)) event.preventDefault(); }
  validAddress() { return this.form.address && this.form.address.trim().length >= 10 && this.form.address.trim().length <= 200 && !/[<>{}\[\]|\\^~`]/.test(this.form.address); }
  validBalance() {
    if (this.form.balance === null || this.form.balance === undefined || this.form.balance === '') return false;

    const raw = String(this.form.balance).trim();
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0) return false;
    if (value > this.MAX_INITIAL_BALANCE) return false;

    let maxTwoDecimals = true;
    if (raw.toLowerCase().includes('e')) {
      const cents = value * 100;
      maxTwoDecimals = Number.isFinite(cents) && Math.abs(cents - Math.round(cents)) < 0.000001;
    } else {
      const dot = raw.indexOf('.');
      if (dot >= 0) {
        maxTwoDecimals = raw.length - dot - 1 <= 2;
      }
    }
    if (!maxTwoDecimals) return false;

    if (this.form.accountType === 'Current') return value >= 5000;
    return value >= 1000;
  }

  balanceValidationMessage() {
    const raw = String(this.form.balance ?? '').trim();
    if (!raw) return this.form.accountType === 'Current' ? 'Min ₹5,000' : 'Min ₹1,000';

    const value = Number(raw);
    if (!Number.isFinite(value)) return 'Enter a valid numeric amount';
    if (value < 0) return 'Balance cannot be negative';
    if (value > this.MAX_INITIAL_BALANCE) return 'Maximum allowed is ₹9,999,999,999,999.99';

    let maxTwoDecimals = true;
    if (raw.toLowerCase().includes('e')) {
      const cents = value * 100;
      maxTwoDecimals = Number.isFinite(cents) && Math.abs(cents - Math.round(cents)) < 0.000001;
    } else {
      const dot = raw.indexOf('.');
      if (dot >= 0) {
        maxTwoDecimals = raw.length - dot - 1 <= 2;
      }
    }
    if (!maxTwoDecimals) return 'Use up to 2 decimal places only';

    return this.form.accountType === 'Current' ? 'Min ₹5,000' : 'Min ₹1,000';
  }

  save() {
    this.submitted = true; this.error = ''; this.success = '';
    if (!this.validName() || !this.validEmail() || !this.validPhone() || !this.validDob()) return;
    if (!this.editing && (!this.validAadhaar() || !this.validPan() || !this.validIfsc() || !this.validBalance())) return;
    if (!this.validAddress()) { this.error = 'Address must be 10-200 characters, no special symbols'; return; }
    if (!this.form.gender || !this.form.city || !this.form.accountType || !this.form.maritalStatus) { this.error = 'Please fill all required fields'; return; }
    if (this.calcedAge >= 10 && this.calcedAge < 18 && !this.validGuardianName()) { this.error = 'Guardian name is required for minors (letters & spaces only, 2-50 chars)'; return; }

    // Uppercase PAN and IFSC, trim all text fields
    this.form.city = this.cityQuery ? this.cityQuery.trim() : this.form.city;
    this.form.customerName = this.form.customerName.trim();
    this.form.email = this.form.email.trim();
    this.form.phone = this.form.phone.trim();
    this.form.address = this.form.address ? this.form.address.trim() : '';
    if (this.form.guardianName) this.form.guardianName = this.form.guardianName.trim();
    if (this.form.aadhaarNumber) this.form.aadhaarNumber = this.form.aadhaarNumber.trim();
    if (this.form.panNumber) this.form.panNumber = this.form.panNumber.toUpperCase().trim();
    if (this.form.ifscCode) this.form.ifscCode = this.form.ifscCode.toUpperCase().trim();

    this.loading = true;
    if (this.editing) {
      this.svc.update(this.form.cifNumber, this.form).subscribe({
        next: () => {
          this.success = 'Customer updated successfully!';
          this.loading = false;
          setTimeout(() => this.goBack(), 1500);
        },
        error: (err: any) => { this.error = err.error?.error || 'Update failed. Please try again.'; this.loading = false; }
      });
    } else {
      const createdBy = this.auth.getUser()?.id || 'admin';
      this.svc.create(this.form, createdBy).subscribe({
        next: (res: any) => { this.receipt = res; this.loading = false; },
        error: (err: any) => { this.error = err.error?.error || 'Failed'; this.loading = false; }
      });
    }
  }

  goBack() {
    const role = this.auth.getRole();
    this.router.navigate([role === 'MANAGER' ? '/manager/customers' : '/employee/customers']);
  }
}
