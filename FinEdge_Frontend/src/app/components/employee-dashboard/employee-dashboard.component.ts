import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CustomerService } from '../../services/customer.service';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-container fade-in">
      <!-- Welcome Banner -->
      <div class="welcome-banner">
        <div class="welcome-content">
          <div class="welcome-text">
            <div class="welcome-greeting">Good {{getGreeting()}},</div>
            <h1 class="welcome-name">{{auth.getUser()?.name}}</h1>
            <p class="welcome-date">Employee Dashboard &mdash; {{today}}</p>
          </div>
          <div class="welcome-visual">
            <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="0.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="section-label">My Overview</div>
      <div class="stats-grid">
        <!-- Stat Card 1 -->
        <div class="stat-card" style="border-left-color:#10b981;position:relative;overflow:hidden">
          <div style="position:relative;z-index:2">
            <div class="stat-icon stat-icon-green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <div class="stat-value">{{myCustomersCount}}</div>
            <div class="stat-label">My Customers</div>
          </div>
          <!-- Sparkline SVG -->
          <svg class="sparkline" viewBox="0 0 100 30" preserveAspectRatio="none">
            <path [attr.d]="generateTrendArea(myCustomersTrend)" fill="rgba(16, 185, 129, 0.1)"></path>
            <path [attr.d]="generateTrendLine(myCustomersTrend)" fill="none" stroke="#10b981" stroke-width="2" vector-effect="non-scaling-stroke"></path>
          </svg>
        </div>
        
        <!-- Stat Card 2 -->
        <div class="stat-card" style="border-left-color:#3b82f6;position:relative;overflow:hidden">
          <div style="position:relative;z-index:2">
            <div class="stat-icon stat-icon-blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div class="stat-value">{{activeCustomersCount}}</div>
            <div class="stat-label">Active Accounts</div>
          </div>
          <!-- Sparkline SVG -->
          <svg class="sparkline" viewBox="0 0 100 30" preserveAspectRatio="none">
            <path [attr.d]="generateTrendArea(activeCustomersTrend)" fill="rgba(59, 130, 246, 0.1)"></path>
            <path [attr.d]="generateTrendLine(activeCustomersTrend)" fill="none" stroke="#3b82f6" stroke-width="2" vector-effect="non-scaling-stroke"></path>
          </svg>
        </div>
        
        <!-- Stat Card 3 (New Accounts) -->
        <div class="stat-card" style="border-left-color:#8b5cf6;position:relative;overflow:hidden">
          <div style="position:relative;z-index:2">
            <div class="stat-icon stat-icon-purple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 12h.01"/><path d="M17 12h.01"/><path d="M7 12h.01"/></svg>
            </div>
            <div class="stat-value" style="font-size: 20px;">{{newCustomersCount}}</div>
            <div class="stat-label">New Accounts (This Month)</div>
          </div>
          <svg class="sparkline" viewBox="0 0 100 30" preserveAspectRatio="none">
            <path [attr.d]="generateTrendArea(newCustomersTrend)" fill="rgba(139, 92, 246, 0.1)"></path>
            <path [attr.d]="generateTrendLine(newCustomersTrend)" fill="none" stroke="#8b5cf6" stroke-width="2" vector-effect="non-scaling-stroke"></path>
          </svg>
        </div>
      </div>

      <!-- Main Analytics Row (Elevated to Top) -->
      <div class="widgets-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 32px;">
        
        <!-- Monthly Goal Progress Ring (Main Graph) -->
        <div class="widget-card">
          <div class="widget-header">
            <h3><span style="display:inline-block;margin-right:8px;font-size:16px;">🎯</span> Monthly Target</h3>
          </div>
          <div class="widget-body" style="display:flex;align-items:center;justify-content:center;padding:32px 24px;">
            <div class="goal-widget">
              <svg viewBox="0 0 100 100" class="goal-ring">
                <defs>
                  <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#8b5cf6" />
                    <stop offset="100%" stop-color="#ec4899" />
                  </linearGradient>
                </defs>
                <circle class="ring-bg" cx="50" cy="50" r="40"></circle>
                <!-- Circumference of r=40 is 251.2 -->
                <circle class="ring-progress" cx="50" cy="50" r="40" 
                        [style.stroke-dashoffset]="251.2 - (251.2 * (Math.min(newCustomersCount, 10) / 10))">
                </circle>
              </svg>
              <div class="goal-text">
                <div class="goal-value">{{newCustomersCount}}/10</div>
                <div class="goal-label">Accounts</div>
              </div>
            </div>
            
            <div style="margin-left:24px;">
              <div style="font-size:14px;font-weight:600;color:var(--text-dark);margin-bottom:8px;">Great Progress!</div>
              <p style="font-size:13px;color:var(--text-muted);line-height:1.5;margin:0;">
                You are exactly <strong>{{Math.max(0, 10 - newCustomersCount)}}</strong> accounts away from hitting your target.
              </p>
            </div>
          </div>
        </div>

        <!-- Distribution Chart -->
        <div class="widget-card">
          <div class="widget-header">
            <h3><span style="display:inline-block;margin-right:8px;font-size:16px;">⏳</span> My Account Types</h3>
          </div>
          <div class="widget-body" style="padding: 24px;">
            <div *ngIf="savingsCount === 0 && currentCount === 0" class="empty-state">No accounts to display.</div>
            <div *ngIf="savingsCount > 0 || currentCount > 0" class="distribution-container" style="margin-top:20px;">
              <div class="chart-wrapper">
                <div class="chart-bar-bg"><div class="chart-bar-fill savings-fill" [style.width.%]="(savingsCount / (savingsCount + currentCount)) * 100"></div></div>
                <div class="chart-labels">
                  <div class="chart-label"><span class="dot savings-dot"></span>Savings ({{savingsCount}})</div>
                  <div class="chart-value">{{ (savingsCount / (savingsCount + currentCount) * 100).toFixed(1) }}%</div>
                </div>
              </div>
              <div class="chart-wrapper" style="margin-top:28px;">
                <div class="chart-bar-bg"><div class="chart-bar-fill current-fill" [style.width.%]="(currentCount / (savingsCount + currentCount)) * 100"></div></div>
                <div class="chart-labels">
                  <div class="chart-label"><span class="dot current-dot"></span>Current ({{currentCount}})</div>
                  <div class="chart-value">{{ (currentCount / (savingsCount + currentCount) * 100).toFixed(1) }}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Live Operations Row -->
      <div class="section-label" style="margin-top:32px;">Live Operations</div>
      <div class="widgets-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
        <!-- Real "Action Required" Widget -->
        <div class="widget-card">
          <div class="widget-header">
            <h3><span style="display:inline-block;margin-right:8px;font-size:16px;">⚠️</span> Action Required</h3>
            <span class="badge" [class.badge-danger]="actionRequired.length > 0" [class.badge-primary]="actionRequired.length === 0">{{actionRequired.length}}</span>
          </div>
          <div class="widget-body" style="padding: 20px;">
            <div *ngIf="actionRequired.length === 0" class="empty-state">No immediate actions required.</div>
            <div class="timeline-list" *ngIf="actionRequired.length > 0">
              <div class="timeline-item" *ngFor="let item of actionRequired.slice(0, 4)">
                <div class="timeline-icon" [ngClass]="item.typeClass"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle *ngIf="item.type==='SUSPENDED'" cx="12" cy="12" r="10"/><line *ngIf="item.type==='SUSPENDED'" x1="12" y1="8" x2="12" y2="12"/><line *ngIf="item.type==='SUSPENDED'" x1="12" y1="16" x2="12.01" y2="16"/><circle *ngIf="item.type==='DORMANT'" cx="12" cy="12" r="10"/><polyline *ngIf="item.type==='DORMANT'" points="12 6 12 12 16 14"/><circle *ngIf="item.type==='ZERO_BAL'" cx="12" cy="12" r="10"/><line *ngIf="item.type==='ZERO_BAL'" x1="8" y1="12" x2="16" y2="12"/></svg></div>
                <div class="timeline-content">
                  <div class="timeline-title">{{item.customerName}} <a class="btn-sm" routerLink="/employee/customers">Resolve</a></div>
                  <div class="timeline-desc">{{item.reason}}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Live Feed - Recent Customer Logins -->
        <div class="widget-card">
          <div class="widget-header">
            <h3><span style="display:inline-block;margin-right:8px;font-size:16px;">⏱️</span> Recent Logins</h3>
          </div>
          <div class="widget-body" style="padding: 20px;">
            <div *ngIf="recentLogins.length === 0" class="empty-state">No recent activity.</div>
            <div class="timeline-list" *ngIf="recentLogins.length > 0">
              <div class="timeline-item" *ngFor="let c of recentLogins">
                <div class="timeline-avatar">{{c.customerName.charAt(0).toUpperCase()}}</div>
                <div class="timeline-content">
                  <div class="timeline-title">{{c.customerName}} <span class="timeline-time">{{timeAgo(c.lastLogin)}}</span></div>
                  <div class="timeline-desc">Logged into mobile banking • CIF: {{c.cifNumber}}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Quick Actions (Moved to bottom) -->
      <div class="section-label" style="margin-top:32px;">Quick Actions</div>
      <div class="dashboard-grid">
        <a class="action-card" routerLink="/employee/customers">
          <div class="card-icon card-icon-blue"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
          <h3>Manage Customers</h3><p>View, search, update and manage customer accounts</p>
          <span class="action-arrow">→</span>
        </a>
        <a class="action-card" routerLink="/employee/customers/add">
          <div class="card-icon card-icon-green"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg></div>
          <h3>Open New Account</h3><p>Open a new bank account for a customer</p>
          <span class="action-arrow">→</span>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .welcome-banner {
      background: linear-gradient(135deg, #064e3b 0%, #065f46 40%, #059669 100%);
      border-radius: 20px;
      padding: 36px 40px;
      margin-bottom: 32px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(6, 78, 59, 0.3);
    }
    .welcome-banner::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -10%;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(52, 211, 153, 0.2) 0%, transparent 60%);
    }
    .welcome-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      z-index: 1;
    }
    .welcome-greeting {
      font-size: 14px;
      color: rgba(255,255,255,0.6);
      font-weight: 400;
      letter-spacing: 0.04em;
    }
    .welcome-name {
      font-size: 32px;
      font-weight: 800;
      color: #fff;
      margin: 4px 0 8px;
      letter-spacing: -0.03em;
    }
    .welcome-date {
      font-size: 13px;
      color: rgba(255,255,255,0.5);
      font-weight: 400;
    }
    .welcome-visual { opacity: 0.6; }
    .stat-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
    }
    .stat-icon-blue { background: linear-gradient(135deg, #eff6ff, #dbeafe); color: #3b82f6; }
    .stat-icon-green { background: linear-gradient(135deg, #ecfdf5, #d1fae5); color: #10b981; }
    .stat-icon-purple { background: linear-gradient(135deg, #f5f3ff, #ede9fe); color: #8b5cf6; }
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
    
    /* Sparklines */
    .sparkline {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 40%;
      z-index: 1;
      opacity: 0.6;
      transition: opacity 0.3s;
    }
    .stat-card:hover .sparkline { opacity: 1; }
    
    /* Live Widgets */
    @media (max-width: 768px) { .widgets-grid { grid-template-columns: 1fr !important; } }
    .widget-card { background: var(--surface); border-radius: 12px; border: 1px solid var(--border); overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
    .widget-header { padding: 16px 20px; border-bottom: 1px solid var(--border-light); display: flex; justify-content: space-between; align-items: center; background: var(--bg-light); }
    .widget-header h3 { font-size: 14px; font-weight: 700; color: var(--text-dark); margin: 0; display: flex; align-items: center; }
    .widget-body { padding: 0; flex: 1; }
    .empty-state { padding: 32px; text-align: center; color: var(--text-muted); font-size: 13px; }
    
    /* Timeline Live Operations Styling */
    .timeline-list { margin: 10px 0 20px 32px; border-left: 2px solid var(--border-light); padding-left: 20px; display: flex; flex-direction: column; gap: 20px; }
    .timeline-item { position: relative; padding: 0; display: flex; align-items: flex-start; gap: 14px; }
    .timeline-icon { position: absolute; left: -37px; top: 0px; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--surface); border: 4px solid var(--surface); z-index: 2; flex-shrink: 0; }
    .timeline-icon.suspended { background: var(--danger-bg); color: var(--danger); outline: 2px solid var(--surface); }
    .timeline-icon.dormant { background: var(--warning-bg); color: var(--warning); outline: 2px solid var(--surface); }
    .timeline-icon.zerobal { background: #f3f4f6; color: #6b7280; outline: 2px solid var(--surface); }
    .timeline-avatar { position: absolute; left: -37px; top: 0px; width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-vivid), #8b5cf6); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; border: 4px solid var(--surface); z-index: 2; flex-shrink: 0; }
    
    .timeline-content { flex: 1; min-width: 0; background: var(--bg-light); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--border-light); position: relative; box-shadow: 0 2px 4px rgba(0,0,0,0.01); transition: transform 0.2s, box-shadow 0.2s; }
    .timeline-content:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .timeline-content::before { content: ''; position: absolute; left: -6px; top: 10px; width: 10px; height: 10px; background: var(--bg-light); border-left: 1px solid var(--border-light); border-bottom: 1px solid var(--border-light); transform: rotate(45deg); }
    
    .timeline-title { font-size: 13px; font-weight: 600; color: var(--text-dark); margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between; }
    .timeline-time { font-size: 11px; font-weight: 500; color: var(--text-muted); opacity: 0.8; }
    .timeline-desc { font-size: 12px; color: var(--text-muted); line-height: 1.4; }
    
    .btn-sm { padding: 4px 10px; font-size: 11px; font-weight: 600; color: var(--primary-vivid); background: #eff6ff; border-radius: 6px; text-decoration: none; transition: 0.2s; }
    .btn-sm:hover { background: #dbeafe; }
    .badge-danger { background: var(--danger); color: #fff; }
    .badge-primary { background: var(--primary-50); color: var(--primary-vivid); }
    
    /* Goal Ring Widget */
    .goal-widget { position: relative; width: 120px; height: 120px; flex-shrink: 0; }
    .goal-ring { width: 100%; height: 100%; transform: rotate(-90deg); filter: drop-shadow(0 4px 8px rgba(139,92,246,0.3)); }
    .ring-bg { fill: none; stroke: var(--bg-body); stroke-width: 8; }
    .ring-progress { fill: none; stroke: url(#ring-gradient); stroke-width: 8; stroke-linecap: round; stroke-dasharray: 251.2; transition: stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1); }
    .goal-text { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .goal-value { font-size: 22px; font-weight: 800; color: var(--text-dark); line-height: 1; margin-bottom: 2px; }
    .goal-label { font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
    
    /* Distribution Chart */
    .distribution-container { padding: 4px; }
    .chart-wrapper { width: 100%; }
    .chart-bar-bg { width: 100%; height: 16px; background: var(--border-light); border-radius: 8px; overflow: hidden; margin-bottom: 8px; }
    .chart-bar-fill { height: 100%; border-radius: 8px; transition: width 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .savings-fill { background: linear-gradient(90deg, #10b981, #34d399); }
    .current-fill { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
    .chart-labels { display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
    .chart-label { display: flex; align-items: center; gap: 6px; color: var(--text-body); font-weight: 500; }
    .dot { width: 8px; height: 8px; border-radius: 50%; }
    .savings-dot { background: #10b981; }
    .current-dot { background: #f59e0b; }
    .chart-value { font-weight: 700; color: var(--text-dark); }
  `]
})
export class EmployeeDashboardComponent implements OnInit {
  Math = Math;
  stats: any;
  today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  // New Live Data Widgets
  myCustomersCount: number = 0;
  activeCustomersCount: number = 0;
  newCustomersCount: number = 0;

  myCustomersTrend: number[] = [0,0,0,0,0,0];
  activeCustomersTrend: number[] = [0,0,0,0,0,0];
  newCustomersTrend: number[] = [0,0,0,0,0,0];

  recentLogins: any[] = [];
  actionRequired: any[] = [];
  savingsCount: number = 0;
  currentCount: number = 0;
  recentClosures: any[] = [];

  constructor(public auth: AuthService, private custService: CustomerService) { }
  ngOnInit() {
    const empId = this.auth.getUser()?.id;
    if (empId) {
      this.custService.getStatsByEmployee(empId).subscribe(s => this.stats = s);
    }
    // Fetch ONLY the employee's assigned customers for safe, scoped live feed analysis
    this.custService.getByEmployee(empId).subscribe((customers: any[]) => {
      // Dynamic Data assignments
      this.myCustomersCount = customers.length;
      this.activeCustomersCount = customers.filter(c => c.status === 'ACTIVE').length;
      
      this.myCustomersTrend = this.getCumulativeTrend(customers);
      this.activeCustomersTrend = this.getCumulativeTrend(customers, c => c.status === 'ACTIVE');
      this.newCustomersTrend = this.getMonthTrend(customers);
      this.newCustomersCount = this.newCustomersTrend[5] || 0;

      this.savingsCount = customers.filter(c => c.accountType === 'Savings' && c.status !== 'CLOSED').length;
      this.currentCount = customers.filter(c => c.accountType === 'Current' && c.status !== 'CLOSED').length;
      this.recentClosures = customers.filter(c => c.status === 'CLOSED').slice(0, 5);
      
      // Calculate Recent Logins
      this.recentLogins = customers
        .filter(c => c.lastLogin)
        .sort((a, b) => new Date(b.lastLogin).getTime() - new Date(a.lastLogin).getTime())
        .slice(0, 5);
        
      // Calculate Action Required
      const actions = [];
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      
      for (const c of customers) {
        if (c.status === 'SUSPENDED') {
          actions.push({ customerName: c.customerName, type: 'SUSPENDED', reason: 'Account is suspended', typeClass: 'suspended' });
        } else if (c.balance === 0 && c.status === 'ACTIVE') {
          actions.push({ customerName: c.customerName, type: 'ZERO_BAL', reason: 'Action required: Zero Balance', typeClass: 'zerobal' });
        } else if (c.lastLogin && new Date(c.lastLogin) < sixMonthsAgo) {
          actions.push({ customerName: c.customerName, type: 'DORMANT', reason: 'Dormant: No login in 6 months', typeClass: 'dormant' });
        }
      }
      this.actionRequired = actions;
    });
  }

  // Generate an SVG path for the sparkline trend
  generateTrendLine(data: number[]): string {
    if (!data || data.length === 0) return 'M0,28 L100,28';
    const max = Math.max(...data) || 1;
    const step = 100 / Math.max((data.length - 1), 1);
    
    let path = `M0,${30 - ((data[0] || 0) / max * 25)}`;
    for (let i = 1; i < data.length; i++) {
        const x = i * step;
        const y = 30 - ((data[i] || 0) / max * 25);
        const prevX = (i - 1) * step;
        const prevY = 30 - ((data[i-1] || 0) / max * 25);
        // smooth bezier curve to the next point
        path += ` C${prevX + step/2},${prevY} ${x - step/2},${y} ${x},${y}`;
    }
    return path;
  }
  
  generateTrendArea(data: number[]): string {
    if (!data || data.length === 0) return 'M0,30 L100,30 Z';
    const linePath = this.generateTrendLine(data);
    return `${linePath} L100,30 L0,30 Z`;
  }

  getMonthTrend(customers: any[], filterFn?: (c:any) => boolean): number[] {
    const trend = [0, 0, 0, 0, 0, 0];
    const now = new Date();
    customers.forEach(c => {
       if(filterFn && !filterFn(c)) return;
       const d = new Date(c.createdAt || Date.now());
       const monthDiff = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
       if (monthDiff >= 0 && monthDiff < 6) {
           trend[5 - monthDiff]++;
       }
    });
    return trend;
  }

  getCumulativeTrend(customers: any[], filterFn?: (c:any) => boolean): number[] {
    const trend = [0, 0, 0, 0, 0, 0];
    const now = new Date();
    customers.forEach(c => {
       if(filterFn && !filterFn(c)) return;
       const d = new Date(c.createdAt || Date.now());
       const monthDiff = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
       for (let i = 0; i < 6; i++) {
           const bucketMonthDiff = 5 - i;
           if (monthDiff >= bucketMonthDiff) {
               trend[i]++;
           }
       }
    });
    return trend;
  }
  
  timeAgo(dateStr: string): string {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return mins + 'm ago';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + 'h ago';
    const days = Math.floor(hours / 24);
    if (days < 7) return days + 'd ago';
    return Math.floor(days / 7) + 'w ago';
  }
  getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Morning';
    if (h < 17) return 'Afternoon';
    return 'Evening';
  }
}
