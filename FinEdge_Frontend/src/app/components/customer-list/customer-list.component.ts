import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer.service';
import { AuthService } from '../../services/auth.service';
import { AccountService } from '../../services/account.service';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  styles: [`
    .table-wrapper { overflow-x: auto; }
    .table-wrapper table { width: 100%; table-layout: fixed; border-collapse: collapse; }
    .table-wrapper th, .table-wrapper td { vertical-align: middle; padding: 12px 8px; overflow: hidden; text-overflow: ellipsis; }
    .table-wrapper th { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; }
    .col-cif { width: 90px; }
    .col-account { width: 130px; }
    .col-name { width: 140px; }
    .col-phone { width: 100px; }
    .col-type { width: 70px; }
    .col-balance { width: 110px; }
    .col-status { width: 80px; }
    .col-active { width: 100px; }
    .col-actions { width: 160px; }
    .actions-cell { white-space: normal; }
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 3px;
    }
    .actions-grid .btn-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 5px 7px;
      font-size: 10.5px;
      font-weight: 600;
      border-radius: 6px;
      border: 1px solid;
      cursor: pointer;
      transition: all 0.2s ease;
      white-space: nowrap;
      text-decoration: none;
    }
    .btn-action.edit {
      background: #eff6ff;
      color: #3b82f6;
      border-color: #bfdbfe;
    }
    .btn-action.edit:hover { background: #dbeafe; transform: translateY(-1px); }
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
    .btn-action.close {
      background: #fee2e2;
      color: #dc2626;
      border-color: #fca5a5;
    }
    .btn-action.close:hover { background: #fecaca; transform: translateY(-1px); }
    .btn-action svg { flex-shrink: 0; }
    .closed-note { font-size: 11px; color: var(--text-muted); }
    .text-mono { font-family: 'Courier New', monospace; font-size: 11px; letter-spacing: 0.02em; }
    .text-truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .text-ago { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
    .text-ago.recent { color: var(--success); }
    .text-ago.old { color: var(--warning); }
    .text-ago.never { color: var(--text-light); font-style: italic; }

    /* Custom Additions */
    .header-actions { display: flex; gap: 12px; align-items: center; }
    .clickable-row { cursor: pointer; transition: background 0.2s; }
    .clickable-row:hover { background: var(--primary-50) !important; }
    
    .drawer-overlay {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px);
      z-index: 1000; animation: fadeIn 0.3s ease;
    }
    .customer-drawer {
      position: fixed; top: 0; right: -450px; width: 400px; max-width: 100vw; height: 100vh;
      background: #fff; box-shadow: -10px 0 40px rgba(0,0,0,0.1);
      z-index: 1001; transition: right 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex; flex-direction: column;
    }
    .customer-drawer.open { right: 0; }
    .drawer-header {
      padding: 24px; border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center;
    }
    .drawer-header h2 { font-size: 18px; font-weight: 700; color: var(--text-dark); margin: 0; }
    .close-btn { background: none; border: none; cursor: pointer; color: var(--text-muted); }
    .close-btn:hover { color: var(--danger); }
    .drawer-body { padding: 24px; overflow-y: auto; flex: 1; }
    .drawer-profile { text-align: center; margin-bottom: 32px; }
    .drawer-avatar {
      width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-vivid), #8b5cf6);
      color: #fff; font-size: 28px; font-weight: 700; display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px; box-shadow: 0 8px 16px rgba(59, 130, 246, 0.25);
    }
    .drawer-profile h3 { font-size: 18px; font-weight: 700; color: var(--text-dark); margin-bottom: 4px; }
    .drawer-cif { font-size: 13px; color: var(--text-muted); font-family: monospace; }
    .text-success { color: var(--success); font-weight: 600; font-family: 'Inter', sans-serif; }
    .text-danger { color: var(--danger); font-weight: 600; font-family: 'Inter', sans-serif; }
    .drawer-section { margin-bottom: 24px; }
    .drawer-section h4 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid var(--border-light); }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .info-item { display: flex; flex-direction: column; gap: 4px; }
    .info-item label { font-size: 11px; color: var(--text-light); }
    .info-item span { font-size: 13px; font-weight: 500; color: var(--text-body); }
    .info-item span.balance { color: var(--text-dark); font-weight: 700; font-size: 15px; }
    .drawer-footer { padding: 24px; border-top: 1px solid var(--border); background: var(--bg-light); }
    
    /* Transaction List in Drawer */
    .drawer-txn-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid var(--border-light);
    }
    .drawer-txn-item:last-child {
      border-bottom: none;
    }
    .drawer-txn-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .drawer-txn-icon {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .drawer-txn-icon.credit { background: rgba(16,185,129,0.1); color: #10b981; }
    .drawer-txn-icon.debit { background: rgba(239,68,68,0.1); color: #ef4444; }
    .drawer-txn-type { font-size: 13px; font-weight: 600; color: var(--text-dark); }
    .drawer-txn-date { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
    .drawer-txn-amount { font-size: 14px; font-weight: 700; }
    .drawer-txn-amount.credit { color: #10b981; }
    .drawer-txn-amount.debit { color: #ef4444; }
    
    .contact-action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 6px;
      background: var(--bg-body);
      color: var(--primary-vivid);
      transition: all 0.2s;
      margin-left: 8px;
    }
    .contact-action-btn:hover { background: var(--primary-50); transform: translateY(-1px); }
  `],
  template: `
    <div class="page-container fade-in">
      <div class="page-header">
        <div>
          <h1>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--primary)"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            Manage Customers
          </h1>
          <div class="page-subtitle">{{customers.length}} customer{{customers.length !== 1 ? 's' : ''}} found</div>
        </div>
        <div class="header-actions">
          <div class="search-bar"><input [(ngModel)]="searchQuery" (input)="onSearch()" placeholder="Search by CIF, Name, Phone, Account..."></div>
          <button class="btn btn-outline" (click)="exportCSV()" title="Export Filtered Customers to CSV">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export
          </button>
          <a class="btn btn-accent" [routerLink]="auth.getRole()==='MANAGER' ? '/manager/customers/add' : '/employee/customers/add'">+ Add Customer</a>
        </div>
      </div>

      <div *ngIf="message" class="alert alert-success">{{message}}</div>
      <div *ngIf="error" class="alert alert-error">{{error}}</div>

      <!-- Receipt Modal -->
      <div *ngIf="resetReceipt" class="modal-overlay" (click)="resetReceipt=null">
        <div class="receipt-card" (click)="$event.stopPropagation()">
          <div style="width:48px;height:48px;border-radius:50%;background:var(--success);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2>Password Reset Successful</h2>
          <div class="receipt-field"><span class="label">CIF Number</span><span class="value">{{resetReceipt.cifNumber}}</span></div>
          <div class="receipt-field"><span class="label">New Temp Password</span><span class="value" style="color:var(--danger);letter-spacing:0.5px">{{resetReceipt.tempPassword}}</span></div>
          <div style="margin-top:12px;padding:8px 12px;background:var(--warning-bg);border-radius:6px;font-size:12px;color:var(--warning)">
            Share this password securely. Customer must change it on first login.
          </div>
          <br><button class="btn btn-accent" (click)="resetReceipt=null">Done</button>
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

      <!-- Table -->
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th class="col-cif">CIF</th>
              <th class="col-account">Account No</th>
              <th class="col-name">Name</th>
              <th class="col-phone">Phone</th>
              <th class="col-type">Type</th>
              <th class="col-balance">Balance</th>
              <th class="col-status">Status</th>
              <th class="col-active">Last Active</th>
              <th class="col-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of paginatedCustomers" (click)="openDrawer(c)" class="clickable-row">
              <td class="text-mono" [title]="c.cifNumber">{{c.cifNumber}}</td>
              <td class="text-mono text-truncate" [title]="c.accountNumber">{{c.accountNumber}}</td>
              <td class="text-truncate" style="font-weight:600" [title]="c.customerName">{{c.customerName}}</td>
              <td class="text-mono">{{c.phone}}</td>
              <td>{{c.accountType === 'Savings' ? 'Save' : 'Curr'}}</td>
              <td style="font-weight:600">₹{{c.balance | number:'1.0-0'}}</td>
              <td><span class="badge" [class.badge-active]="c.status==='ACTIVE'" [class.badge-inactive]="c.status!=='ACTIVE'">{{c.status}}</span></td>
              <td><span class="text-ago" [class.recent]="isRecent(c.lastLogin)" [class.old]="isOld(c.lastLogin)" [class.never]="!c.lastLogin">{{timeAgo(c.lastLogin)}}</span></td>
              <td class="actions-cell">
                <ng-container *ngIf="c.status !== 'CLOSED'; else closedActions">
                  <div class="actions-grid">
                    <button class="btn-action edit" (click)="openDrawer(c); $event.stopPropagation()" title="View Customer Details">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                      View
                    </button>
                    <button class="btn-action toggle" [class.activate]="c.status!=='ACTIVE'" (click)="toggleStatus(c); $event.stopPropagation()" [title]="c.status==='ACTIVE' ? 'Suspend Account' : 'Activate Account'">
                      <svg *ngIf="c.status==='ACTIVE'" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                      <svg *ngIf="c.status!=='ACTIVE'" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                      {{c.status==='ACTIVE' ? 'Suspend' : 'Activate'}}
                    </button>
                    <button *ngIf="isManager()" class="btn-action reset" (click)="resetPwd(c); $event.stopPropagation()" title="Reset Password">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
                      Pwd
                    </button>
                    <button *ngIf="isManager()" class="btn-action close" (click)="confirmDelete(c); $event.stopPropagation()" title="Close Account">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                      Close
                    </button>
                  </div>
                </ng-container>
                <ng-template #closedActions>
                  <span class="closed-note">No actions</span>
                </ng-template>
              </td>
            </tr>
            <tr *ngIf="customers.length===0"><td colspan="9" style="text-align:center;color:var(--text-muted);padding:32px">No customers found</td></tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div *ngIf="customers.length > 0" class="pagination-bar">
          <div class="pagination-info">
            Showing {{startIndex + 1}} to {{endIndex}} of {{customers.length}} customers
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
              <option [value]="100">100</option>
            </select>
          </div>
        </div>
      </div>
      
      <!-- Customer 360 Drawer -->
      <div class="drawer-overlay" *ngIf="selectedCustomer" (click)="closeDrawer()"></div>
      <div class="customer-drawer" [class.open]="selectedCustomer">
        <div *ngIf="selectedCustomer" class="drawer-content" style="display:flex;flex-direction:column;height:100%">
          <div class="drawer-header">
            <h2>Customer Details</h2>
            <button class="close-btn" (click)="closeDrawer()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="drawer-body">
            <div class="drawer-profile">
              <div class="drawer-avatar">{{selectedCustomer.customerName.charAt(0).toUpperCase()}}</div>
              <h3>{{selectedCustomer.customerName}}</h3>
              <p class="drawer-cif">{{selectedCustomer.cifNumber}} • <span [class.text-success]="selectedCustomer.status==='ACTIVE'" [class.text-danger]="selectedCustomer.status!=='ACTIVE'">{{selectedCustomer.status}}</span></p>
            </div>
            
            <div class="drawer-section">
              <h4>Account Information</h4>
              <div class="info-grid">
                <div class="info-item"><label>Account No</label><span class="text-mono">{{selectedCustomer.accountNumber}}</span></div>
                <div class="info-item"><label>Type</label><span>{{selectedCustomer.accountType}}</span></div>
                <div class="info-item"><label>Balance</label><span class="balance">₹{{selectedCustomer.balance | number:'1.2-2'}}</span></div>
                <div class="info-item"><label>Branch Code</label><span>{{selectedCustomer.branchIdentifier || 'Main Branch'}}</span></div>
              </div>
            </div>

            <div class="drawer-section">
              <h4>Contact Details</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>Phone</label>
                  <div style="display:flex;align-items:center">
                    <span class="text-mono">{{selectedCustomer.phone}}</span>
                    <a *ngIf="selectedCustomer.phone" [href]="'tel:' + selectedCustomer.phone" class="contact-action-btn" title="Call Customer">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    </a>
                  </div>
                </div>
                <div class="info-item">
                  <label>Email</label>
                  <div style="display:flex;align-items:center">
                    <span>{{selectedCustomer.email || 'N/A'}}</span>
                    <a *ngIf="selectedCustomer.email" [href]="'mailto:' + selectedCustomer.email" class="contact-action-btn" title="Email Customer">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                    </a>
                  </div>
                </div>
                <div class="info-item" style="grid-column: span 2">
                  <label>Location</label>
                  <span>{{selectedCustomer.address ? selectedCustomer.address + ', ' : ''}}{{selectedCustomer.city || 'Not Provided'}}</span>
                </div>
              </div>
            </div>
            
            <div class="drawer-section" *ngIf="selectedCustomer.panNumber || selectedCustomer.aadhaarNumber || selectedCustomer.dob">
              <h4>Identity & Status</h4>
              <div class="info-grid">
                <div class="info-item" *ngIf="selectedCustomer.panNumber"><label>PAN No</label><span class="text-mono">{{selectedCustomer.panNumber}}</span></div>
                <div class="info-item" *ngIf="selectedCustomer.aadhaarNumber"><label>Aadhaar</label><span class="text-mono">{{selectedCustomer.aadhaarNumber}}</span></div>
                <div class="info-item" *ngIf="selectedCustomer.dob"><label>DOB</label><span>{{selectedCustomer.dob | date:'dd MMM yyyy'}}</span></div>
                <div class="info-item"><label>Last Active</label><span>{{selectedCustomer.lastLogin ? (selectedCustomer.lastLogin | date:'MMM dd, yyyy h:mm a') : 'Never logged in'}}</span></div>
              </div>
            </div>
            
            <div class="drawer-section">
              <h4>Recent Transactions</h4>
              <div *ngIf="drawerTransactions.length === 0" style="text-align:center;padding:20px 0;color:var(--text-muted);font-size:13px">
                No recent transactions found.
              </div>
              <div *ngIf="drawerTransactions.length > 0">
                <div class="drawer-txn-item" *ngFor="let t of drawerTransactions">
                  <div class="drawer-txn-left">
                    <div class="drawer-txn-icon" [ngClass]="isCredit(t) ? 'credit' : 'debit'">
                      <svg *ngIf="isCredit(t)" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                      <svg *ngIf="!isCredit(t)" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
                    </div>
                    <div>
                      <div class="drawer-txn-type">{{formatTxnType(t.transactionType)}}</div>
                      <div class="drawer-txn-date">{{t.createdAt | date:'MMM dd, yyyy h:mm a'}}</div>
                    </div>
                  </div>
                  <div class="drawer-txn-amount" [ngClass]="isCredit(t) ? 'credit' : 'debit'">
                    {{isCredit(t) ? '+' : '-'}}₹{{t.amount | number:'1.2-2'}}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="drawer-footer">
            <a class="btn btn-primary" [routerLink]="(auth.getRole()==='MANAGER' ? '/manager' : '/employee') + '/customers/edit/' + selectedCustomer.cifNumber" style="width:100%;justify-content:center">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
               Edit Full Profile
            </a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CustomerListComponent implements OnInit {
  customers: any[] = []; searchQuery = ''; error = ''; message = '';
  resetReceipt: any = null;
  selectedCustomer: any = null;
  drawerTransactions: any[] = [];
  confirmAction: any = null; confirmMessage = ''; confirmTarget: any = null;

  // Pagination
  currentPage = 1;
  pageSize = 10;

  get totalPages(): number {
    return Math.ceil(this.customers.length / this.pageSize) || 1;
  }

  get startIndex(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get endIndex(): number {
    return Math.min(this.startIndex + this.pageSize, this.customers.length);
  }

  get paginatedCustomers(): any[] {
    return this.customers.slice(this.startIndex, this.endIndex);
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

  constructor(public auth: AuthService, private svc: CustomerService, private accountService: AccountService) { }
  ngOnInit() { this.load(); }

  isManager(): boolean {
    return this.auth.getRole() === 'MANAGER';
  }

  statusActionLabel(c: any): string {
    if (c.status === 'CLOSED') return 'Closed';
    return c.status === 'ACTIVE' ? 'Deactivate' : 'Activate';
  }

  private formatApiError(err: any, fallback = 'Operation failed'): string {
    const apiMessage = err?.error?.error || err?.error?.message || '';
    if (typeof apiMessage === 'string' && apiMessage.toLowerCase().includes('transaction history')) {
      return 'Customer cannot be deleted because transaction history exists. Please deactivate the customer instead.';
    }
    return apiMessage || fallback;
  }

  load() { this.svc.getAll().subscribe((d: any) => this.customers = d); }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.svc.search(this.searchQuery).subscribe((d: any) => {
        this.customers = d;
        this.currentPage = 1;
      });
    } else { this.load(); }
  }

  // --- Customer 360 Drawer ---
  openDrawer(c: any) {
    this.selectedCustomer = c;
    this.drawerTransactions = [];
    document.body.style.overflow = 'hidden';
    
    // Fetch real transactions for context
    this.accountService.getTransactions(c.cifNumber).subscribe({
      next: (txns: any[]) => {
        this.drawerTransactions = txns.slice(0, 3);
      },
      error: () => {}
    });
  }

  closeDrawer() {
    this.selectedCustomer = null;
    document.body.style.overflow = '';
  }

  // --- Export CSV ---
  exportCSV() {
    if (this.customers.length === 0) return;
    
    const headers = ['CIF Number', 'Account Number', 'Customer Name', 'Status', 'Account Type', 'Balance', 'Phone', 'Email', 'DOB', 'Last Active'];
    const rows = this.customers.map(c => [
      c.cifNumber,
      c.accountNumber,
      `"${c.customerName || ''}"`,
      c.status,
      c.accountType,
      c.balance,
      c.phone,
      c.email || '',
      c.dob || '',
      c.lastLogin || 'Never'
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FinEdge_Customers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  toggleStatus(c: any) {
    if (c.status === 'CLOSED') {
      this.error = 'Closed accounts cannot be reactivated.';
      return;
    }
    const action = c.status === 'ACTIVE' ? 'deactivate' : 'activate';
    this.confirmMessage = `Are you sure you want to ${action} the account for ${c.customerName} (${c.cifNumber})? ${action === 'deactivate' ? 'The customer will not be able to perform any transactions.' : 'The customer will regain access to their account.'}`;
    this.confirmTarget = c;
    this.confirmAction = 'toggle_status';
  }

  resetPwd(c: any) {
    this.svc.resetPassword(c.cifNumber).subscribe({
      next: (res: any) => {
        this.error = '';
        this.resetReceipt = res;
      },
      error: (err: any) => {
        this.error = err.error?.error || 'Failed to reset password';
      }
    });
  }

  confirmDelete(c: any) {
    if (!this.isManager()) {
      this.error = 'Only manager can delete customers';
      return;
    }
    if (c.status === 'CLOSED') {
      this.error = 'This account is already closed.';
      return;
    }
    this.confirmMessage = 'Are you sure you want to permanently close ' + c.customerName + ' (' + c.cifNumber + ')? This action is irreversible.';
    this.confirmTarget = c; this.confirmAction = 'delete';
  }

  executeConfirm() {
    if (this.confirmAction === 'delete') {
      this.svc.delete(this.confirmTarget.cifNumber).subscribe({
        next: () => { this.load(); this.message = 'Customer closed successfully'; setTimeout(() => this.message = '', 3000); },
        error: (err: any) => this.error = this.formatApiError(err, 'Failed to close customer')
      });
    } else if (this.confirmAction === 'toggle_status') {
      const action = this.confirmTarget.status === 'ACTIVE' ? 'deactivated' : 'activated';
      this.svc.toggleStatus(this.confirmTarget.cifNumber).subscribe({
        next: () => { this.load(); this.message = `Account ${action} successfully`; setTimeout(() => this.message = '', 3000); },
        error: (err: any) => this.error = this.formatApiError(err, 'Failed to update status')
      });
    }
    this.confirmAction = null;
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
