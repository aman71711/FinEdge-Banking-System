import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AccountService } from '../../services/account.service';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container fade-in">
      <div class="page-header">
        <div>
          <h1>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Account Statement
          </h1>
          <div class="page-subtitle">{{filteredTransactions.length}} of {{transactions.length}} transaction{{transactions.length !== 1 ? 's' : ''}}</div>
        </div>
      </div>

      <!-- Date Range Filter Bar -->
      <div class="filter-bar">
        <div class="filter-group">
          <div class="filter-chips">
            <button class="chip" [class.active]="activeRange==='7d'" (click)="setRange('7d')">7 Days</button>
            <button class="chip" [class.active]="activeRange==='30d'" (click)="setRange('30d')">30 Days</button>
            <button class="chip" [class.active]="activeRange==='1y'" (click)="setRange('1y')">1 Year</button>
            <button class="chip" [class.active]="activeRange==='all'" (click)="setRange('all')">All Time</button>
            <button class="chip" [class.active]="activeRange==='custom'" (click)="activeRange='custom'; applyFilter()">Custom</button>
          </div>
          <div *ngIf="activeRange==='custom'" class="custom-range">
            <div class="date-field">
              <label>From</label>
              <input type="date" class="form-control" [(ngModel)]="customFrom" (change)="applyFilter()">
            </div>
            <div class="date-field">
              <label>To</label>
              <input type="date" class="form-control" [(ngModel)]="customTo" (change)="applyFilter()">
            </div>
          </div>
        </div>
        <div class="export-group">
          <span class="export-label">Download:</span>
          <button class="export-btn csv" (click)="exportCSV()" [disabled]="filteredTransactions.length === 0" title="Download CSV">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            CSV
          </button>
          <button class="export-btn excel" (click)="exportExcel()" [disabled]="filteredTransactions.length === 0" title="Download Excel">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            Excel
          </button>
          <button class="export-btn pdf" (click)="exportPDF()" [disabled]="filteredTransactions.length === 0" title="Download PDF">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            PDF
          </button>
        </div>
      </div>

      <!-- Advanced Filters -->
      <div class="advanced-filters">
        <div class="filter-row">
          <div class="search-field">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" [(ngModel)]="searchQuery" (input)="applyFilter()" placeholder="Search by reference number...">
            <button *ngIf="searchQuery" class="clear-btn" (click)="searchQuery=''; applyFilter()">×</button>
          </div>
          <div class="type-filter">
            <label>Type:</label>
            <select [(ngModel)]="typeFilter" (change)="applyFilter()" class="form-control">
              <option value="ALL">All Types</option>
              <option value="DEPOSIT">Deposits</option>
              <option value="WITHDRAWAL">Withdrawals</option>
              <option value="TRANSFER">Transfers Sent</option>
              <option value="CREDIT">Transfers Received</option>
            </select>
          </div>
          <div class="amount-filter">
            <label>Amount:</label>
            <input type="number" [(ngModel)]="minAmount" (input)="applyFilter()" placeholder="Min" class="form-control amount-input">
            <span class="amount-separator">to</span>
            <input type="number" [(ngModel)]="maxAmount" (input)="applyFilter()" placeholder="Max" class="form-control amount-input">
          </div>
          <div class="sort-filter">
            <label>Sort:</label>
            <select [(ngModel)]="sortBy" (change)="applySorting()" class="form-control">
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="type">Type</option>
            </select>
            <button class="sort-direction-btn" (click)="toggleSortDirection()" title="{{sortDirection === 'desc' ? 'Descending' : 'Ascending'}}">
              <svg *ngIf="sortDirection === 'desc'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
              <svg *ngIf="sortDirection === 'asc'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
            </button>
          </div>
          <button *ngIf="hasActiveFilters()" class="reset-filters-btn" (click)="resetFilters()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            Clear Filters
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="filteredTransactions.length === 0" class="card" style="text-align:center;padding:48px 24px">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" style="opacity:0.4;margin-bottom:12px"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <p style="color:var(--text-muted);font-size:14px">No transactions found for the selected date range.</p>
      </div>

      <!-- Table -->
      <div *ngIf="filteredTransactions.length > 0" class="table-wrapper">
        <table>
          <thead><tr><th>Reference</th><th>Date & Time</th><th>Type</th><th>Amount</th><th>Balance After</th><th>Details</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of filteredTransactions">
              <td style="font-family:monospace;font-size:12px">{{t.referenceNumber}}</td>
              <td>{{t.createdAt | date:'dd-MMM-yyyy HH:mm'}}</td>
              <td>
                <span class="txn-badge"
                      [style.background]="t.transactionType==='DEPOSIT'||t.transactionType==='CREDIT'||t.transactionType==='OPENING_BALANCE'?'rgba(26,135,84,0.1)':'rgba(192,57,43,0.1)'"
                      [style.color]="t.transactionType==='DEPOSIT'||t.transactionType==='CREDIT'||t.transactionType==='OPENING_BALANCE'?'var(--success)':'var(--danger)'">
                  {{t.transactionType}}
                </span>
              </td>
              <td [style.color]="t.transactionType==='WITHDRAWAL'||t.transactionType==='TRANSFER'?'var(--danger)':'var(--success)'"
                  style="font-weight:600">
                {{t.transactionType==='WITHDRAWAL'||t.transactionType==='TRANSFER'?'-':'+'}} ₹{{t.amount | number:'1.2-2'}}
              </td>
              <td style="font-weight:500">₹{{t.balanceAfter | number:'1.2-2'}}</td>
              <td style="max-width:240px">
                <div *ngIf="t.transactionType==='TRANSFER' && t.targetAccount" style="font-size:12px">
                  <span style="color:var(--text-muted)">To:</span>
                  <span style="font-family:monospace;font-weight:600;margin-left:4px">{{t.targetAccount}}</span>
                </div>
                <div *ngIf="t.transactionType==='CREDIT' && t.targetAccount" style="font-size:12px">
                  <span style="color:var(--text-muted)">From:</span>
                  <span style="font-family:monospace;font-weight:600;margin-left:4px">{{t.targetAccount}}</span>
                </div>
                <div *ngIf="(t.transactionType==='TRANSFER' || t.transactionType==='CREDIT') && t.description && !t.description.startsWith('Fund Transfer')" style="font-size:12px;color:var(--text-muted);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{t.description}}</div>
                <div *ngIf="t.transactionType!=='TRANSFER' && t.transactionType!=='CREDIT' && t.description" style="font-size:12px;color:var(--text-muted)">{{t.description}}</div>
                <span *ngIf="!t.targetAccount && !t.description">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .txn-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .filter-bar {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .filter-chips {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .chip {
      padding: 7px 16px;
      border-radius: 20px;
      border: 1.5px solid var(--border);
      background: var(--bg-light);
      color: var(--text-body);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      white-space: nowrap;
    }
    .chip:hover {
      border-color: var(--primary-vivid);
      color: var(--primary-vivid);
      background: var(--primary-50);
      transform: translateY(-1px);
    }
    .chip.active {
      background: var(--primary-vivid);
      color: #fff;
      border-color: var(--primary-vivid);
      box-shadow: 0 3px 10px rgba(59, 130, 246, 0.25);
    }

    .custom-range {
      display: flex;
      gap: 10px;
      align-items: flex-end;
      animation: slideDown 0.2s ease;
    }
    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .date-field { display: flex; flex-direction: column; gap: 4px; }
    .date-field label { font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .date-field input { padding: 6px 10px; font-size: 13px; min-width: 140px; }

    .export-group {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .export-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      margin-right: 4px;
    }
    .export-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 7px 14px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--bg-light);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
      letter-spacing: 0.3px;
    }
    .export-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .export-btn.csv { color: #10b981; }
    .export-btn.csv:hover:not(:disabled) { background: #ecfdf5; border-color: #10b981; transform: translateY(-1px); }
    .export-btn.excel { color: #1d6f42; }
    .export-btn.excel:hover:not(:disabled) { background: #e8f5e9; border-color: #1d6f42; transform: translateY(-1px); }
    .export-btn.pdf { color: #dc2626; }
    .export-btn.pdf:hover:not(:disabled) { background: #fef2f2; border-color: #dc2626; transform: translateY(-1px); }

    @media (max-width: 768px) {
      .filter-bar { flex-direction: column; }
      .export-group { margin-top: 4px; }
    }

    .advanced-filters {
      background: var(--bg-white);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 20px;
    }
    .filter-row {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .search-field {
      position: relative;
      flex: 1;
      min-width: 200px;
      max-width: 280px;
    }
    .search-field svg {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      pointer-events: none;
    }
    .search-field input {
      width: 100%;
      padding: 8px 32px 8px 38px;
      border: 1.5px solid var(--border);
      border-radius: 8px;
      font-size: 13px;
      transition: all 0.2s;
    }
    .search-field input:focus {
      border-color: var(--primary-vivid);
      outline: none;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
    .search-field .clear-btn {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: var(--text-muted);
      color: #fff;
      border: none;
      border-radius: 50%;
      width: 18px;
      height: 18px;
      font-size: 14px;
      line-height: 1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .search-field .clear-btn:hover {
      background: var(--text-body);
    }
    .type-filter, .amount-filter, .sort-filter {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .type-filter label, .amount-filter label, .sort-filter label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      white-space: nowrap;
    }
    .type-filter select, .sort-filter select {
      min-width: 140px;
      padding: 8px 12px;
      font-size: 13px;
    }
    .sort-filter select {
      min-width: 100px;
    }
    .sort-direction-btn {
      padding: 8px;
      border: 1.5px solid var(--border);
      border-radius: 6px;
      background: var(--bg-light);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      color: var(--text-body);
    }
    .sort-direction-btn:hover {
      border-color: var(--primary-vivid);
      color: var(--primary-vivid);
      background: var(--primary-50);
    }
    .amount-input {
      width: 110px;
      padding: 8px 10px;
      font-size: 13px;
    }
    .amount-separator {
      font-size: 12px;
      color: var(--text-muted);
    }
    .reset-filters-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      border: 1.5px solid var(--border);
      border-radius: 8px;
      background: var(--bg-light);
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .reset-filters-btn:hover {
      border-color: var(--danger);
      color: var(--danger);
      background: rgba(239, 68, 68, 0.05);
    }
    @media (max-width: 640px) {
      .filter-row { flex-direction: column; align-items: stretch; }
      .search-field { max-width: none; }
      .type-filter, .amount-filter { flex-wrap: wrap; }
    }
  `]
})
export class TransactionsComponent implements OnInit {
  transactions: any[] = [];
  filteredTransactions: any[] = [];
  activeRange = 'all';
  customFrom = '';
  customTo = '';

  // Advanced filters
  searchQuery = '';
  typeFilter = 'ALL';
  minAmount: number | null = null;
  maxAmount: number | null = null;

  // Sorting
  sortBy: 'date' | 'amount' | 'type' = 'date';
  sortDirection: 'asc' | 'desc' = 'desc';

  private accountNumber = '';
  private customerName = '';

  constructor(private auth: AuthService, private svc: AccountService) { }

  ngOnInit() {
    const cif = this.auth.getUser()?.id;
    if (cif) {
      this.svc.getBalance(cif).subscribe((b: any) => {
        this.accountNumber = b.accountNumber || '';
        this.customerName = b.customerName || '';
      });
      this.svc.getTransactions(cif).subscribe((t: any) => {
        this.transactions = t;
        this.applyFilter();
      });
    }
  }

  setRange(range: string) {
    this.activeRange = range;
    this.applyFilter();
  }

  hasActiveFilters(): boolean {
    return this.searchQuery.trim() !== '' ||
           this.typeFilter !== 'ALL' ||
           this.minAmount !== null ||
           this.maxAmount !== null;
  }

  resetFilters() {
    this.searchQuery = '';
    this.typeFilter = 'ALL';
    this.minAmount = null;
    this.maxAmount = null;
    this.applyFilter();
  }

  toggleSortDirection() {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.applySorting();
  }

  applySorting() {
    this.filteredTransactions.sort((a, b) => {
      let comparison = 0;

      switch (this.sortBy) {
        case 'date':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'amount':
          comparison = a.amount - b.amount;
          break;
        case 'type':
          comparison = a.transactionType.localeCompare(b.transactionType);
          break;
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  applyFilter() {
    const now = new Date();
    let from: Date | null = null;
    let to: Date | null = null;

    switch (this.activeRange) {
      case '7d':
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        from = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      case 'custom':
        if (this.customFrom) from = new Date(this.customFrom);
        if (this.customTo) {
          to = new Date(this.customTo);
          to.setHours(23, 59, 59, 999);
        }
        break;
      default: // 'all'
        break;
    }

    this.filteredTransactions = this.transactions.filter(t => {
      const txDate = new Date(t.createdAt);
      if (from && txDate < from) return false;
      if (to && txDate > to) return false;

      // Search filter
      if (this.searchQuery.trim()) {
        const query = this.searchQuery.toLowerCase();
        if (!t.referenceNumber?.toLowerCase().includes(query)) return false;
      }

      // Type filter
      if (this.typeFilter !== 'ALL' && t.transactionType !== this.typeFilter) return false;

      // Amount filter
      if (this.minAmount !== null && t.amount < this.minAmount) return false;
      if (this.maxAmount !== null && t.amount > this.maxAmount) return false;

      return true;
    });

    // Apply sorting after filtering
    this.applySorting();
  }

  // ========== EXPORT HELPERS ==========

  private getExportData() {
    return this.filteredTransactions.map(t => ({
      'Reference': t.referenceNumber,
      'Date': this.formatDate(t.createdAt),
      'Type': t.transactionType,
      'Amount': (t.transactionType === 'WITHDRAWAL' || t.transactionType === 'TRANSFER' ? '-' : '+') + t.amount.toFixed(2),
      'Balance After': t.balanceAfter.toFixed(2),
      'Description': t.description || '',
      'Target Account': t.targetAccount || ''
    }));
  }

  private formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
           d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  }

  private getFileName(): string {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    return `FinEdge_Statement_${this.accountNumber || 'Account'}_${dateStr}`;
  }

  private getRangeLabel(): string {
    switch (this.activeRange) {
      case '7d': return 'Last 7 Days';
      case '30d': return 'Last 30 Days';
      case '1y': return 'Last 1 Year';
      case 'custom': return `${this.customFrom || '...'} to ${this.customTo || '...'}`;
      default: return 'All Transactions';
    }
  }

  private downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ========== CSV EXPORT ==========

  exportCSV() {
    const data = this.getExportData();
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(h => {
        const val = (row as any)[h];
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(','))
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    this.downloadBlob(blob, this.getFileName() + '.csv');
  }

  // ========== EXCEL EXPORT ==========

  exportExcel() {
    import('xlsx').then(XLSX => {
      const data = this.getExportData();
      if (data.length === 0) return;

      const ws = XLSX.utils.json_to_sheet(data);

      // Set column widths
      ws['!cols'] = [
        { wch: 20 }, // Reference
        { wch: 22 }, // Date
        { wch: 16 }, // Type
        { wch: 14 }, // Amount
        { wch: 14 }, // Balance After
        { wch: 30 }, // Description
        { wch: 18 }, // Target Account
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Statement');

      const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      this.downloadBlob(blob, this.getFileName() + '.xlsx');
    });
  }

  // ========== PDF EXPORT ==========

  exportPDF() {
    const doc = new jsPDF('landscape', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header background
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 36, 'F');

    // Bank name
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('FinEdge Banking', 14, 16);

    // Subtitle
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Account Statement', 14, 24);

    // Account info on right
    doc.setFontSize(9);
    doc.text('Account: ' + this.accountNumber, pageWidth - 14, 14, { align: 'right' });
    doc.text('Name: ' + this.customerName, pageWidth - 14, 20, { align: 'right' });
    doc.text('Period: ' + this.getRangeLabel(), pageWidth - 14, 26, { align: 'right' });
    doc.text('Generated: ' + new Date().toLocaleDateString('en-IN'), pageWidth - 14, 32, { align: 'right' });

    // Table data
    const headers = [['Reference', 'Date & Time', 'Type', 'Amount (Rs)', 'Balance (Rs)', 'Description']];
    const rows = this.filteredTransactions.map(t => [
      t.referenceNumber,
      this.formatDate(t.createdAt),
      t.transactionType,
      (t.transactionType === 'WITHDRAWAL' || t.transactionType === 'TRANSFER' ? '-' : '+') + Number(t.amount).toFixed(2),
      Number(t.balanceAfter).toFixed(2),
      t.description || '-'
    ]);

    autoTable(doc, {
      head: headers,
      body: rows,
      startY: 42,
      theme: 'grid',
      styles: {
        fontSize: 8,
        cellPadding: 3,
        lineColor: [220, 220, 220],
        lineWidth: 0.3,
      },
      headStyles: {
        fillColor: [30, 64, 175],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 42, font: 'courier' },
        1: { cellWidth: 40 },
        2: { cellWidth: 28 },
        3: { cellWidth: 28, halign: 'right' },
        4: { cellWidth: 28, halign: 'right' },
        5: { cellWidth: 'auto' },
      },
      didParseCell: (data: any) => {
        if (data.column.index === 3 && data.section === 'body') {
          const val = data.cell.raw as string;
          if (val.startsWith('-')) {
            data.cell.styles.textColor = [220, 38, 38];
          } else {
            data.cell.styles.textColor = [22, 163, 74];
          }
          data.cell.styles.fontStyle = 'bold';
        }
      },
      margin: { top: 42, left: 14, right: 14 },
    });

    // Footer on every page
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      const pageH = doc.internal.pageSize.getHeight();
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text('This is a system-generated statement from FinEdge Banking.', 14, pageH - 8);
      doc.text('Page ' + i + ' of ' + pageCount, pageWidth - 14, pageH - 8, { align: 'right' });
    }

    doc.save(this.getFileName() + '.pdf');
  }
}
