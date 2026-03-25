import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <!-- Floating particles -->
      <div class="particles">
        <div class="particle p1"></div>
        <div class="particle p2"></div>
        <div class="particle p3"></div>
      </div>

      <div class="login-card fade-in">
        <div class="login-brand">
          <div class="brand-icon">
            <svg viewBox="0 0 100 100" fill="none">
              <defs>
                <linearGradient id="login-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#1e40af"/>
                  <stop offset="100%" stop-color="#3b82f6"/>
                </linearGradient>
                <linearGradient id="login-accent" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#10b981"/>
                  <stop offset="100%" stop-color="#34d399"/>
                </linearGradient>
              </defs>
              <rect width="100" height="100" rx="24" fill="url(#login-grad)"/>
              <path d="M32 72 L 32 30 L 72 30" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M32 50 L 56 50" stroke="url(#login-accent)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="72" cy="72" r="8" fill="#10b981" />
            </svg>
          </div>
          <h1>FinEdge</h1>
          <p class="brand-tagline">Secure Internet Banking Portal</p>
        </div>

        <div *ngIf="sessionExpired" class="alert alert-error" style="background:#fff8e1;color:#e65100;border-color:#ffcc80">
          <span>⏱</span> Your session has expired. Please sign in again.
        </div>
        <div *ngIf="error" class="alert alert-error">{{error}}</div>
        <div *ngIf="otpMessage" class="alert alert-success">{{otpMessage}}</div>

        <!-- OTP Step -->
        <div *ngIf="otpStep">
          <div class="otp-banner">
            <div class="otp-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <h2 style="margin:0;font-size:18px;font-weight:700;color:var(--text-dark)">OTP Verification</h2>
            <p style="margin:4px 0 0;font-size:13px;color:var(--text-muted)">Enter the 6-digit OTP sent to your registered mobile</p>
          </div>

          <div class="form-group">
            <label>One-Time Password</label>
            <div class="input-icon-wrapper">
              <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <input class="form-control form-control-icon" [(ngModel)]="otpCode" placeholder="• • • • • •"
                     maxlength="6" (keyup.enter)="verifyOtp()" style="letter-spacing:8px;font-size:20px;font-weight:700;text-align:center"
                     [class.is-invalid]="otpSubmitted && !otpCode.trim()">
            </div>
            <div class="error-text" *ngIf="otpSubmitted && !otpCode.trim()">OTP is required</div>
          </div>

          <button class="btn btn-primary btn-lg login-btn" (click)="verifyOtp()" [disabled]="loading">
            <span *ngIf="loading" class="spinner"></span>
            {{loading ? 'Verifying...' : 'Verify OTP'}}
            <svg *ngIf="!loading" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          </button>

          <div class="login-footer">
            <a class="forgot-link" (click)="backToLogin()">← Back to Login</a>
          </div>
        </div>

        <!-- Login Step -->
        <div *ngIf="!otpStep">
          <!-- Role Selector -->
          <div class="role-selector">
            <div class="role-card" [class.selected]="role==='manager'" (click)="selectRole('manager')">
              <div class="role-icon role-icon-blue">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              </div>
              <span>Manager</span>
              <small>Branch Admin</small>
            </div>
            <div class="role-card" [class.selected]="role==='employee'" (click)="selectRole('employee')">
              <div class="role-icon role-icon-green">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 21v-1a5 5 0 0 1 10 0v1"/></svg>
              </div>
              <span>Employee</span>
              <small>Bank Staff</small>
            </div>
            <div class="role-card" [class.selected]="role==='customer'" (click)="selectRole('customer')">
              <div class="role-icon role-icon-purple">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="18" y2="15"/></svg>
              </div>
              <span>Customer</span>
              <small>Account Holder</small>
            </div>
          </div>

          <div *ngIf="role === 'manager'" class="form-group">
            <label>Username</label>
            <div class="input-icon-wrapper">
              <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              <input class="form-control form-control-icon" [(ngModel)]="username" placeholder="Enter your username"
                     [class.is-invalid]="submitted && !username.trim()">
            </div>
            <div class="error-text" *ngIf="submitted && !username.trim()">Username is required</div>
          </div>

          <div *ngIf="role === 'employee'" class="form-group">
            <label>Employee ID</label>
            <div class="input-icon-wrapper">
              <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
              <input class="form-control form-control-icon" [(ngModel)]="employeeId" placeholder="e.g. EMP10001"
                     [class.is-invalid]="submitted && !employeeId.trim()">
            </div>
            <div class="error-text" *ngIf="submitted && !employeeId.trim()">Employee ID is required</div>
          </div>

          <div *ngIf="role === 'customer'" class="form-group">
            <label>Customer ID (CIF Number)</label>
            <div class="input-icon-wrapper">
              <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="6" width="22" height="12" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              <input class="form-control form-control-icon" [(ngModel)]="cifNumber" placeholder="e.g. CIF1000001"
                     [class.is-invalid]="submitted && !cifNumber.trim()">
            </div>
            <div class="error-text" *ngIf="submitted && !cifNumber.trim()">Customer ID is required</div>
          </div>

          <div *ngIf="role" class="form-group">
            <label>Password</label>
            <div class="input-icon-wrapper">
              <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <input class="form-control form-control-icon" [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password"
                     placeholder="Enter your password" (keyup.enter)="login()"
                     [class.is-invalid]="submitted && !password">
              <button class="toggle-password" (click)="showPassword=!showPassword" type="button">
                <svg *ngIf="!showPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <svg *ngIf="showPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              </button>
            </div>
            <div class="error-text" *ngIf="submitted && !password">Password is required</div>
          </div>

          <!-- CAPTCHA -->
          <div *ngIf="role" class="form-group captcha-group">
            <label>Security Check</label>
            <div class="captcha-row">
              <canvas #captchaCanvas width="160" height="48" class="captcha-canvas"></canvas>
              <button type="button" class="captcha-refresh" (click)="generateCaptcha()" title="Refresh CAPTCHA">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              </button>
            </div>
            <input class="form-control" [(ngModel)]="captchaInput" placeholder="Enter the text shown above"
                   [class.is-invalid]="submitted && !captchaInput.trim()" (keyup.enter)="login()" style="margin-top:6px">
            <div class="error-text" *ngIf="submitted && !captchaInput.trim()">CAPTCHA is required</div>
            <div class="error-text" *ngIf="submitted && captchaInput.trim() && captchaInvalid">Incorrect CAPTCHA. Please try again.</div>
          </div>

          <button *ngIf="role" class="btn btn-primary btn-lg login-btn" (click)="login()" [disabled]="loading">
            <span *ngIf="loading" class="spinner"></span>
            {{loading ? 'Authenticating...' : 'Sign In'}}
            <svg *ngIf="!loading" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>

          <div *ngIf="role" class="login-footer">
            <a class="forgot-link" (click)="goToForgotPassword()">Forgot Password?</a>
            <p class="login-note">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px;margin-right:4px"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Your connection is encrypted and secure
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    [hidden] { display: none !important; }

    .particles { position: fixed; inset: 0; pointer-events: none; z-index: 0; }
    .particle {
      position: absolute;
      border-radius: 50%;
      background: rgba(59, 130, 246, 0.08);
      animation: drift 20s infinite;
    }
    .p1 { width: 300px; height: 300px; top: 10%; left: -5%; animation-delay: 0s; }
    .p2 { width: 200px; height: 200px; bottom: 10%; right: -5%; animation-delay: -7s; background: rgba(139, 92, 246, 0.06); }
    .p3 { width: 150px; height: 150px; top: 50%; left: 60%; animation-delay: -14s; background: rgba(16, 185, 129, 0.05); }
    @keyframes drift {
      0%, 100% { transform: translate(0, 0) scale(1); }
      25% { transform: translate(40px, -30px) scale(1.1); }
      50% { transform: translate(-20px, 40px) scale(0.95); }
      75% { transform: translate(30px, 20px) scale(1.05); }
    }

    .login-brand {
      text-align: center;
      margin-bottom: 28px;
      animation: brandEntry 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes brandEntry {
      from { opacity: 0; transform: translateY(-15px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .brand-icon {
      margin-bottom: 24px;
      animation: iconFloat 4s ease-in-out infinite;
      display: inline-block;
    }
    .brand-icon svg {
      width: 76px;
      height: 76px;
      border-radius: 18px;
      box-shadow: 0 12px 32px rgba(30, 64, 175, 0.35);
    }
    @keyframes iconFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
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

    /* Role Selector */
    .role-selector {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-bottom: 28px;
    }
    .role-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 18px 10px 14px;
      border-radius: 14px;
      border: 2px solid var(--border);
      cursor: pointer;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      background: var(--bg-light);
      animation: cardEntry 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }
    .role-card:nth-child(1) { animation-delay: 0.1s; }
    .role-card:nth-child(2) { animation-delay: 0.2s; }
    .role-card:nth-child(3) { animation-delay: 0.3s; }
    @keyframes cardEntry {
      from { opacity: 0; transform: translateY(12px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .role-card span {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-body);
      letter-spacing: 0.02em;
    }
    .role-card small {
      font-size: 10px;
      color: var(--text-light);
      font-weight: 400;
      margin-top: -2px;
    }
    .role-card:hover {
      border-color: var(--primary-vivid);
      background: var(--primary-50);
      transform: translateY(-3px);
      box-shadow: 0 6px 16px rgba(59, 130, 246, 0.12);
    }
    .role-card.selected {
      border-color: var(--primary-vivid);
      background: var(--primary-50);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1), 0 6px 16px rgba(59, 130, 246, 0.15);
      transform: translateY(-2px);
    }
    .role-card.selected span { color: var(--primary-vivid); }
    .role-card.selected small { color: var(--primary-vivid); opacity: 0.7; }

    .role-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .role-icon-blue { background: #eff6ff; color: #3b82f6; }
    .role-icon-green { background: #ecfdf5; color: #10b981; }
    .role-icon-purple { background: #f5f3ff; color: #7c3aed; }
    .role-card.selected .role-icon-blue { background: #3b82f6; color: #fff; box-shadow: 0 4px 14px rgba(59,130,246,0.35); transform: scale(1.05); }
    .role-card.selected .role-icon-green { background: #10b981; color: #fff; box-shadow: 0 4px 14px rgba(16,185,129,0.35); transform: scale(1.05); }
    .role-card.selected .role-icon-purple { background: #7c3aed; color: #fff; box-shadow: 0 4px 14px rgba(124,58,237,0.35); transform: scale(1.05); }

    /* Form Fields */
    .input-icon-wrapper {
      position: relative;
    }
    .input-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-light);
      pointer-events: none;
      z-index: 1;
      transition: color 0.2s;
    }
    .form-control-icon {
      padding-left: 42px !important;
    }
    .form-control-icon:focus ~ .input-icon,
    .form-control-icon:focus + .input-icon { color: var(--primary-vivid); }
    .toggle-password {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--text-light);
      cursor: pointer;
      padding: 4px;
      transition: color 0.2s;
    }
    .toggle-password:hover { color: var(--text-body); }

    /* Sign In Button */
    .login-btn {
      width: 100%;
      gap: 8px;
      margin-top: 4px;
      position: relative;
      overflow: hidden;
    }
    .login-btn::after {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 60%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
      transition: none;
      animation: btnShimmer 3s ease-in-out infinite;
    }
    @keyframes btnShimmer {
      0%, 100% { left: -100%; }
      50% { left: 150%; }
    }
    .login-btn svg {
      transition: transform 0.2s ease;
    }
    .login-btn:hover svg {
      transform: translateX(3px);
    }
    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Footer */
    .login-footer { text-align: center; margin-top: 24px; }
    .forgot-link {
      color: var(--primary-vivid);
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.2s;
    }
    .forgot-link:hover { color: var(--primary); text-decoration: underline; }
    .login-note {
      margin-top: 16px;
      font-size: 11px;
      color: var(--text-light);
    }

    /* OTP Banner */
    .otp-banner {
      text-align: center;
      margin-bottom: 24px;
      padding: 20px;
      background: linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%);
      border-radius: 14px;
      border: 1px solid rgba(59, 130, 246, 0.1);
    }
    .otp-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: linear-gradient(135deg, #3b82f6, #7c3aed);
      color: #fff;
      margin-bottom: 12px;
      box-shadow: 0 6px 20px rgba(59, 130, 246, 0.3);
    }

    .alert-success {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 16px;
    }

    /* CAPTCHA */
    .captcha-group { margin-bottom: 4px; }
    .captcha-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .captcha-canvas {
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: #f1f5f9;
      cursor: default;
    }
    .captcha-refresh {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--bg-light);
      color: var(--text-body);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }
    .captcha-refresh:hover {
      border-color: var(--primary-vivid);
      color: var(--primary-vivid);
      background: var(--primary-50);
      transform: rotate(90deg);
    }

    @media (max-width: 480px) {
      .role-selector { gap: 6px; }
      .role-card { padding: 12px 6px 10px; }
    }
  `]
})
export class LoginComponent implements OnInit, AfterViewInit {
  @ViewChild('captchaCanvas') captchaCanvasRef!: ElementRef<HTMLCanvasElement>;

  role = '';
  username = ''; password = ''; employeeId = ''; cifNumber = '';
  error = ''; loading = false; submitted = false;
  sessionExpired = false;
  showPassword = false;

  // CAPTCHA state
  captchaText = '';
  captchaInput = '';
  captchaInvalid = false;

  // OTP state
  otpStep = false;
  otpToken = '';
  otpCode = '';
  otpMessage = '';
  otpSubmitted = false;

  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['sessionExpired'] === 'true') {
        this.sessionExpired = true;
      }
    });
  }

  ngAfterViewInit() {
    setTimeout(() => this.generateCaptcha(), 100);
  }

  selectRole(r: string) {
    this.role = r; this.error = ''; this.submitted = false; this.sessionExpired = false; this.captchaInvalid = false;
    setTimeout(() => this.generateCaptcha(), 50);
  }
  onRoleChange() { this.error = ''; this.submitted = false; this.sessionExpired = false; }

  generateCaptcha() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    this.captchaText = '';
    for (let i = 0; i < 5; i++) {
      this.captchaText += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.captchaInput = '';
    this.captchaInvalid = false;

    const canvas = this.captchaCanvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Noise dots
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = `rgba(${Math.random()*150},${Math.random()*150},${Math.random()*150},0.3)`;
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Noise lines
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(${Math.random()*150},${Math.random()*150},${Math.random()*150},0.3)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    // Draw each character with random rotation and color
    const colors = ['#1e40af', '#7c3aed', '#dc2626', '#0d9488', '#b45309', '#4338ca'];
    ctx.textBaseline = 'middle';
    for (let i = 0; i < this.captchaText.length; i++) {
      ctx.save();
      const x = 18 + i * 28;
      const y = 24 + (Math.random() * 10 - 5);
      const angle = (Math.random() - 0.5) * 0.5;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = `bold ${20 + Math.floor(Math.random() * 6)}px monospace`;
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      ctx.fillText(this.captchaText[i], 0, 0);
      ctx.restore();
    }

    // Strike-through line
    ctx.strokeStyle = `rgba(${50+Math.random()*100},${50+Math.random()*100},${50+Math.random()*100},0.5)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(10, 20 + Math.random() * 10);
    ctx.bezierCurveTo(50, 10 + Math.random() * 30, 110, 10 + Math.random() * 30, 150, 20 + Math.random() * 10);
    ctx.stroke();
  }

  login() {
    this.submitted = true; this.error = ''; this.captchaInvalid = false;
    this.password = this.password.trim();

    if (!this.role) { this.error = 'Please select a role'; return; }

    // Validate CAPTCHA first
    if (!this.captchaInput.trim()) { this.error = 'Please enter the CAPTCHA'; return; }
    if (this.captchaInput.trim() !== this.captchaText) {
      this.captchaInvalid = true;
      this.error = 'Incorrect CAPTCHA. Please try again.';
      this.generateCaptcha();
      return;
    }

    let credentials: any = {};
    if (this.role === 'manager') {
      if (!this.username.trim()) { this.error = 'Username is required'; return; }
      if (!this.password) { this.error = 'Password is required'; return; }
      credentials = { username: this.username.trim(), password: this.password };
    } else if (this.role === 'employee') {
      if (!this.employeeId.trim()) { this.error = 'Employee ID is required'; return; }
      if (!this.password) { this.error = 'Password is required'; return; }
      credentials = { employeeId: this.employeeId.trim(), password: this.password };
    } else if (this.role === 'customer') {
      if (!this.cifNumber.trim()) { this.error = 'Customer ID is required'; return; }
      if (!this.password) { this.error = 'Password is required'; return; }
      credentials = { cifNumber: this.cifNumber.trim(), password: this.password };
    }

    this.loading = true;
    this.auth.login(this.role, credentials).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.otpRequired) {
          // Step 2: Show OTP input
          this.otpStep = true;
          this.otpToken = res.otpToken;
          this.otpMessage = 'OTP has been sent to your registered mobile number.';
          this.error = '';
        } else {
          // Fallback for direct login (shouldn't happen with new backend)
          this.auth.setUser(res);
          this.navigateAfterLogin(res);
        }
      },
      error: (err: any) => {
        this.error = err.error?.error || 'Authentication failed. Please check your credentials.';
        this.loading = false;
      }
    });
  }

  verifyOtp() {
    this.otpSubmitted = true;
    this.error = '';
    this.otpMessage = '';

    if (!this.otpCode.trim()) { this.error = 'Please enter the OTP'; return; }

    this.loading = true;
    this.auth.verifyLoginOtp(this.otpToken, this.otpCode.trim()).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.auth.setUser(res);
        this.navigateAfterLogin(res);
      },
      error: (err: any) => {
        this.error = err.error?.error || 'OTP verification failed. Please try again.';
        this.loading = false;
      }
    });
  }

  backToLogin() {
    this.otpStep = false;
    this.otpToken = '';
    this.otpCode = '';
    this.otpMessage = '';
    this.otpSubmitted = false;
    this.error = '';
    this.submitted = false;
  }

  private navigateAfterLogin(res: any) {
    if (res.firstLogin) {
      this.router.navigate(['/change-password']);
    } else {
      if (res.role === 'MANAGER') this.router.navigate(['/manager']);
      else if (res.role === 'EMPLOYEE') this.router.navigate(['/employee']);
      else if (res.role === 'CUSTOMER') this.router.navigate(['/customer']);
    }
  }

  goToForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }
}
