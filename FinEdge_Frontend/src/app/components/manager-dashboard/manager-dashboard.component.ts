import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { EmployeeService } from '../../services/employee.service';
import { CustomerService } from '../../services/customer.service';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page-container fade-in">
      <!-- Omni-Search -->
      <div class="omni-search-container">
        <div class="search-input-wrap">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Omni-Search: Find customers by name, account, phone or employees by ID..." 
                 [(ngModel)]="searchQuery" (input)="onSearch()" (focus)="searchFocused = true" (click)="$event.stopPropagation()">
          <button class="clear-search" *ngIf="searchQuery" (click)="clearSearch()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="search-dropdown" *ngIf="searchFocused && searchQuery && (searchResults.customers.length > 0 || searchResults.employees.length > 0)" (click)="$event.stopPropagation()">
          <div class="search-section" *ngIf="searchResults.customers.length > 0">
            <div class="section-title">Customers</div>
            <a class="search-item" *ngFor="let c of searchResults.customers | slice:0:5" (click)="goToCustomer(c)">
              <div class="search-item-icon card-icon-purple"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
              <div class="search-item-info">
                <div class="search-item-name">{{c.customerName}}</div>
                <div class="search-item-sub">{{c.accountNumber}} • {{c.phone}}</div>
              </div>
            </a>
          </div>
          <div class="search-section" *ngIf="searchResults.employees.length > 0">
            <div class="section-title">Employees</div>
            <a class="search-item" *ngFor="let e of searchResults.employees | slice:0:5" (click)="goToEmployee(e)">
              <div class="search-item-icon card-icon-blue"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
              <div class="search-item-info">
                <div class="search-item-name">{{e.name}}</div>
                <div class="search-item-sub">{{e.employeeId}} • {{e.designation}}</div>
              </div>
            </a>
          </div>
        </div>
        <div class="search-dropdown empty-state" *ngIf="searchFocused && searchQuery && searchResults.customers.length === 0 && searchResults.employees.length === 0">
          No matches found for "{{searchQuery}}"
        </div>
      </div>

      <!-- Welcome Banner & AUM -->
      <div class="welcome-banner">
        <div class="welcome-content">
          <div class="welcome-text">
            <div class="welcome-greeting">Good {{getGreeting()}},</div>
            <h1 class="welcome-name">Branch Manager</h1>
            <p class="welcome-date">{{today}}</p>
          </div>
          <div class="aum-widget">
            <div class="aum-label">Total Assets Under Management</div>
            <div class="aum-value">{{totalAum | currency:'INR':'symbol':'1.0-0'}}</div>
            <div class="aum-trend">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
              Across {{healthData.total}} Active Accounts
            </div>
          </div>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="section-label">Overview</div>
      <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr); gap: 14px">
        <div class="stat-card" style="border-left-color:#3b82f6">
          <div class="stat-icon stat-icon-blue">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div class="stat-value">{{empStats?.totalEmployees || 0}}</div>
          <div class="stat-label">Total Employees</div>
        </div>
        <div class="stat-card" style="border-left-color:#10b981">
          <div class="stat-icon stat-icon-green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div class="stat-value">{{empStats?.activeEmployees || 0}}</div>
          <div class="stat-label">Active Employees</div>
        </div>
        <div class="stat-card" style="border-left-color:#f59e0b">
          <div class="stat-icon stat-icon-orange">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
          </div>
          <div class="stat-value">{{custStats?.totalCustomers || 0}}</div>
          <div class="stat-label">Total Customers</div>
        </div>
        <div class="stat-card" style="border-left-color:#8b5cf6">
          <div class="stat-icon stat-icon-purple">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>
          </div>
          <div class="stat-value">{{custStats?.activeCustomers || 0}}</div>
          <div class="stat-label">Active Customers</div>
        </div>
      </div>

      <!-- God View Analytics -->
      <div class="dashboard-two-col">
        <!-- System Health Donut -->
        <div class="chart-card">
          <div class="section-label" style="margin-bottom:20px">System Health Map</div>
          <div class="chart-container" *ngIf="healthData.total > 0">
            <div class="health-donut" [style.background]="getHealthDonutGradient()">
              <div class="donut-center">
                <div class="donut-total-label">Subscribers</div>
                <div class="donut-total-value">{{healthData.total}}</div>
              </div>
            </div>
            <div class="chart-legend">
              <div class="legend-item">
                <span class="legend-dot" style="background:#10b981"></span>
                <div class="legend-info">
                  <span class="legend-label">Active Users</span>
                  <span class="legend-value">{{healthData.active}}</span>
                </div>
              </div>
              <div class="legend-item" style="margin-top:8px">
                <span class="legend-dot" style="background:#f59e0b"></span>
                <div class="legend-info">
                  <span class="legend-label">Suspended</span>
                  <span class="legend-value">{{healthData.suspended}}</span>
                </div>
              </div>
              <div class="legend-item" style="margin-top:8px">
                <span class="legend-dot" style="background:#ef4444"></span>
                <div class="legend-info">
                  <span class="legend-label">Closed Auth</span>
                  <span class="legend-value">{{healthData.closed}}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Employee Engagement & Alerts -->
        <div>
          <!-- Engagement Metric -->
          <div class="chart-card" style="margin-bottom:20px">
            <div class="section-label" style="margin-bottom:12px">Staff Engagement (24h)</div>
            <div class="engagement-bar-wrap">
              <div class="engagement-bar">
                <div class="engagement-fill" [style.width.%]="engagementData.percent"></div>
              </div>
              <div class="engagement-stats">
                <span>{{engagementData.activeToday}} Active Today</span>
                <span>{{engagementData.percent}}%</span>
              </div>
            </div>
          </div>

          <!-- Dormant Staff Alert Widget -->
          <div class="chart-card alert-card" *ngIf="dormantStaff.length > 0">
            <div class="alert-header">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <span>Dormant Staff Alerts ({{dormantStaff.length}})</span>
            </div>
            <div class="dormant-list">
              <div class="dormant-item" *ngFor="let staff of dormantStaff | slice:0:3">
                <div class="dormant-avatar">{{staff.name.charAt(0)}}</div>
                <div class="dormant-info">
                  <div class="dormant-name">{{staff.name}}</div>
                  <div class="dormant-time">{{staff.lastLogin ? (staff.lastLogin | date:'MMM dd, yyyy') : 'Never Logged In'}}</div>
                </div>
                <a class="dormant-action" [routerLink]="'/manager/employees'">View</a>
              </div>
              <div *ngIf="dormantStaff.length > 3" class="dormant-more">
                +{{dormantStaff.length - 3}} more staff require attention
              </div>
            </div>
          </div>
          <div class="chart-card success-card" *ngIf="dormantStaff.length === 0 && !loadingData">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <div class="success-text">All staff are actively engaged!</div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="section-label">Quick Actions</div>
      <div class="dashboard-grid">
        <a class="action-card" routerLink="/manager/employees">
          <div class="card-icon card-icon-blue"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
          <h3>Manage Employees</h3><p>Add, edit, view, and manage bank employees</p>
          <span class="action-arrow">→</span>
        </a>
        <a class="action-card" routerLink="/manager/customers">
          <div class="card-icon card-icon-orange"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></div>
          <h3>Manage Customers</h3><p>Search, update, and manage customer accounts</p>
          <span class="action-arrow">→</span>
        </a>
        <a class="action-card" routerLink="/manager/customers/add">
          <div class="card-icon card-icon-green"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg></div>
          <h3>Open New Account</h3><p>Open a new bank account for a customer</p>
          <span class="action-arrow">→</span>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .omni-search-container { position: relative; margin-bottom: 24px; z-index: 50; }
    .search-input-wrap { display: flex; align-items: center; background: var(--bg-white); border: 2px solid var(--border); border-radius: 12px; padding: 0 16px; height: 52px; transition: all 0.2s; box-shadow: var(--shadow-sm); }
    .search-input-wrap:focus-within { border-color: var(--primary); box-shadow: 0 0 0 4px rgba(59,130,246,0.1); }
    .search-input-wrap svg { color: var(--text-light); }
    .search-input-wrap input { flex: 1; border: none; background: transparent; padding: 0 12px; font-size: 15px; color: var(--text-dark); outline: none; }
    .search-input-wrap input::placeholder { color: var(--text-light); }
    .clear-search { background: none; border: none; color: var(--text-light); cursor: pointer; padding: 4px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .clear-search:hover { background: var(--bg-light); color: var(--text-dark); }
    
    .search-dropdown { position: absolute; top: calc(100% + 8px); left: 0; right: 0; background: var(--bg-white); border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.1); border: 1px solid var(--border); overflow: hidden; max-height: 400px; overflow-y: auto; }
    .search-dropdown.empty-state { padding: 24px; text-align: center; color: var(--text-muted); font-size: 14px; }
    .search-section { padding: 12px 0 0; }
    .search-section:last-child { padding-bottom: 12px; }
    .section-title { padding: 0 16px 8px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); }
    .search-item { display: flex; align-items: center; padding: 12px 16px; gap: 12px; cursor: pointer; text-decoration: none; transition: background 0.2s; }
    .search-item:hover { background: var(--bg-light); }
    .search-item-icon { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .search-item-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .search-item-name { font-size: 14px; font-weight: 600; color: var(--text-dark); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .search-item-sub { font-size: 12px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: 'Inter', monospace; }

    .welcome-banner {
      background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #1e40af 100%);
      border-radius: 20px;
      padding: 36px 40px;
      margin-bottom: 32px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(15, 23, 42, 0.3);
    }
    .welcome-banner::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -10%;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(59, 130, 246, 0.2) 0%, transparent 60%);
    }
    .welcome-banner::after {
      content: '';
      position: absolute;
      bottom: -40%;
      left: -5%;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 60%);
    }
    .welcome-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      z-index: 1;
    }
    .aum-widget {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      padding: 20px 24px;
      text-align: right;
    }
    .aum-label { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
    .aum-value { font-size: 36px; font-weight: 800; color: #fff; letter-spacing: -0.02em; text-shadow: 0 2px 10px rgba(0,0,0,0.2); }
    .aum-trend { display: flex; align-items: center; justify-content: flex-end; gap: 6px; font-size: 12px; color: #34d399; margin-top: 6px; font-weight: 500; }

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
    .welcome-visual {
      opacity: 0.6;
    }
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
    .stat-icon-orange { background: linear-gradient(135deg, #fffbeb, #fef3c7); color: #f59e0b; }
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
    /* God View Analytics CSS */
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
    .chart-card {
      background: var(--bg-white);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px;
      box-shadow: var(--shadow-sm);
    }
    .chart-container {
      display: flex;
      align-items: center;
      gap: 32px;
    }
    .health-donut {
      width: 130px;
      height: 130px;
      border-radius: 50%;
      position: relative;
      flex-shrink: 0;
    }
    .donut-center {
      position: absolute;
      inset: 22px;
      background: var(--bg-white);
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .donut-total-label { font-size: 10px; font-weight: 600; text-transform: uppercase; color: var(--text-muted); }
    .donut-total-value { font-size: 16px; font-weight: 800; color: var(--text-dark); margin-top: 2px; }
    .chart-legend { flex: 1; display: flex; flex-direction: column; }
    .legend-item { display: flex; align-items: center; gap: 12px; }
    .legend-dot { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
    .legend-info { display: flex; justify-content: space-between; flex: 1; }
    .legend-label { font-size: 13px; color: var(--text-muted); font-weight: 500; }
    .legend-value { font-size: 14px; font-weight: 700; color: var(--text-dark); }
    
    .engagement-bar-wrap { margin-top: 16px; }
    .engagement-bar { height: 12px; background: var(--bg-light); border-radius: 6px; overflow: hidden; margin-bottom: 8px; }
    .engagement-fill { height: 100%; background: linear-gradient(90deg, #3b82f6, #60a5fa); border-radius: 6px; transition: width 1s ease-out; }
    .engagement-stats { display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: var(--text-muted); }
    
    .alert-card { border-color: rgba(239, 68, 68, 0.3); background: rgba(239, 68, 68, 0.02); }
    .alert-header { display: flex; align-items: center; gap: 8px; font-weight: 700; color: #ef4444; margin-bottom: 16px; }
    .dormant-list { display: flex; flex-direction: column; gap: 12px; }
    .dormant-item { display: flex; align-items: center; gap: 12px; padding: 8px; background: #fff; border-radius: 8px; border: 1px solid rgba(239, 68, 68, 0.1); }
    .dormant-avatar { width: 32px; height: 32px; background: #fee2e2; color: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; }
    .dormant-info { flex: 1; min-width: 0; }
    .dormant-name { font-size: 13px; font-weight: 600; color: var(--text-dark); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .dormant-time { font-size: 11px; color: var(--text-muted); }
    .dormant-action { font-size: 12px; font-weight: 600; color: #ef4444; text-decoration: none; padding: 4px 8px; border-radius: 4px; background: #fee2e2; transition: background 0.2s; }
    .dormant-action:hover { background: #fecaca; }
    .dormant-more { font-size: 11px; text-align: center; color: var(--text-muted); padding-top: 4px; }
    
    .success-card { display: flex; align-items: center; gap: 12px; background: rgba(16, 185, 129, 0.05); border-color: rgba(16, 185, 129, 0.2); }
    .success-text { font-size: 14px; font-weight: 600; color: #059669; }
  `]
})
export class ManagerDashboardComponent implements OnInit {
  empStats: any; custStats: any;
  today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  loadingData = true;

  healthData = { active: 0, suspended: 0, closed: 0, total: 0 };
  engagementData = { activeToday: 0, total: 0, percent: 0 };
  dormantStaff: any[] = [];
  totalAum: number = 0;

  // Omni Search state
  searchQuery = '';
  searchFocused = false;
  allCustomers: any[] = [];
  allEmployees: any[] = [];
  searchResults = { customers: [] as any[], employees: [] as any[] };

  @HostListener('document:click')
  clickout() {
    this.searchFocused = false;
  }

  constructor(private empService: EmployeeService, private custService: CustomerService, private router: Router) { }
  ngOnInit() {
    this.empService.getStats().subscribe(s => this.empStats = s);
    this.custService.getStats().subscribe(s => this.custStats = s);
    
    // Fetch deep analytics
    this.custService.getAll().subscribe((customers: any[]) => {
      this.allCustomers = customers;
      this.healthData.total = customers.length;
      this.healthData.active = customers.filter(c => c.status === 'ACTIVE').length;
      this.healthData.suspended = customers.filter(c => c.status === 'SUSPENDED').length;
      this.healthData.closed = customers.filter(c => c.status === 'CLOSED').length;
      
      this.totalAum = customers.reduce((sum, c) => sum + (Number(c.balance) || 0), 0);
    });

    this.empService.getAll().subscribe((employees: any[]) => {
      this.allEmployees = employees;
      this.engagementData.total = employees.length;
      const now = new Date();
      const yesterday = new Date(now.getTime() - (24 * 60 * 60 * 1000));
      const fortyEightHrsAgo = new Date(now.getTime() - (48 * 60 * 60 * 1000));

      let activeCount = 0;
      this.dormantStaff = [];

      employees.forEach(e => {
        if (!e.lastLogin) {
          this.dormantStaff.push(e);
          return;
        }
        const lastLoginDate = new Date(e.lastLogin);
        if (lastLoginDate >= yesterday) {
          activeCount++;
        }
        if (lastLoginDate < fortyEightHrsAgo) {
          this.dormantStaff.push(e);
        }
      });

      this.engagementData.activeToday = activeCount;
      this.engagementData.percent = employees.length > 0 ? Math.round((activeCount / employees.length) * 100) : 0;
      this.loadingData = false;
    });
  }

  getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Morning';
    if (h < 17) return 'Afternoon';
    return 'Evening';
  }

  getHealthDonutGradient(): string {
    const t = this.healthData.total;
    if (t === 0) return '#e2e8f0';
    const a = (this.healthData.active / t) * 100;
    const s = (this.healthData.suspended / t) * 100;
    // Active=green, Suspended=amber, Closed=red
    return `conic-gradient(#10b981 0% ${a}%, #f59e0b ${a}% ${a + s}%, #ef4444 ${a + s}% 100%)`;
  }

  onSearch() {
    if (!this.searchQuery.trim()) {
      this.searchResults = { customers: [], employees: [] };
      return;
    }
    const q = this.searchQuery.toLowerCase().trim();
    
    this.searchResults.customers = this.allCustomers.filter(c => 
      (c.customerName && c.customerName.toLowerCase().includes(q)) ||
      (c.cifNumber && c.cifNumber.toLowerCase().includes(q)) ||
      (c.accountNumber && c.accountNumber.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q))
    );
    
    this.searchResults.employees = this.allEmployees.filter(e => 
      (e.name && e.name.toLowerCase().includes(q)) ||
      (e.employeeId && e.employeeId.toLowerCase().includes(q)) ||
      (e.designation && e.designation.toLowerCase().includes(q)) ||
      (e.phone && e.phone.includes(q)) ||
      (e.email && e.email.toLowerCase().includes(q))
    );
  }

  clearSearch() {
    this.searchQuery = '';
    this.searchResults = { customers: [], employees: [] };
    this.searchFocused = false;
  }

  goToCustomer(c: any) {
    this.clearSearch();
    this.router.navigate(['/manager/customers']);
    // In a real app we might pass state or params to auto-open their profile
  }

  goToEmployee(e: any) {
    this.clearSearch();
    this.router.navigate(['/manager/employees']);
  }
}
