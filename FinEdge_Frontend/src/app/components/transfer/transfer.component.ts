import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AccountService } from '../../services/account.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="page-container fade-in form-page-center">
      <div class="breadcrumb">
        <a routerLink="/customer">Dashboard</a>
        <span class="separator">›</span>
        <span class="current">Fund Transfer</span>
      </div>
      <div class="page-header">
        <h1>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px;margin-right:8px;color:var(--accent)"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
          Fund Transfer
        </h1>
      </div>
      <div *ngIf="error" class="alert alert-error">{{error}}</div>

      <!-- Success Receipt -->
      <div *ngIf="result" class="receipt-card">
        <div style="width:48px;height:48px;border-radius:50%;background:var(--success);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2>Transfer Successful</h2>
        <div class="receipt-field"><span class="label">Reference</span><span class="value">{{result.referenceNumber}}</span></div>
        <div class="receipt-field"><span class="label">Amount Transferred</span><span class="value" style="color:var(--accent);font-weight:700">₹{{result.amount | number:'1.2-2'}}</span></div>
        <div class="receipt-field"><span class="label">To Account</span><span class="value">{{result.targetAccount}}</span></div>
        <div class="receipt-field"><span class="label">Recipient Name</span><span class="value">{{result.targetName}}</span></div>
        <div class="receipt-field"><span class="label">Your Updated Balance</span><span class="value">₹{{result.newBalance | number:'1.2-2'}}</span></div>
        <br><div style="display:flex;gap:12px;justify-content:center"><button class="btn btn-primary" (click)="reset()">New Transfer</button><button class="btn btn-outline" (click)="printReceipt()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg> Print</button></div>
      </div>

      <!-- OTP Step -->
      <div *ngIf="!result && otpStep" class="card">
        <div class="card-header"><h2>Verify OTP</h2></div>
        <div style="text-align:center;padding:12px 0 16px;color:var(--text-muted);font-size:13px">
          <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:8px">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span style="font-weight:600;color:var(--text-primary)">OTP sent to your registered mobile number</span>
          </div>
          Enter the 6-digit OTP to complete your transfer of <strong>₹{{amount | number:'1.2-2'}}</strong> to <strong>{{targetAccount.toUpperCase()}}</strong>
        </div>
        <div class="form-group">
          <label>One-Time Password</label>
          <input class="form-control" [(ngModel)]="otpCode" placeholder="• • • • • •"
                 maxlength="6" (keyup.enter)="submitWithOtp()" style="letter-spacing:8px;font-size:20px;font-weight:700;text-align:center"
                 [class.is-invalid]="otpSubmitted && !otpCode.trim()">
          <div class="error-text" *ngIf="otpSubmitted && !otpCode.trim()">OTP is required</div>
        </div>
        <div style="display:flex;gap:12px">
          <button class="btn btn-primary btn-lg" (click)="submitWithOtp()" [disabled]="loading" style="flex:1">{{loading?'Processing...':'Confirm Transfer'}}</button>
          <button class="btn btn-outline" (click)="cancelOtp()">Cancel</button>
        </div>
      </div>

      <!-- Form -->
      <div *ngIf="!result && !otpStep" class="card">
        <div class="card-header"><h2>Enter Transfer Details</h2></div>

        <!-- Saved Beneficiaries (Quick Avatars) -->
        <div *ngIf="beneficiaries.length > 0" class="beneficiaries-section">
          <div class="beneficiaries-header">
            <span class="beneficiaries-title">Send Again</span>
            <button class="manage-btn" (click)="showManageBeneficiaries = !showManageBeneficiaries">
              {{showManageBeneficiaries ? 'Done' : 'Manage'}}
            </button>
          </div>
          <div class="beneficiaries-list">
            <div *ngFor="let b of beneficiaries" class="beneficiary-item" [class.selected]="targetAccount.toUpperCase() === b.account"
                 (click)="!showManageBeneficiaries && selectBeneficiary(b)">
              
              <div class="beneficiary-avatar">
                {{b.nickname.charAt(0).toUpperCase()}}
                <div *ngIf="showManageBeneficiaries" class="delete-badge" (click)="deleteBeneficiary(b); $event.stopPropagation()">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </div>
              </div>
              <div class="beneficiary-name">{{b.nickname.split(' ')[0]}}</div>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label>Beneficiary Account Number *</label>
          <input class="form-control" [(ngModel)]="targetAccount" placeholder="e.g. ACC20260227001"
                 [class.is-invalid]="submitted && !validAccount()" style="text-transform:uppercase">
          <div class="error-text" *ngIf="submitted && !targetAccount.trim()">Account number is required</div>
          <div class="error-text" *ngIf="submitted && targetAccount.trim() && !validAccount()">Account number must start with ACC (e.g. ACC20260227001)</div>
        </div>

        <!-- Save as beneficiary option -->
        <div *ngIf="validAccount() && !isBeneficiarySaved()" class="save-beneficiary-row">
          <label class="checkbox-label">
            <input type="checkbox" [(ngModel)]="saveBeneficiary">
            <span class="checkmark"></span>
            Save as beneficiary
          </label>
          <input *ngIf="saveBeneficiary" class="form-control nickname-input" [(ngModel)]="beneficiaryNickname"
                 placeholder="Nickname (e.g. John - Rent)" maxlength="30">
        </div>

        <div class="form-group">
          <label>Transfer Amount (₹) *</label>
          <div class="amount-input-wrapper">
            <span class="amount-prefix">₹</span>
            <input class="form-control amount-input" type="text" inputmode="numeric" [ngModel]="displayAmount" (ngModelChange)="onAmountInput($event)" placeholder="Enter amount"
                   [class.is-invalid]="submitted && !validAmount()"
                   (keypress)="allowOnlyDigits($event)" autocomplete="off">
          </div>
          <div class="hint-text" *ngIf="amount > 0" style="color:var(--primary);font-weight:600;font-size:12px;margin-top:6px;">{{amountInWords}}</div>
          <div class="error-text" *ngIf="submitted && amount <= 0">Amount must be greater than zero</div>
          <div class="error-text" *ngIf="submitted && amount > 0 && amount < 100">Minimum transfer amount is ₹100</div>
          <div class="error-text" *ngIf="submitted && amount > 5000000">Maximum transfer per transaction is ₹50,00,000</div>
        </div>
        <div class="form-group"><label>Description (Optional)</label><input class="form-control" [(ngModel)]="description" placeholder="e.g. Rent Payment, Bill Payment"></div>

        <!-- Transaction Limits Info -->
        <div class="limits-info">
          <div class="limits-header">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            Transaction Limits
          </div>
          <div class="limits-row">
            <span>Per Transaction:</span><span class="limit-value">₹50,00,000</span>
          </div>
          <div class="limits-row">
            <span>Min Balance Required:</span><span class="limit-value">₹500</span>
          </div>
        </div>

        <button class="btn btn-primary btn-lg" (click)="requestOtp()" [disabled]="loading" style="width:100%">{{loading?'Sending OTP...':'Transfer Funds'}}</button>
      </div>
    </div>
  `,
  styles: [`
    .beneficiaries-section {
      margin-bottom: 24px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .beneficiaries-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    .beneficiaries-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-dark);
      letter-spacing: 0.02em;
    }
    .manage-btn {
      background: none;
      border: none;
      color: var(--primary-vivid);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .beneficiaries-list {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      padding-bottom: 8px;
      scrollbar-width: none;
    }
    .beneficiaries-list::-webkit-scrollbar {
      display: none;
    }
    .beneficiary-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      min-width: 64px;
      position: relative;
    }
    .beneficiary-avatar {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-vivid) 0%, #a855f7 100%);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: 600;
      border: 2px solid transparent;
      box-shadow: 0 4px 10px rgba(59, 130, 246, 0.2);
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
    }
    .beneficiary-item:hover .beneficiary-avatar {
      transform: scale(1.08);
      box-shadow: 0 6px 14px rgba(59, 130, 246, 0.3);
    }
    .beneficiary-item.selected .beneficiary-avatar {
      border: 3px solid var(--success);
      transform: scale(1.05);
      background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }
    .beneficiary-name {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-body);
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 64px;
    }
    .delete-badge {
      position: absolute;
      top: -2px;
      right: -2px;
      width: 20px;
      height: 20px;
      background: var(--danger);
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #fff;
      cursor: pointer;
      z-index: 2;
    }
    .save-beneficiary-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text-body);
      cursor: pointer;
    }
    .checkbox-label input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: var(--primary-vivid);
    }
    .nickname-input {
      flex: 1;
      min-width: 180px;
      padding: 8px 12px;
      font-size: 13px;
    }
    .limits-info {
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
      border: 1px solid #bae6fd;
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 16px;
    }
    .limits-header {
      font-size: 12px;
      font-weight: 600;
      color: #0369a1;
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 8px;
    }
    .limits-row {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #0c4a6e;
      padding: 3px 0;
    }
    .limit-value {
      font-weight: 600;
    }
  `]
})
export class TransferComponent implements OnInit {
  targetAccount = ''; amount: number = 0; displayAmount = ''; amountInWords = ''; description = ''; error = ''; loading = false; result: any = null; submitted = false;
  otpStep = false; otpToken = ''; otpCode = ''; otpSubmitted = false;

  // Beneficiaries
  beneficiaries: { account: string; nickname: string }[] = [];
  showManageBeneficiaries = false;
  saveBeneficiary = false;
  beneficiaryNickname = '';

  private readonly BENEFICIARIES_KEY = 'bms_beneficiaries';

  constructor(private auth: AuthService, private svc: AccountService, private router: Router) { }

  ngOnInit() {
    if (this.auth.getUser()?.isMinor) {
      this.router.navigate(['/customer']);
    }
    this.loadBeneficiaries();
  }

  loadBeneficiaries() {
    const cif = this.auth.getUser()?.id;
    const stored = localStorage.getItem(`${this.BENEFICIARIES_KEY}_${cif}`);
    if (stored) {
      try { this.beneficiaries = JSON.parse(stored); } catch { this.beneficiaries = []; }
    }
  }

  saveBeneficiaries() {
    const cif = this.auth.getUser()?.id;
    localStorage.setItem(`${this.BENEFICIARIES_KEY}_${cif}`, JSON.stringify(this.beneficiaries));
  }

  selectBeneficiary(b: { account: string; nickname: string }) {
    this.targetAccount = b.account;
    window.scrollTo({ top: 380, behavior: 'smooth' });
  }

  isBeneficiarySaved(): boolean {
    return this.beneficiaries.some(b => b.account === this.targetAccount.toUpperCase().trim());
  }

  deleteBeneficiary(b: { account: string; nickname: string }) {
    this.beneficiaries = this.beneficiaries.filter(x => x.account !== b.account);
    this.saveBeneficiaries();
  }

  addBeneficiary() {
    const account = this.targetAccount.toUpperCase().trim();
    if (!this.isBeneficiarySaved() && this.saveBeneficiary && this.beneficiaryNickname.trim()) {
      this.beneficiaries.push({
        account,
        nickname: this.beneficiaryNickname.trim()
      });
      this.saveBeneficiaries();
    }
  }

  validAccount() { return /^ACC\d{8,}$/.test(this.targetAccount.toUpperCase().trim()); }
  validAmount() { return this.amount >= 100 && this.amount <= 5000000; }
  allowOnlyDigits(event: KeyboardEvent) { if (!/[0-9]/.test(event.key)) event.preventDefault(); }

  onAmountInput(value: string) {
    const digits = value.replace(/[^0-9]/g, '');
    this.amount = digits ? parseInt(digits, 10) : 0;
    this.displayAmount = this.amount > 0 ? this.amount.toLocaleString('en-IN') : '';
    this.amountInWords = this.amount > 0 ? (this.numberToEnglish(this.amount) + ' Rupees Only') : '';
  }

  reset() {
    this.result = null; this.amount = 0; this.displayAmount = ''; this.amountInWords = ''; this.targetAccount = ''; this.description = '';
    this.submitted = false; this.error = ''; this.otpStep = false; this.otpToken = '';
    this.otpCode = ''; this.otpSubmitted = false;
    this.saveBeneficiary = false; this.beneficiaryNickname = '';
    this.loadBeneficiaries();
  }

  numberToEnglish(num: number): string {
    if (num === 0) return 'Zero';
    const numWords = (n: number): string => {
      const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
      const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
      if (n < 20) return a[n];
      if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
      return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + numWords(n % 100) : '');
    };
    if (num < 1000) return numWords(num);
    const cr = Math.floor(num / 10000000);
    const lkh = Math.floor((num % 10000000) / 100000);
    const th = Math.floor((num % 100000) / 1000);
    const r = num % 1000;
    let res = '';
    if (cr > 0) res += numWords(cr) + ' Crore ';
    if (lkh > 0) res += numWords(lkh) + ' Lakh ';
    if (th > 0) res += numWords(th) + ' Thousand ';
    if (r > 0) res += numWords(r);
    return res.trim();
  }

  requestOtp() {
    this.submitted = true; this.error = '';
    if (!this.targetAccount.trim()) { this.error = 'Beneficiary account number is required'; return; }
    if (!this.validAccount()) { this.error = 'Enter a valid account number'; return; }
    if (this.amount <= 0) { this.error = 'Amount must be greater than zero'; return; }
    if (this.amount < 100) { this.error = 'Minimum transfer amount is ₹100'; return; }
    if (this.amount > 5000000) { this.error = 'Maximum transfer per transaction is ₹50,00,000'; return; }
    if (!Number.isFinite(this.amount)) { this.error = 'Enter a valid numeric amount'; return; }

    this.loading = true;
    this.auth.sendTransactionOtp(this.auth.getUser()?.id, 'TRANSFER', this.amount).subscribe({
      next: (res: any) => {
        this.otpToken = res.otpToken;
        this.otpStep = true;
        this.loading = false;
        this.error = '';
      },
      error: (e: any) => { this.error = e.error?.error || 'Failed to send OTP'; this.loading = false; }
    });
  }

  submitWithOtp() {
    this.otpSubmitted = true; this.error = '';
    if (!this.otpCode.trim()) { this.error = 'Please enter the OTP'; return; }

    this.loading = true;
    this.svc.transfer({
      cifNumber: this.auth.getUser()?.id,
      targetAccount: this.targetAccount.toUpperCase().trim(),
      amount: this.amount,
      description: this.description ? this.description.trim() : undefined,
      otpToken: this.otpToken,
      otp: this.otpCode.trim()
    }).subscribe({
      next: (r: any) => {
        this.result = r;
        this.loading = false;
        // Save beneficiary after successful transfer
        this.addBeneficiary();
      },
      error: (e: any) => { this.error = e.error?.error || 'Transfer failed. Please try again.'; this.loading = false; }
    });
  }

  cancelOtp() {
    this.otpStep = false; this.otpToken = ''; this.otpCode = ''; this.otpSubmitted = false; this.error = '';
  }

  printReceipt() {
    const w = window.open('', '_blank', 'width=400,height=550');
    if (!w) return;
    w.document.write(`<html><head><title>Transfer Receipt</title><style>body{font-family:Inter,Arial,sans-serif;padding:40px;color:#0f172a}h2{text-align:center;margin-bottom:24px;color:#10b981}.row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #e2e8f0;font-size:14px}.label{color:#64748b}.value{font-weight:600}.footer{text-align:center;margin-top:24px;font-size:11px;color:#94a3b8}</style></head><body>`);
    w.document.write(`<h2>✓ Transfer Successful</h2>`);
    w.document.write(`<div class="row"><span class="label">Reference</span><span class="value">${this.result.referenceNumber}</span></div>`);
    w.document.write(`<div class="row"><span class="label">Amount</span><span class="value">₹${this.result.amount?.toFixed(2)}</span></div>`);
    w.document.write(`<div class="row"><span class="label">To Account</span><span class="value">${this.result.targetAccount}</span></div>`);
    w.document.write(`<div class="row"><span class="label">Recipient</span><span class="value">${this.result.targetName}</span></div>`);
    w.document.write(`<div class="row"><span class="label">Your Balance</span><span class="value">₹${this.result.newBalance?.toFixed(2)}</span></div>`);
    w.document.write(`<div class="row"><span class="label">Date</span><span class="value">${new Date().toLocaleString('en-IN')}</span></div>`);
    w.document.write(`<div class="footer">FinEdge Banking • www.finedge.com</div>`);
    w.document.write(`</body></html>`);
    w.document.close();
    setTimeout(() => { w.print(); }, 300);
  }
}
