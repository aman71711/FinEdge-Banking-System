import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AccountService } from '../../services/account.service';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-container fade-in">
      <!-- Shimmer Loading State -->
      <div *ngIf="loading" class="shimmer-loading-state">
        <div class="shimmer-card" style="padding:28px;margin-bottom:24px;border-radius:16px">
          <div class="shimmer-line w-40" style="height:16px;margin-bottom:6px"></div>
          <div class="shimmer-line w-50" style="height:12px;margin-bottom:20px"></div>
          <div class="shimmer-line w-70" style="height:40px;margin-bottom:16px"></div>
          <div style="display:flex;gap:32px">
            <div class="shimmer-line" style="width:100px;height:14px"></div>
            <div class="shimmer-line" style="width:100px;height:14px"></div>
            <div class="shimmer-line" style="width:100px;height:14px"></div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px">
          <div class="shimmer-card" style="height:200px"><div class="shimmer-box" style="width:100%;height:100%"></div></div>
          <div class="shimmer-card" style="height:200px"><div class="shimmer-box" style="width:100%;height:100%"></div></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">
          <div class="shimmer-card" style="height:100px"><div class="shimmer-line h-md w-50" style="margin-top:12px"></div><div class="shimmer-line h-lg w-70"></div></div>
          <div class="shimmer-card" style="height:100px"><div class="shimmer-line h-md w-50" style="margin-top:12px"></div><div class="shimmer-line h-lg w-70"></div></div>
          <div class="shimmer-card" style="height:100px"><div class="shimmer-line h-md w-50" style="margin-top:12px"></div><div class="shimmer-line h-lg w-70"></div></div>
          <div class="shimmer-card" style="height:100px"><div class="shimmer-line h-md w-50" style="margin-top:12px"></div><div class="shimmer-line h-lg w-70"></div></div>
        </div>
      </div>

      <!-- Actual Content -->
      <div *ngIf="!loading">
      <!-- Balance Card -->
      <div class="balance-card">
        <div class="balance-card-bg"></div>
        <div class="balance-card-content">
          <div class="balance-top">
            <div>
              <div class="balance-greeting">Good {{getGreeting()}}, {{auth.getUser()?.name}}</div>
              <div class="balance-subtitle">{{today}}</div>
            </div>
            <div class="balance-chip">
              <svg width="28" height="20" viewBox="0 0 28 20" fill="none">
                <rect x="0.5" y="0.5" width="27" height="19" rx="3" stroke="rgba(255,255,255,0.3)"/>
                <rect x="4" y="4" width="8" height="12" rx="1.5" fill="rgba(255,255,255,0.2)"/>
                <line x1="12" y1="7" x2="20" y2="7" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
                <line x1="12" y1="10" x2="24" y2="10" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
                <line x1="12" y1="13" x2="18" y2="13" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
              </svg>
            </div>
          </div>
          <div class="balance-amount-section">
            <div class="balance-label">
              Available Balance
              <button class="balance-toggle-btn" (click)="toggleBalanceVisibility()" title="{{balanceVisible ? 'Hide' : 'Show'}} Balance">
                <!-- Eye Open Icon -->
                <svg *ngIf="balanceVisible" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                <!-- Eye Closed Icon -->
                <svg *ngIf="!balanceVisible" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>
            <div class="balance-amount">
              <span *ngIf="balanceVisible">₹{{displayBalance | number:'1.2-2'}}</span>
              <span *ngIf="!balanceVisible" class="balance-masked">₹ X,XX,XXX</span>
            </div>
          </div>
          <div class="balance-details">
            <div class="balance-detail-item">
              <span class="detail-label">Account</span>
              <span class="detail-value">{{balance?.accountNumber}}</span>
            </div>
            <div class="balance-detail-item">
              <span class="detail-label">Type</span>
              <span class="detail-value">{{balance?.accountType}}</span>
            </div>
            <div class="balance-detail-item">
              <span class="detail-label">IFSC</span>
              <span class="detail-value">{{balance?.ifscCode || 'FNED0001234'}}</span>
            </div>
          </div>
          <!-- Last Login Info -->
          <div *ngIf="lastLogin" class="last-login-info">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Last login: {{lastLogin}}
          </div>
        </div>
      </div>

      <!-- Quick Actions Bar -->
      <div class="quick-actions-bar">
        <a routerLink="/customer/transfer" *ngIf="!auth.getUser()?.isMinor" class="qa-item">
          <div class="qa-icon qa-send"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></div>
          <span>Send</span>
        </a>
        <a routerLink="/customer/deposit" class="qa-item">
          <div class="qa-icon qa-add"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg></div>
          <span>Deposit</span>
        </a>
        <a routerLink="/customer/withdraw" class="qa-item">
          <div class="qa-icon qa-withdraw"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg></div>
          <span>Withdraw</span>
        </a>
        <a routerLink="/customer/transactions" class="qa-item">
          <div class="qa-icon qa-stmt"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>
          <span>Statement</span>
        </a>
        <a routerLink="/customer/profile" class="qa-item">
          <div class="qa-icon qa-profile"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
          <span>Profile</span>
        </a>
      </div>

      <!-- Virtual Debit Card + Spending Analytics Row -->
      <div class="dashboard-two-col">
        <!-- Virtual Debit Card -->
        <div class="virtual-card-section">
          <div class="section-label">Virtual Debit Card</div>
          <div class="virtual-card" [class.flipped]="cardFlipped" (mousemove)="onCardMove($event)" (mouseleave)="onCardLeave()" (click)="toggleFlip()">
            <div class="virtual-card-inner" #virtualCardInner>
              <!-- Front -->
              <div class="virtual-card-front">
                <div class="vc-top">
                  <div class="vc-bank" style="display:flex;align-items:center;gap:6px">
                    <svg width="18" height="18" viewBox="0 0 100 100" fill="none">
                      <rect width="100" height="100" rx="24" fill="rgba(255,255,255,0.2)"/>
                      <path d="M32 72 L 32 30 L 72 30" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
                      <path d="M32 50 L 56 50" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
                      <circle cx="72" cy="72" r="8" fill="white" />
                    </svg>
                    FINEDGE
                  </div>
                  <div class="vc-type">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M4 16v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/><path d="M2 12h20"/></svg>
                  </div>
                </div>
                <div class="vc-chip-row">
                  <div class="vc-chip-gold">
                    <svg width="36" height="28" viewBox="0 0 36 28" fill="none">
                      <rect x="0.5" y="0.5" width="35" height="27" rx="4" stroke="rgba(0,0,0,0.2)"/>
                      <rect x="4" y="4" width="12" height="20" rx="2" fill="rgba(0,0,0,0.1)"/>
                      <line x1="16" y1="9" x2="28" y2="9" stroke="rgba(0,0,0,0.15)" stroke-width="1.5"/>
                      <line x1="16" y1="14" x2="32" y2="14" stroke="rgba(0,0,0,0.15)" stroke-width="1.5"/>
                      <line x1="16" y1="19" x2="24" y2="19" stroke="rgba(0,0,0,0.15)" stroke-width="1.5"/>
                    </svg>
                  </div>
                  <div class="vc-nfc">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5.4 18.6a9 9 0 0 1 0-13.2"/><path d="M9 15a4 4 0 0 1 0-6"/><path d="M12.6 11.4a1 1 0 0 1 0-1.2"/></svg>
                  </div>
                </div>
                <div class="vc-number">
                  <span>XXXX</span>
                  <span>XXXX</span>
                  <span>XXXX</span>
                  <span>{{getCardLast4()}}</span>
                </div>
                <div class="vc-bottom">
                  <div>
                    <div class="vc-label">CARD HOLDER</div>
                    <div class="vc-name">{{auth.getUser()?.name | uppercase}}</div>
                  </div>
                  <div>
                    <div class="vc-label">EXPIRES</div>
                    <div class="vc-name">{{getCardExpiry()}}</div>
                  </div>
                </div>
              </div>
              <!-- Back -->
              <div class="virtual-card-back">
                <div class="vc-strip"></div>
                <div class="vc-cvv-section">
                  <div class="vc-label">CVV</div>
                  <div class="vc-cvv">XXX</div>
                </div>
                <div class="vc-back-info">
                  <p>This is a virtual debit card for online transactions.</p>
                  <p style="font-size:9px;margin-top:8px;opacity:0.5">FinEdge Banking • Secure Digital Card</p>
                </div>
              </div>
            </div>
            <div class="vc-tap-hint">Tap to {{cardFlipped ? 'see front' : 'flip'}}</div>
          </div>
        </div>

        <!-- Spending Analytics Chart -->
        <div class="analytics-section">
          <div class="section-label">Spend Analyzer</div>
          <div class="analytics-card" *ngIf="spendingData.total > 0">
            <div class="chart-container">
              <div class="donut-chart"
                   [style.background]="getDonutGradient()">
                <div class="donut-center">
                  <div class="donut-total-label">Total Volume</div>
                  <div class="donut-total-value">₹{{spendingData.total | number:'1.0-0'}}</div>
                </div>
              </div>
              <div class="chart-legend">
                <div class="legend-item">
                  <span class="legend-dot" style="background:#10b981"></span>
                  <div class="legend-info">
                    <span class="legend-label">Money In (Credits)</span>
                    <span class="legend-value">₹{{spendingData.credits | number:'1.0-0'}}</span>
                  </div>
                </div>
                <div class="legend-item" style="margin-top:8px">
                  <span class="legend-dot" style="background:#ef4444"></span>
                  <div class="legend-info">
                    <span class="legend-label">Money Out (Debits)</span>
                    <span class="legend-value">₹{{spendingData.debits | number:'1.0-0'}}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="analytics-empty" *ngIf="spendingData.total === 0">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="opacity:0.3"><circle cx="12" cy="12" r="10"/><path d="M16 12H8"/></svg>
            <p>No transactions this month</p>
          </div>
        </div>
      </div>

      <!-- Monthly Summary Stats -->
      <div class="section-label">Monthly Summary</div>
      <div class="stats-grid-4">
        <div class="stat-card-new stat-green">
          <div class="stat-icon-new">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-label-new">Deposits</div>
            <div class="stat-value-new">₹{{monthlyStats.deposits | number:'1.0-0'}}</div>
            <div class="stat-change" *ngIf="monthlyStats.depositsChange !== 0"
                 [class.positive]="monthlyStats.depositsChange > 0"
                 [class.negative]="monthlyStats.depositsChange < 0">
              {{monthlyStats.depositsChange > 0 ? '↑' : '↓'}} {{abs(monthlyStats.depositsChange)}}%
            </div>
          </div>
        </div>
        <div class="stat-card-new stat-red">
          <div class="stat-icon-new">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-label-new">Withdrawals</div>
            <div class="stat-value-new">₹{{monthlyStats.withdrawals | number:'1.0-0'}}</div>
            <div class="stat-change" *ngIf="monthlyStats.withdrawalsChange !== 0"
                 [class.positive]="monthlyStats.withdrawalsChange < 0"
                 [class.negative]="monthlyStats.withdrawalsChange > 0">
              {{monthlyStats.withdrawalsChange > 0 ? '↑' : '↓'}} {{abs(monthlyStats.withdrawalsChange)}}%
            </div>
          </div>
        </div>
        <div class="stat-card-new stat-blue">
          <div class="stat-icon-new">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-label-new">Transactions</div>
            <div class="stat-value-new">{{monthlyStats.count}}</div>
          </div>
        </div>
        <div class="stat-card-new" [ngClass]="monthlyStats.netSavings >= 0 ? 'stat-emerald' : 'stat-orange'">
          <div class="stat-icon-new">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div class="stat-content">
            <div class="stat-label-new">Net Savings</div>
            <div class="stat-value-new">{{monthlyStats.netSavings >= 0 ? '+' : ''}}₹{{abs(monthlyStats.netSavings) | number:'1.0-0'}}</div>
          </div>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="section-label">
        Recent Transactions
        <a routerLink="/customer/transactions" class="view-all-link">View All →</a>
      </div>

      <div class="recent-transactions-card">
        <div *ngIf="recentTransactions.length === 0" class="no-transactions">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="opacity:0.3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          <p>No recent transactions</p>
        </div>
        <div *ngFor="let t of recentTransactions" class="txn-item">
          <div class="txn-icon" [class.credit]="isCredit(t)" [class.debit]="!isCredit(t)">
            <svg *ngIf="isCredit(t)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
            <svg *ngIf="!isCredit(t)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          </div>
          <div class="txn-details">
            <div class="txn-type">{{formatTxnType(t.transactionType)}}</div>
            <div class="txn-date">{{t.createdAt | date:'dd MMM, hh:mm a'}}</div>
          </div>
          <div class="txn-amount" [class.credit]="isCredit(t)" [class.debit]="!isCredit(t)">
            {{isCredit(t) ? '+' : '-'}} ₹{{t.amount | number:'1.2-2'}}
          </div>
        </div>
      </div>

      </div><!-- end !loading wrapper -->
    </div>
  `,
  styles: [`
    .balance-card {
      position: relative;
      border-radius: 20px;
      overflow: hidden;
      margin-bottom: 28px;
      box-shadow: 0 12px 40px rgba(15, 23, 42, 0.2);
    }
    .balance-card-bg {
      position: absolute;
      inset: 0;
      background-color: #0f172a;
      background-image: 
        radial-gradient(at 0% 0%, rgba(59, 130, 246, 0.4) 0px, transparent 50%),
        radial-gradient(at 100% 0%, rgba(124, 58, 237, 0.3) 0px, transparent 50%),
        radial-gradient(at 100% 100%, rgba(16, 185, 129, 0.2) 0px, transparent 50%),
        radial-gradient(at 0% 100%, rgba(236, 72, 153, 0.2) 0px, transparent 50%);
    }
    .balance-card-bg::after {
      content: '';
      position: absolute;
      inset: 0;
      opacity: 0.15;
      mix-blend-mode: overlay;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
    }
    .balance-card-content {
      position: relative;
      z-index: 1;
      padding: 32px 36px 28px;
      color: #fff;
    }
    .balance-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 28px;
    }
    .balance-greeting {
      font-size: 18px;
      font-weight: 600;
      color: rgba(255,255,255,0.9);
    }
    .balance-subtitle {
      font-size: 13px;
      color: rgba(255,255,255,0.45);
      margin-top: 4px;
    }
    .balance-chip {
      opacity: 0.6;
      padding: 8px;
    }
    .balance-amount-section {
      margin-bottom: 28px;
    }
    .balance-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      color: rgba(255,255,255,0.5);
      font-weight: 600;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .balance-toggle-btn {
      background: rgba(255,255,255,0.1);
      border: none;
      border-radius: 6px;
      padding: 4px 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      color: rgba(255,255,255,0.7);
    }
    .balance-toggle-btn:hover {
      background: rgba(255,255,255,0.2);
      color: #fff;
    }
    .balance-amount {
      font-size: 40px;
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1;
      color: #ffffff;
    }
    .balance-masked {
      letter-spacing: 4px;
      font-size: 28px;
      opacity: 0.45;
      color: #ffffff;
    }
    .balance-details {
      display: flex;
      gap: 32px;
      padding: 16px 24px;
      margin: 20px -36px -28px;
      background: rgba(255, 255, 255, 0.05);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    .balance-detail-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .detail-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: rgba(255,255,255,0.5);
      font-weight: 600;
    }
    .detail-value {
      font-size: 13px;
      font-weight: 600;
      color: rgba(255,255,255,0.9);
      letter-spacing: 0.5px;
    }
    .last-login-info {
      position: absolute;
      bottom: 24px;
      right: 36px;
      font-size: 10px;
      color: rgba(255,255,255,0.4);
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    /* ===== Quick Actions Bar ===== */
    .quick-actions-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--surface);
      padding: 24px 32px;
      border-radius: 20px;
      margin-bottom: 32px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.03);
    }
    @media (max-width: 640px) {
      .quick-actions-bar { flex-wrap: wrap; gap: 16px; justify-content: space-around; padding: 20px; }
      .qa-item { width: calc(33% - 16px); }
    }
    .qa-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text-body);
      font-size: 13px;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .qa-item:hover { color: var(--primary); transform: translateY(-2px); }
    .qa-icon {
      width: 52px;
      height: 52px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .qa-item:hover .qa-icon { transform: scale(1.1); box-shadow: 0 10px 20px rgba(0,0,0,0.06); }
    .qa-send { background: #eff6ff; color: #3b82f6; }
    .qa-add { background: #ecfdf5; color: #10b981; }
    .qa-withdraw { background: #fef2f2; color: #ef4444; }
    .qa-stmt { background: #fdf4ff; color: #d946ef; }
    .qa-profile { background: #f3f4f6; color: #4b5563; }

    /* ===== Two Column Layout ===== */
    .dashboard-two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .dashboard-two-col { grid-template-columns: 1fr; }
    }

    /* ===== Virtual Debit Card ===== */
    .virtual-card-section { perspective: 1200px; }
    .virtual-card {
      width: 100%;
      max-width: 360px;
      aspect-ratio: 1.586;
      cursor: pointer;
      position: relative;
    }
    .virtual-card-inner {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .virtual-card.flipped .virtual-card-inner {
      transform: rotateY(180deg);
    }
    .virtual-card-front, .virtual-card-back {
      position: absolute;
      inset: 0;
      border-radius: 16px;
      backface-visibility: hidden;
      padding: 24px 28px;
      color: #fff;
      overflow: hidden;
    }
    .virtual-card-front {
      background: linear-gradient(135deg, #0c1220 0%, #1a365d 40%, #2563eb 100%);
      box-shadow: 0 12px 40px rgba(30, 64, 175, 0.4), inset 0 1px 0 rgba(255,255,255,0.1);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .virtual-card-front::before {
      content: '';
      position: absolute;
      top: -30%;
      right: -20%;
      width: 200px;
      height: 200px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(96,165,250,0.2), transparent 70%);
    }
    .virtual-card-back {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      box-shadow: 0 12px 40px rgba(30, 64, 175, 0.4);
      transform: rotateY(180deg);
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .vc-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .vc-bank {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.1em;
      opacity: 0.95;
      text-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    .vc-type {
      opacity: 0.8;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
    }
    .vc-chip-row { 
      margin: 8px 0;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .vc-chip-gold {
      opacity: 0.9;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
      background: linear-gradient(135deg, #fef08a 0%, #eab308 50%, #ca8a04 100%);
      border-radius: 4px;
      padding: 0;
      width: 36px;
      height: 28px;
    }
    .vc-nfc {
      opacity: 0.7;
      color: rgba(255,255,255,0.8);
    }
    .vc-number {
      display: flex;
      gap: 16px;
      font-size: 18px;
      font-weight: 600;
      letter-spacing: 2px;
      font-family: 'Courier New', monospace;
    }
    .vc-bottom {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .vc-label {
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      opacity: 0.5;
      margin-bottom: 2px;
    }
    .vc-name {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.05em;
    }
    .vc-strip {
      width: 100%;
      height: 40px;
      background: rgba(0,0,0,0.6);
      border-radius: 4px;
      margin-bottom: 20px;
    }
    .vc-cvv-section {
      background: rgba(255,255,255,0.1);
      border-radius: 6px;
      padding: 10px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    .vc-cvv {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 4px;
      font-family: monospace;
    }
    .vc-back-info {
      font-size: 10px;
      opacity: 0.5;
      line-height: 1.5;
    }
    .vc-tap-hint {
      text-align: center;
      font-size: 11px;
      color: var(--text-light);
      margin-top: 8px;
    }

    /* ===== Spending Analytics ===== */
    .analytics-card {
      background: var(--bg-white);
      border-radius: 14px;
      border: 1px solid var(--border);
      padding: 22px;
      box-shadow: var(--shadow-sm);
      transition: box-shadow 0.3s ease;
    }
    .analytics-card:hover {
      box-shadow: 0 6px 20px rgba(0,0,0,0.06);
    }
    .chart-container {
      display: flex;
      align-items: center;
      gap: 24px;
    }
    .donut-chart {
      width: 140px;
      height: 140px;
      border-radius: 50%;
      position: relative;
      flex-shrink: 0;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05), inset 0 2px 5px rgba(255,255,255,0.5);
      transition: transform 0.3s ease;
    }
    .donut-chart:hover {
      transform: scale(1.05);
    }
    .donut-center {
      position: absolute;
      inset: 20px;
      background: var(--bg-white);
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: inset 0 3px 6px rgba(0,0,0,0.04), 0 2px 4px rgba(255,255,255,1);
    }
    .donut-total-label {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
    }
    .donut-total-value {
      font-size: 14px;
      font-weight: 800;
      color: var(--text-dark);
      margin-top: 2px;
    }
    .chart-legend {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 3px;
      flex-shrink: 0;
    }
    .legend-info {
      display: flex;
      justify-content: space-between;
      flex: 1;
    }
    .legend-label {
      font-size: 12px;
      color: var(--text-muted);
      font-weight: 500;
    }
    .legend-value {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-dark);
      font-variant-numeric: tabular-nums;
    }
    .analytics-empty {
      background: var(--bg-white);
      border-radius: 16px;
      border: 1px solid var(--border);
      padding: 48px 24px;
      text-align: center;
      color: var(--text-muted);
    }
    .analytics-empty p {
      margin-top: 8px;
      font-size: 13px;
    }

    /* ===== Enhanced Stat Cards ===== */
    .stats-grid-4 {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
      margin-bottom: 24px;
    }
    @media (max-width: 1024px) {
      .stats-grid-4 { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .stats-grid-4 { grid-template-columns: 1fr; }
    }
    .stat-card-new {
      background: var(--bg-white);
      border-radius: 13px;
      border: 1px solid var(--border);
      padding: 16px 18px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: var(--shadow-sm);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .stat-card-new:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 20px rgba(0,0,0,0.07);
    }
    .stat-icon-new {
      width: 42px;
      height: 42px;
      border-radius: 11px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform 0.3s ease;
    }
    .stat-card-new:hover .stat-icon-new {
      transform: scale(1.1) rotate(-5deg);
    }
    .stat-card-new.stat-green .stat-icon-new { background: rgba(16,185,129,0.1); color: #10b981; }
    .stat-card-new.stat-red .stat-icon-new { background: rgba(239,68,68,0.1); color: #ef4444; }
    .stat-card-new.stat-blue .stat-icon-new { background: rgba(59,130,246,0.1); color: #3b82f6; }
    .stat-card-new.stat-emerald .stat-icon-new { background: rgba(16,185,129,0.1); color: #059669; }
    .stat-card-new.stat-orange .stat-icon-new { background: rgba(245,158,11,0.1); color: #d97706; }

    .stat-label-new {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }
    .stat-value-new {
      font-size: 18px;
      font-weight: 800;
      color: var(--text-dark);
      line-height: 1.2;
      font-variant-numeric: tabular-nums;
    }
    .stat-change {
      font-size: 11px;
      font-weight: 700;
      margin-top: 2px;
    }
    .stat-change.positive { color: #10b981; }
    .stat-change.negative { color: #ef4444; }

    /* ===== Section & Transactions ===== */
    .section-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .view-all-link {
      font-size: 13px;
      font-weight: 600;
      color: var(--primary-vivid);
      text-decoration: none;
      transition: all 0.2s;
    }
    .view-all-link:hover {
      color: var(--primary);
    }
    .recent-transactions-card {
      background: var(--bg-white);
      border-radius: 14px;
      border: 1px solid var(--border);
      padding: 6px;
      margin-bottom: 24px;
      box-shadow: var(--shadow-sm);
    }
    .no-transactions {
      text-align: center;
      padding: 32px 16px;
      color: var(--text-muted);
    }
    .no-transactions p {
      margin-top: 8px;
      font-size: 13px;
    }
    .txn-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 10px;
      transition: background 0.2s;
    }
    .txn-item:hover {
      background: var(--bg-light);
    }
    .txn-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .txn-icon.credit {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }
    .txn-icon.debit {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }
    .txn-details {
      flex: 1;
      min-width: 0;
    }
    .txn-type {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .txn-date {
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 2px;
    }
    .txn-amount {
      font-size: 14px;
      font-weight: 700;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .txn-amount.credit {
      color: #10b981;
    }
    .txn-amount.debit {
      color: #ef4444;
    }

    /* ===== Quick Actions ===== */
    .action-arrow {
      position: absolute;
      bottom: 24px;
      right: 24px;
      font-size: 20px;
      color: var(--text-light);
      transition: all 0.3s ease;
      z-index: 1;
    }
    .action-card:hover .action-arrow {
      color: var(--primary-vivid);
      transform: translateX(4px);
    }

    @media (max-width: 768px) {
      .balance-card-content { padding: 28px 24px; }
      .balance-amount { font-size: 36px; }
      .balance-masked { font-size: 28px; }
      .balance-details { gap: 20px; flex-wrap: wrap; }
      .vc-number { font-size: 14px; gap: 10px; }
      .chart-container { flex-direction: column; }
      .donut-chart { width: 120px; height: 120px; }
    }
  `]
})
export class CustomerDashboardComponent implements OnInit {
  balance: any;
  balanceVisible = false;
  loading = true;
  displayBalance = 0;
  today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  recentTransactions: any[] = [];
  lastLogin: string = '';
  monthlyStats = { deposits: 0, withdrawals: 0, count: 0, netSavings: 0, depositsChange: 0, withdrawalsChange: 0 };
  spendingData = { credits: 0, debits: 0, total: 0 };
  cardFlipped = false;

  @ViewChild('virtualCardInner') virtualCardInner!: ElementRef;

  constructor(public auth: AuthService, private accountService: AccountService) { }

  ngOnInit() {
    const cif = this.auth.getUser()?.id;
    if (cif) {
      this.accountService.getBalance(cif).subscribe(b => {
        this.balance = b;
        this.animateBalance(b.balance || 0);
      });
      this.accountService.getTransactions(cif).subscribe((txns: any[]) => {
        this.recentTransactions = txns.slice(0, 5);
        this.calculateMonthlyStats(txns);
        this.calculateSpendingData(txns);
        this.loading = false;
      });
    } else {
      this.loading = false;
    }
    const storedLastLogin = localStorage.getItem('bms_last_login');
    if (storedLastLogin) {
      this.lastLogin = storedLastLogin;
    }
    localStorage.setItem('bms_last_login', new Date().toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    }));
  }

  calculateMonthlyStats(txns: any[]) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const monthlyTxns = txns.filter(t => new Date(t.createdAt) >= monthStart);
    const prevMonthTxns = txns.filter(t => {
      const d = new Date(t.createdAt);
      return d >= prevMonthStart && d < monthStart;
    });

    this.monthlyStats.count = monthlyTxns.length;
    this.monthlyStats.deposits = monthlyTxns
      .filter(t => t.transactionType === 'DEPOSIT' || t.transactionType === 'CREDIT')
      .reduce((sum, t) => sum + t.amount, 0);
    this.monthlyStats.withdrawals = monthlyTxns
      .filter(t => t.transactionType === 'WITHDRAWAL' || t.transactionType === 'TRANSFER')
      .reduce((sum, t) => sum + t.amount, 0);
    this.monthlyStats.netSavings = this.monthlyStats.deposits - this.monthlyStats.withdrawals;

    // Calculate % change vs previous month
    const prevDeposits = prevMonthTxns
      .filter(t => t.transactionType === 'DEPOSIT' || t.transactionType === 'CREDIT')
      .reduce((sum, t) => sum + t.amount, 0);
    const prevWithdrawals = prevMonthTxns
      .filter(t => t.transactionType === 'WITHDRAWAL' || t.transactionType === 'TRANSFER')
      .reduce((sum, t) => sum + t.amount, 0);

    this.monthlyStats.depositsChange = prevDeposits > 0
      ? Math.round(((this.monthlyStats.deposits - prevDeposits) / prevDeposits) * 100) : 0;
    this.monthlyStats.withdrawalsChange = prevWithdrawals > 0
      ? Math.round(((this.monthlyStats.withdrawals - prevWithdrawals) / prevWithdrawals) * 100) : 0;
  }

  calculateSpendingData(txns: any[]) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyTxns = txns.filter(t => new Date(t.createdAt) >= monthStart);

    this.spendingData.credits = monthlyTxns
      .filter(t => t.transactionType === 'DEPOSIT' || t.transactionType === 'CREDIT' || t.transactionType === 'OPENING_BALANCE')
      .reduce((sum, t) => sum + t.amount, 0);
      
    this.spendingData.debits = monthlyTxns
      .filter(t => t.transactionType === 'WITHDRAWAL' || t.transactionType === 'TRANSFER')
      .reduce((sum, t) => sum + t.amount, 0);
      
    this.spendingData.total = this.spendingData.credits + this.spendingData.debits;
  }

  getDonutGradient(): string {
    const t = this.spendingData.total;
    if (t === 0) return '#e2e8f0';
    const c = (this.spendingData.credits / t) * 100;
    // Credits=green, Debits=red
    return `conic-gradient(#10b981 0% ${c}%, #ef4444 ${c}% 100%)`;
  }

  toggleBalanceVisibility() {
    this.balanceVisible = !this.balanceVisible;
  }

  onCardMove(event: MouseEvent) {
    if (!this.virtualCardInner || this.cardFlipped) return;
    const card = this.virtualCardInner.nativeElement;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * 12;
    const rotateY = ((x - centerX) / centerX) * -12;
    
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.transition = 'none';
  }

  onCardLeave() {
    if (!this.virtualCardInner || this.cardFlipped) return;
    const card = this.virtualCardInner.nativeElement;
    card.style.transform = '';
    card.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  }

  toggleFlip() {
    this.cardFlipped = !this.cardFlipped;
    if (this.virtualCardInner) {
      const card = this.virtualCardInner.nativeElement;
      card.style.transform = '';
      card.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    }
  }

  getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Morning';
    if (h < 17) return 'Afternoon';
    return 'Evening';
  }

  isCredit(t: any): boolean {
    return t.transactionType === 'DEPOSIT' || t.transactionType === 'CREDIT' || t.transactionType === 'OPENING_BALANCE';
  }

  formatTxnType(type: string): string {
    const map: any = {
      'DEPOSIT': 'Deposit',
      'WITHDRAWAL': 'Withdrawal',
      'TRANSFER': 'Transfer Sent',
      'CREDIT': 'Transfer Received',
      'OPENING_BALANCE': 'Opening Balance'
    };
    return map[type] || type;
  }

  abs(n: number): number {
    return Math.abs(n);
  }

  getCardLast4(): string {
    const accNo = this.balance?.accountNumber || '';
    return accNo.length >= 4 ? accNo.slice(-4) : '0000';
  }

  getCardExpiry(): string {
    const now = new Date();
    const expMonth = String(now.getMonth() + 1).padStart(2, '0');
    const expYear = String(now.getFullYear() + 3).slice(-2);
    return `${expMonth}/${expYear}`;
  }

  private animateBalance(target: number) {
    const duration = 1200;
    const startTime = performance.now();
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      this.displayBalance = target * eased;
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.displayBalance = target;
      }
    };
    requestAnimationFrame(animate);
  }
}
