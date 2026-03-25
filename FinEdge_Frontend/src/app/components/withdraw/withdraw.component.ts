import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AccountService } from '../../services/account.service';

@Component({
  selector: 'app-withdraw',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="page-container fade-in form-page-center">
      <div class="breadcrumb">
        <a routerLink="/customer">Dashboard</a>
        <span class="separator">›</span>
        <span class="current">Withdraw Money</span>
      </div>
      <div class="page-header">
        <h1>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px;margin-right:8px;color:var(--danger)"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          Withdraw Money
        </h1>
      </div>
      <div *ngIf="error" class="alert alert-error">{{error}}</div>

      <!-- Success Receipt -->
      <div *ngIf="result" class="receipt-card">
        <div style="width:48px;height:48px;border-radius:50%;background:var(--success);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2>Withdrawal Successful</h2>
        <div class="receipt-field"><span class="label">Reference</span><span class="value">{{result.referenceNumber}}</span></div>
        <div class="receipt-field"><span class="label">Amount Withdrawn</span><span class="value" style="color:var(--danger);font-weight:700">- ₹{{result.amount | number:'1.2-2'}}</span></div>
        <div class="receipt-field"><span class="label">Updated Balance</span><span class="value">₹{{result.newBalance | number:'1.2-2'}}</span></div>
        <br><div style="display:flex;gap:12px;justify-content:center"><button class="btn btn-primary" (click)="reset()">New Withdrawal</button><button class="btn btn-outline" (click)="printReceipt()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg> Print</button></div>
      </div>

      <!-- OTP Step -->
      <div *ngIf="!result && otpStep" class="card">
        <div class="card-header"><h2>Verify OTP</h2></div>
        <div style="text-align:center;padding:12px 0 16px;color:var(--text-muted);font-size:13px">
          <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:8px">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span style="font-weight:600;color:var(--text-primary)">OTP sent to your registered mobile number</span>
          </div>
          Enter the 6-digit OTP to complete your withdrawal of <strong>₹{{amount | number:'1.2-2'}}</strong>
        </div>
        <div class="form-group">
          <label>One-Time Password</label>
          <input class="form-control" [(ngModel)]="otpCode" placeholder="• • • • • •"
                 maxlength="6" (keyup.enter)="submitWithOtp()" style="letter-spacing:8px;font-size:20px;font-weight:700;text-align:center"
                 [class.is-invalid]="otpSubmitted && !otpCode.trim()">
          <div class="error-text" *ngIf="otpSubmitted && !otpCode.trim()">OTP is required</div>
        </div>
        <div style="display:flex;gap:12px">
          <button class="btn btn-primary btn-lg" (click)="submitWithOtp()" [disabled]="loading" style="flex:1">{{loading?'Processing...':'Confirm Withdrawal'}}</button>
          <button class="btn btn-outline" (click)="cancelOtp()">Cancel</button>
        </div>
      </div>

      <!-- Form -->
      <div *ngIf="!result && !otpStep" class="card">
        <div class="card-header"><h2>Enter Withdrawal Details</h2></div>

        <div *ngIf="currentBalance >= 0" style="padding:12px 16px;background:linear-gradient(135deg,#0d1f3c,#1a3c6e);border-radius:8px;margin-bottom:16px;color:#fff;display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:12px;text-transform:uppercase;letter-spacing:1px;opacity:0.7">Current Balance</span>
          <span style="display:flex;align-items:center;gap:10px">
            <span style="font-size:20px;font-weight:700">
              <span *ngIf="balanceVisible">₹{{currentBalance | number:'1.2-2'}}</span>
              <span *ngIf="!balanceVisible" style="letter-spacing:2px;font-size:16px;opacity:0.7">₹ X,XX,XXX</span>
            </span>
            <button (click)="toggleBalanceVisibility()" style="background:rgba(255,255,255,0.15);border:none;border-radius:6px;padding:6px 8px;cursor:pointer;display:flex;align-items:center;color:rgba(255,255,255,0.8);transition:all 0.2s" title="{{balanceVisible ? 'Hide' : 'Show'}} Balance">
              <svg *ngIf="balanceVisible" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              <svg *ngIf="!balanceVisible" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </span>
        </div>

        <div class="form-group">
          <label>Withdrawal Amount (₹) *</label>
          <div class="amount-input-wrapper">
            <span class="amount-prefix">₹</span>
            <input class="form-control amount-input" type="text" inputmode="numeric" [ngModel]="displayAmount" (ngModelChange)="onAmountInput($event)" placeholder="Enter amount"
                   [class.is-invalid]="submitted && !validAmount()"
                   (keypress)="allowOnlyDigits($event)" autocomplete="off">
          </div>
          <div class="hint-text" *ngIf="amount > 0" style="color:var(--primary);font-weight:600;font-size:12px;margin-top:6px;">{{amountInWords}}</div>
          <div class="error-text" *ngIf="submitted && amount <= 0">Amount must be greater than zero</div>
          <div class="error-text" *ngIf="submitted && amount > 0 && amount < 100">Minimum withdrawal amount is ₹100</div>
          <div class="error-text" *ngIf="submitted && amount > 0 && currentBalance >= 0 && (currentBalance - amount) < 500">
            Insufficient balance. Minimum ₹500 must be maintained after withdrawal.
          </div>
        </div>
        <div class="form-group"><label>Description (Optional)</label><input class="form-control" [(ngModel)]="description" placeholder="e.g. Cash Withdrawal, ATM"></div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:16px;padding:8px 12px;background:var(--bg-body);border-radius:6px">
          Note: Minimum balance of ₹500 must be maintained at all times.
          <span *ngIf="currentBalance >= 500"> Max withdrawable: <strong>₹{{(currentBalance - 500) | number:'1.2-2'}}</strong></span>
        </div>
        <button class="btn btn-primary btn-lg" (click)="requestOtp()" [disabled]="loading" style="width:100%">{{loading?'Sending OTP...':'Withdraw'}}</button>
      </div>
    </div>
  `
})
export class WithdrawComponent implements OnInit {
  amount: number = 0; displayAmount = ''; amountInWords = ''; description = ''; error = ''; loading = false; result: any = null; submitted = false;
  currentBalance: number = -1;
  balanceVisible = false;
  otpStep = false; otpToken = ''; otpCode = ''; otpSubmitted = false;

  constructor(private auth: AuthService, private svc: AccountService) {}

  ngOnInit() {
    const cif = this.auth.getUser()?.id;
    if (cif) this.svc.getBalance(cif).subscribe((b: any) => this.currentBalance = b.balance);
  }

  toggleBalanceVisibility() {
    this.balanceVisible = !this.balanceVisible;
  }

  validAmount() { return this.amount >= 100 && (this.currentBalance < 0 || (this.currentBalance - this.amount) >= 500); }
  allowOnlyDigits(event: KeyboardEvent) { if (!/[0-9]/.test(event.key)) event.preventDefault(); }

  onAmountInput(value: string) {
    const digits = value.replace(/[^0-9]/g, '');
    this.amount = digits ? parseInt(digits, 10) : 0;
    this.displayAmount = this.amount > 0 ? this.amount.toLocaleString('en-IN') : '';
    this.amountInWords = this.amount > 0 ? (this.numberToEnglish(this.amount) + ' Rupees Only') : '';
  }

  reset() { this.result = null; this.amount = 0; this.displayAmount = ''; this.amountInWords = ''; this.description = ''; this.submitted = false; this.error = ''; this.otpStep = false; this.otpToken = ''; this.otpCode = ''; this.otpSubmitted = false; this.balanceVisible = false;
    this.currentBalance = -1;
    this.ngOnInit();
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
    if (this.currentBalance < 0) { this.error = 'Please wait, loading account balance...'; return; }
    if (this.amount <= 0) { this.error = 'Amount must be greater than zero'; return; }
    if (this.amount < 100) { this.error = 'Minimum withdrawal amount is ₹100'; return; }
    if (!Number.isFinite(this.amount)) { this.error = 'Enter a valid numeric amount'; return; }
    if (this.currentBalance >= 0 && (this.currentBalance - this.amount) < 500) {
      this.error = 'Insufficient balance. Minimum ₹500 must remain after withdrawal. Max you can withdraw: ₹' + (this.currentBalance - 500).toFixed(2);
      return;
    }

    this.loading = true;
    this.auth.sendTransactionOtp(this.auth.getUser()?.id, 'WITHDRAWAL', this.amount).subscribe({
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
    const desc = this.description ? this.description.trim() : '';
    this.svc.withdraw({
      cifNumber: this.auth.getUser()?.id,
      amount: this.amount,
      description: desc || undefined,
      otpToken: this.otpToken,
      otp: this.otpCode.trim()
    }).subscribe({
      next: (r: any) => { this.result = r; this.loading = false; },
      error: (e: any) => { this.error = e.error?.error || 'Withdrawal failed. Please try again.'; this.loading = false; }
    });
  }

  cancelOtp() {
    this.otpStep = false; this.otpToken = ''; this.otpCode = ''; this.otpSubmitted = false; this.error = '';
  }

  printReceipt() {
    const w = window.open('', '_blank', 'width=400,height=500');
    if (!w) return;
    w.document.write(`<html><head><title>Withdrawal Receipt</title><style>body{font-family:Inter,Arial,sans-serif;padding:40px;color:#0f172a}h2{text-align:center;margin-bottom:24px;color:#10b981}.row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #e2e8f0;font-size:14px}.label{color:#64748b}.value{font-weight:600}.footer{text-align:center;margin-top:24px;font-size:11px;color:#94a3b8}</style></head><body>`);
    w.document.write(`<h2>✓ Withdrawal Successful</h2>`);
    w.document.write(`<div class="row"><span class="label">Reference</span><span class="value">${this.result.referenceNumber}</span></div>`);
    w.document.write(`<div class="row"><span class="label">Amount</span><span class="value" style="color:#ef4444">- ₹${this.result.amount?.toFixed(2)}</span></div>`);
    w.document.write(`<div class="row"><span class="label">Updated Balance</span><span class="value">₹${this.result.newBalance?.toFixed(2)}</span></div>`);
    w.document.write(`<div class="row"><span class="label">Date</span><span class="value">${new Date().toLocaleString('en-IN')}</span></div>`);
    w.document.write(`<div class="footer">FinEdge Banking • www.finedge.com</div>`);
    w.document.write(`</body></html>`);
    w.document.close();
    setTimeout(() => { w.print(); }, 300);
  }
}
