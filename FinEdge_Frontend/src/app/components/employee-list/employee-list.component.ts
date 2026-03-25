import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styles: [`
    .table-wrapper table { width: 100%; border-collapse: collapse; }
    .table-wrapper th, .table-wrapper td { vertical-align: middle; padding: 13px 12px; text-overflow: ellipsis; }
    .table-wrapper th { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; }
    .col-id { min-width: 110px; }
    .col-name { min-width: 120px; }
    .col-email { min-width: 160px; }
    .col-phone { min-width: 110px; }
    .col-designation { min-width: 90px; }
    .col-status { min-width: 80px; }
    .col-active { min-width: 90px; }
    .col-actions { min-width: 240px; }
    .actions-cell { white-space: normal; }
    .actions-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .actions-grid .btn-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 6px 11px;
      font-size: 11.5px;
      font-weight: 600;
      border-radius: 7px;
      border: 1px solid;
      cursor: pointer;
      transition: all 0.2s ease;
      white-space: nowrap;
    }
    .btn-action.edit {
      background: #eff6ff;
      color: #3b82f6;
      border-color: #bfdbfe;
    }
    .btn-action.edit:hover { background: #dbeafe; transform: translateY(-1px); box-shadow: 0 2px 6px rgba(59,130,246,0.15); }
    .btn-action.toggle {
      background: #fef3c7;
      color: #d97706;
      border-color: #fcd34d;
    }
    .btn-action.toggle:hover { background: #fde68a; transform: translateY(-1px); }
    .btn-action.toggle.activate {
      background: #d1fae5;
      color: #059669;
      border-color: #6ee7b7;
    }
    .btn-action.toggle.activate:hover { background: #a7f3d0; transform: translateY(-1px); }
    .btn-action.reset {
      background: #f3e8ff;
      color: #7c3aed;
      border-color: #c4b5fd;
    }
    .btn-action.reset:hover { background: #e9d5ff; transform: translateY(-1px); }
    .btn-action.delete {
      background: #fee2e2;
      color: #dc2626;
      border-color: #fca5a5;
    }
    .btn-action.delete:hover { background: #fecaca; transform: translateY(-1px); }
    .btn-action svg { flex-shrink: 0; }
    .text-mono { font-family: 'Courier New', monospace; font-size: 11px; letter-spacing: 0.02em; }
    .text-truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .text-ago { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
    .text-ago.recent { color: var(--success); }
    .text-ago.old { color: var(--warning); }
    .text-ago.never { color: var(--text-light); font-style: italic; }
    
    /* Employee Drawer CSS */
    .employee-drawer-overlay {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px);
      z-index: 1000; opacity: 0; pointer-events: none; transition: opacity 0.3s ease;
    }
    .employee-drawer-overlay.open { opacity: 1; pointer-events: all; }
    .employee-drawer {
      position: fixed; top: 0; right: -420px; width: 420px; max-width: 100vw; height: 100vh;
      background: var(--bg-white); box-shadow: -8px 0 32px rgba(15, 23, 42, 0.15);
      z-index: 1001; transition: right 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex; flex-direction: column;
    }
    .employee-drawer.open { right: 0; }
    .drawer-header {
      padding: 24px; border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center;
    }
    .drawer-header h2 { font-size: 18px; font-weight: 700; color: var(--text-dark); margin: 0; }
    .close-btn { background: none; border: none; cursor: pointer; color: var(--text-muted); padding: 4px; }
    .close-btn:hover { color: var(--danger); }
    .drawer-body { padding: 24px; overflow-y: auto; flex: 1; }
    .drawer-profile { text-align: center; margin-bottom: 32px; }
    .drawer-avatar {
      width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-vivid), #8b5cf6);
      color: #fff; font-size: 28px; font-weight: 700; display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px; box-shadow: 0 8px 16px rgba(59, 130, 246, 0.25);
    }
    .drawer-profile h3 { font-size: 18px; font-weight: 700; color: var(--text-dark); margin-bottom: 4px; }
    .drawer-emp-id { font-size: 13px; color: var(--text-muted); font-family: monospace; }
    .text-success { color: var(--success); font-weight: 600; font-family: 'Inter', sans-serif; }
    .text-danger { color: var(--danger); font-weight: 600; font-family: 'Inter', sans-serif; }
    .drawer-section { margin-bottom: 24px; }
    .drawer-section h4 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid var(--border-light); }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .info-item { display: flex; flex-direction: column; gap: 4px; }
    .info-item label { font-size: 11px; color: var(--text-light); }
    .info-item span { font-size: 13px; font-weight: 500; color: var(--text-body); }
    .drawer-footer { padding: 24px; border-top: 1px solid var(--border); background: var(--bg-light); display: flex; gap: 12px; flex-direction: column; }
    
    .btn-action.view { background: #f3f4f6; color: #4b5563; border-color: #e5e7eb; }
    .btn-action.view:hover { background: #e5e7eb; transform: translateY(-1px); }
  `],
  template: `
    <div class="page-container fade-in">
      <div class="page-header">
        <div>
          <h1>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--primary)"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Employee Management
          </h1>
          <div class="page-subtitle">{{employees.length}} employee{{employees.length !== 1 ? 's' : ''}} total</div>
        </div>
        <div style="display:flex;gap:12px;align-items:center">
          <button class="btn btn-outline" (click)="exportCSV()" title="Export Master Report to CSV">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export Report
          </button>
          <button class="btn btn-primary" (click)="showForm=true;resetForm()">+ Add Employee</button>
        </div>
      </div>

      <div *ngIf="message" class="alert alert-success">{{message}}</div>
      <div *ngIf="error" class="alert alert-error">{{error}}</div>

      <!-- Receipt Modal -->
      <div *ngIf="receipt" class="modal-overlay" (click)="receipt=null">
        <div class="receipt-card" (click)="$event.stopPropagation()">
          <div style="width:48px;height:48px;border-radius:50%;background:var(--success);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2>Employee Created Successfully</h2>
          <div class="receipt-field"><span class="label">Employee ID</span><span class="value">{{receipt.employeeId}}</span></div>
          <div class="receipt-field"><span class="label">Name</span><span class="value">{{receipt.name}}</span></div>
          <div class="receipt-field"><span class="label">Designation</span><span class="value">{{receipt.designation}}</span></div>
          <div class="receipt-field"><span class="label">Temporary Password</span><span class="value" style="color:var(--danger);letter-spacing:0.5px">{{receipt.tempPassword}}</span></div>
          <div style="margin-top:12px;padding:8px 12px;background:var(--warning-bg);border-radius:6px;font-size:12px;color:var(--warning)">
            Share these credentials securely with the employee. They must change the password on first login.
          </div>
          <br><button class="btn btn-primary" (click)="receipt=null">Done</button>
        </div>
      </div>

      <!-- Reset Password Modal -->
      <div *ngIf="resetReceipt" class="modal-overlay" (click)="resetReceipt=null">
        <div class="receipt-card" (click)="$event.stopPropagation()">
          <div style="width:48px;height:48px;border-radius:50%;background:var(--success);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2>Password Reset Successful</h2>
          <div class="receipt-field"><span class="label">Employee ID</span><span class="value">{{resetReceipt.employeeId}}</span></div>
          <div class="receipt-field"><span class="label">New Temporary Password</span><span class="value" style="color:var(--danger);letter-spacing:0.5px">{{resetReceipt.tempPassword}}</span></div>
          <br><button class="btn btn-primary" (click)="resetReceipt=null">Done</button>
        </div>
      </div>

      <!-- Confirm Modal -->
      <div *ngIf="confirmAction" class="modal-overlay">
        <div class="modal-content">
          <h2>Confirm Action</h2>
          <p>{{confirmMessage}}</p>
          <div class="modal-actions">
            <button class="btn btn-outline" (click)="confirmAction=null">Cancel</button>
            <button class="btn btn-danger" (click)="executeConfirm()">Confirm</button>
          </div>
        </div>
      </div>

      <!-- Update Success Modal -->
      <div *ngIf="showUpdateSuccess" class="modal-overlay" (click)="showUpdateSuccess=false">
        <div class="receipt-card" (click)="$event.stopPropagation()">
          <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;box-shadow:0 4px 14px rgba(16,185,129,0.3)">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2 style="color:var(--text-primary);margin-bottom:8px">Employee Updated</h2>
          <p style="color:var(--text-muted);font-size:14px;margin-bottom:20px">Employee information has been saved successfully.</p>
          <button class="btn btn-primary btn-lg" (click)="showUpdateSuccess=false" style="min-width:120px">Done</button>
        </div>
      </div>

      <!-- Employee 360 Drawer -->
      <div class="employee-drawer-overlay" [class.open]="selectedEmployee" (click)="closeDrawer()"></div>
      <div class="employee-drawer" [class.open]="selectedEmployee">
        <div *ngIf="selectedEmployee">
          <div class="drawer-header">
            <h2>Employee Profile</h2>
            <button class="close-btn" (click)="closeDrawer()"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>
          <div class="drawer-body">
            <div class="drawer-profile">
              <div class="drawer-avatar">{{selectedEmployee.name.charAt(0)}}</div>
              <h3>{{selectedEmployee.name}}</h3>
              <div class="drawer-emp-id">{{selectedEmployee.employeeId}}</div>
              <div style="margin-top:12px">
                <span class="badge" [class.badge-active]="selectedEmployee.status==='ACTIVE'" [class.badge-inactive]="selectedEmployee.status==='INACTIVE'">{{selectedEmployee.status}}</span>
              </div>
            </div>
            
            <div class="drawer-section">
              <h4>Employment Details</h4>
              <div class="info-grid">
                <div class="info-item"><label>Designation</label><span>{{selectedEmployee.designation}}</span></div>
                <div class="info-item"><label>Last Active</label><span>{{selectedEmployee.lastLogin ? (selectedEmployee.lastLogin | date:'MMM dd, yyyy h:mm a') : 'Never logged in'}}</span></div>
              </div>
            </div>
            
            <div class="drawer-section">
              <h4>Contact Information</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>Email ID</label>
                  <span>{{selectedEmployee.email}}</span>
                </div>
                <div class="info-item">
                  <label>Mobile Number</label>
                  <span class="text-mono">{{selectedEmployee.phone || 'N/A'}}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="drawer-footer">
            <button class="btn btn-outline" style="width:100%;justify-content:center" (click)="resetPwd(selectedEmployee)" title="Generate a new temporary password">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
              Reset Password
            </button>
            <button class="btn" style="width:100%;justify-content:center" 
                    [ngClass]="selectedEmployee.status==='ACTIVE' ? 'btn-danger' : 'btn-success'"
                    (click)="toggleStatus(selectedEmployee)">
              <svg *ngIf="selectedEmployee.status==='ACTIVE'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
              <svg *ngIf="selectedEmployee.status!=='ACTIVE'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
              {{selectedEmployee.status==='ACTIVE' ? 'Suspend Access' : 'Restore Access'}}
            </button>
          </div>
        </div>
      </div>

      <!-- Add/Edit Form -->
      <div *ngIf="showForm" class="card" style="margin-bottom:24px">
        <div class="card-header"><h2>{{editing ? 'Edit' : 'Add New'}} Employee</h2></div>

        <div *ngIf="editing" style="padding:12px 16px;background:linear-gradient(135deg,#f8f9fa,#e9ecef);border-radius:8px;margin-bottom:16px;border-left:4px solid var(--primary)">
          <div style="display:flex;align-items:center;gap:8px;color:var(--text-muted);font-size:13px">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            <span><strong>Name</strong> and <strong>Email</strong> cannot be modified after account creation for security reasons.</span>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Full Name *{{editing ? ' (Cannot be changed)' : ''}}</label>
            <input class="form-control" [(ngModel)]="form.name" [placeholder]="editing ? '' : 'Letters & spaces only (min 2 chars)'"
                   [class.is-invalid]="submitted && !validName()" maxlength="50"
                   [readonly]="editing" [style.background]="editing ? '#f5f5f5' : ''" [style.cursor]="editing ? 'not-allowed' : ''">
            <div class="error-text" *ngIf="submitted && !editing && !validName()">2-50 chars, letters & spaces only</div>
          </div>
          <div class="form-group">
            <label>Email Address *{{editing ? ' (Cannot be changed)' : ''}}</label>
            <input class="form-control" [(ngModel)]="form.email" [placeholder]="editing ? '' : 'employee@bank.com'"
                   [class.is-invalid]="submitted && !validEmail()"
                   [readonly]="editing" [style.background]="editing ? '#f5f5f5' : ''" [style.cursor]="editing ? 'not-allowed' : ''">
            <div class="error-text" *ngIf="submitted && !editing && !validEmail()">Enter a valid email address</div>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Phone Number *</label>
            <input class="form-control" [(ngModel)]="form.phone" placeholder="10-digit mobile (6/7/8/9...)" maxlength="10"
                   [class.is-invalid]="submitted && !validPhone()">
            <div class="error-text" *ngIf="submitted && !validPhone()">10 digits starting with 6/7/8/9, no digit can repeat more than 6 times</div>
          </div>
          <div class="form-group">
            <label>Designation *</label>
            <select class="form-control" [(ngModel)]="form.designation" [class.is-invalid]="submitted && !form.designation">
              <option value="">— Select Designation —</option>
              <option>Clerk</option><option>Cashier</option><option>Loan Officer</option>
            </select>
            <div class="error-text" *ngIf="submitted && !form.designation">Please select a designation</div>
          </div>
        </div>
        <div style="display:flex;gap:12px">
          <button class="btn btn-primary" (click)="save()">{{editing ? 'Update' : 'Create Employee'}}</button>
          <button class="btn btn-outline" (click)="showForm=false">Cancel</button>
        </div>
      </div>

      <!-- Table -->
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th class="col-id">Employee ID</th>
              <th class="col-name">Name</th>
              <th class="col-email">Email</th>
              <th class="col-phone">Phone</th>
              <th class="col-designation">Role</th>
              <th class="col-status">Status</th>
              <th class="col-active">Last Active</th>
              <th class="col-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let e of paginatedEmployees">
              <td class="text-mono">{{e.employeeId}}</td>
              <td class="text-truncate" style="font-weight:600" [title]="e.name">{{e.name}}</td>
              <td class="text-truncate" [title]="e.email">{{e.email}}</td>
              <td class="text-mono">{{e.phone || '—'}}</td>
              <td class="text-truncate">{{e.designation}}</td>
              <td><span class="badge" [class.badge-active]="e.status==='ACTIVE'" [class.badge-inactive]="e.status==='INACTIVE'">{{e.status}}</span></td>
              <td><span class="text-ago" [class.recent]="isRecent(e.lastLogin)" [class.old]="isOld(e.lastLogin)" [class.never]="!e.lastLogin">{{timeAgo(e.lastLogin)}}</span></td>
              <td class="actions-cell">
                <div class="actions-grid">
                  <button class="btn-action view" (click)="openDrawer(e)" title="View Profile">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    Profile
                  </button>
                  <button class="btn-action edit" (click)="edit(e)" title="Edit Employee">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Edit
                  </button>
                  <button class="btn-action delete" (click)="confirmDelete(e)" title="Delete Employee">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="employees.length===0"><td colspan="8" style="text-align:center;color:var(--text-muted);padding:32px">No employees found</td></tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div *ngIf="employees.length > 0" class="pagination-bar">
          <div class="pagination-info">
            Showing {{startIndex + 1}} to {{endIndex}} of {{employees.length}} employees
          </div>
          <div class="pagination-controls">
            <button class="page-btn" (click)="goToPage(1)" [disabled]="currentPage === 1" title="First">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg>
            </button>
            <button class="page-btn" (click)="goToPage(currentPage - 1)" [disabled]="currentPage === 1" title="Previous">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <ng-container *ngFor="let page of visiblePages">
              <button class="page-btn" [class.active]="page === currentPage" (click)="goToPage(page)">{{page}}</button>
            </ng-container>
            <button class="page-btn" (click)="goToPage(currentPage + 1)" [disabled]="currentPage === totalPages" title="Next">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
            <button class="page-btn" (click)="goToPage(totalPages)" [disabled]="currentPage === totalPages" title="Last">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>
            </button>
          </div>
          <div class="page-size-select">
            <span>Rows per page:</span>
            <select [(ngModel)]="pageSize" (change)="onPageSizeChange()">
              <option [value]="10">10</option>
              <option [value]="25">25</option>
              <option [value]="50">50</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  `
})
export class EmployeeListComponent implements OnInit {
  employees: any[] = []; showForm = false; editing = false; error = ''; message = '';
  form: any = {}; receipt: any = null; resetReceipt: any = null; submitted = false;
  confirmAction: any = null; confirmMessage = ''; confirmTarget: any = null;
  showUpdateSuccess = false;
  selectedEmployee: any = null;

  // Pagination
  currentPage = 1;
  pageSize = 10;

  get totalPages(): number {
    return Math.ceil(this.employees.length / this.pageSize) || 1;
  }

  get startIndex(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get endIndex(): number {
    return Math.min(this.startIndex + this.pageSize, this.employees.length);
  }

  get paginatedEmployees(): any[] {
    return this.employees.slice(this.startIndex, this.endIndex);
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const total = this.totalPages;
    let start = Math.max(1, this.currentPage - 2);
    let end = Math.min(total, this.currentPage + 2);

    if (end - start < 4) {
      if (start === 1) end = Math.min(total, 5);
      else start = Math.max(1, total - 4);
    }

    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  onPageSizeChange() {
    this.currentPage = 1;
  }

  constructor(private svc: EmployeeService) { }
  ngOnInit() { this.load(); }

  load() { this.svc.getAll().subscribe((d: any) => this.employees = d); }

  resetForm() { this.form = { name: '', email: '', phone: '', designation: '' }; this.editing = false; this.error = ''; this.submitted = false; }

  validName() {
    if (!this.form.name) return false;
    const trimmed = this.form.name.trim();
    return trimmed.length >= 2 && trimmed.length <= 50 && /^[a-zA-Z]+(\s[a-zA-Z]+)*$/.test(trimmed);
  }

  validEmail() {
    if (!this.form.email) return false;
    return /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(this.form.email.trim());
  }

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

  save() {
    this.submitted = true; this.error = '';
    if (!this.editing && !this.validName()) { this.error = 'Name must be 2-50 chars, letters and spaces only'; return; }
    if (!this.editing && !this.validEmail()) { this.error = 'Enter a valid email address'; return; }
    if (!this.validPhone()) { this.error = 'Phone must be 10 digits starting with 6/7/8/9, no digit can repeat more than 6 times'; return; }
    if (!this.form.designation) { this.error = 'Please select a designation'; return; }

    if (!this.editing) {
      this.form.name = this.form.name.trim();
      this.form.email = this.form.email.trim();
    }
    this.form.phone = this.form.phone.trim();

    const obs = this.editing ? this.svc.update(this.form.employeeId, this.form) : this.svc.create(this.form);
    obs.subscribe({
      next: (res: any) => {
        if (!this.editing) this.receipt = res;
        else this.showUpdateSuccess = true;
        this.showForm = false; this.load(); this.submitted = false;
      },
      error: (err: any) => this.error = err.error?.error || 'Operation failed'
    });
  }

  edit(e: any) { this.form = { ...e }; this.editing = true; this.showForm = true; this.error = ''; this.submitted = false; }

  toggleStatus(e: any) {
    const action = e.status === 'ACTIVE' ? 'deactivate' : 'activate';
    this.confirmMessage = `Are you sure you want to ${action} ${e.name} (${e.employeeId})? ${action === 'deactivate' ? 'They will lose access to the system immediately.' : 'They will regain access to the system.'}`;
    this.confirmTarget = e;
    this.confirmAction = 'toggle_status';
  }

  resetPwd(e: any) {
    this.confirmMessage = `Are you sure you want to reset the password for ${e.name} (${e.employeeId})? A new temporary password will be generated.`;
    this.confirmTarget = e;
    this.confirmAction = 'reset_password';
  }

  confirmDelete(e: any) {
    this.confirmMessage = 'Are you sure you want to permanently delete ' + e.name + ' (' + e.employeeId + ')? This action cannot be undone.';
    this.confirmTarget = e;
    this.confirmAction = 'delete';
  }

  executeConfirm() {
    if (this.confirmAction === 'delete') {
      this.svc.delete(this.confirmTarget.employeeId).subscribe({
        next: () => {
          this.error = '';
          this.load();
          this.message = 'Employee deleted successfully';
          setTimeout(() => this.message = '', 3000);
        },
        error: (err: any) => this.error = err.error?.error || 'Failed to delete employee'
      });
    } else if (this.confirmAction === 'toggle_status') {
      const action = this.confirmTarget.status === 'ACTIVE' ? 'deactivated' : 'activated';
      this.svc.toggleStatus(this.confirmTarget.employeeId).subscribe({
        next: () => {
          this.error = '';
          this.load();
          this.message = `Employee ${action} successfully`;
          setTimeout(() => this.message = '', 3000);
        },
        error: (err: any) => this.error = err.error?.error || 'Failed to update status'
      });
    } else if (this.confirmAction === 'reset_password') {
      this.svc.resetPassword(this.confirmTarget.employeeId).subscribe({
        next: (res: any) => {
          this.error = '';
          this.resetReceipt = res;
        },
        error: (err: any) => this.error = err.error?.error || 'Failed to reset password'
      });
    }
    this.confirmAction = null;
  }

  // --- Employee Drawer ---
  openDrawer(e: any) {
    this.selectedEmployee = e;
    document.body.style.overflow = 'hidden';
  }

  closeDrawer() {
    this.selectedEmployee = null;
    document.body.style.overflow = '';
  }

  // --- CSV Export ---
  exportCSV() {
    if (this.employees.length === 0) return;
    
    // Create CSV Header
    let csvContent = "Employee ID,Full Name,Email,Phone,Designation,Status,Last Active\n";
    
    // Add Rows
    this.employees.forEach(e => {
      const id = e.employeeId || '';
      const name = `"${e.name || ''}"`;
      const email = `"${e.email || ''}"`;
      const phone = e.phone || '';
      const role = `"${e.designation || ''}"`;
      const stat = e.status || '';
      const active = e.lastLogin ? new Date(e.lastLogin).toLocaleString() : 'Never Logged In';
      
      csvContent += `${id},${name},${email},${phone},${role},${stat},"${active}"\n`;
    });
    
    // Create Blob and Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Master_Branch_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
    if (days < 30) return Math.floor(days / 7) + 'w ago';
    return Math.floor(days / 30) + 'mo ago';
  }

  isRecent(dateStr: string): boolean {
    if (!dateStr) return false;
    return (new Date().getTime() - new Date(dateStr).getTime()) < 86400000;
  }

  isOld(dateStr: string): boolean {
    if (!dateStr) return false;
    return (new Date().getTime() - new Date(dateStr).getTime()) > 604800000;
  }
}
