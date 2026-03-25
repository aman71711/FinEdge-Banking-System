import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let t of toasts" class="toast-item" [ngClass]="'toast-' + t.type" [class.toast-exit]="t.exiting">
        <div class="toast-icon">
          <svg *ngIf="t.type==='success'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          <svg *ngIf="t.type==='error'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          <svg *ngIf="t.type==='info'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <svg *ngIf="t.type==='warning'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        </div>
        <span class="toast-message">{{t.message}}</span>
        <button class="toast-close" (click)="dismiss(t.id)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <div class="toast-progress" [style.animation-duration]="t.duration + 'ms'"></div>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
      max-width: 420px;
      width: calc(100vw - 40px);
    }
    .toast-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 16px;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06);
      pointer-events: all;
      animation: toastIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      position: relative;
      overflow: hidden;
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255,255,255,0.1);
    }
    .toast-exit {
      animation: toastOut 0.3s cubic-bezier(0.4, 0, 1, 1) forwards;
    }
    @keyframes toastIn {
      from { opacity: 0; transform: translateX(80px) scale(0.95); }
      to { opacity: 1; transform: translateX(0) scale(1); }
    }
    @keyframes toastOut {
      from { opacity: 1; transform: translateX(0) scale(1); }
      to { opacity: 0; transform: translateX(80px) scale(0.95); }
    }
    .toast-success {
      background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
      color: #065f46;
      border-color: rgba(16,185,129,0.2);
    }
    .toast-error {
      background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
      color: #991b1b;
      border-color: rgba(239,68,68,0.2);
    }
    .toast-info {
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      color: #1e40af;
      border-color: rgba(59,130,246,0.2);
    }
    .toast-warning {
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      color: #92400e;
      border-color: rgba(245,158,11,0.2);
    }

    .toast-icon {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: rgba(255,255,255,0.5);
    }
    .toast-success .toast-icon { color: #10b981; }
    .toast-error .toast-icon { color: #ef4444; }
    .toast-info .toast-icon { color: #3b82f6; }
    .toast-warning .toast-icon { color: #f59e0b; }

    .toast-message {
      flex: 1;
      font-size: 13.5px;
      font-weight: 500;
      line-height: 1.4;
    }
    .toast-close {
      flex-shrink: 0;
      background: none;
      border: none;
      color: inherit;
      opacity: 0.5;
      cursor: pointer;
      padding: 4px;
      border-radius: 6px;
      transition: all 0.2s;
    }
    .toast-close:hover { opacity: 1; background: rgba(0,0,0,0.05); }

    .toast-progress {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 3px;
      border-radius: 0 0 12px 12px;
      animation: progressShrink linear forwards;
    }
    .toast-success .toast-progress { background: #10b981; }
    .toast-error .toast-progress { background: #ef4444; }
    .toast-info .toast-progress { background: #3b82f6; }
    .toast-warning .toast-progress { background: #f59e0b; }

    @keyframes progressShrink {
      from { width: 100%; }
      to { width: 0%; }
    }

    @media (max-width: 480px) {
      .toast-container { top: 12px; right: 12px; width: calc(100vw - 24px); }
    }
  `]
})
export class ToastComponent implements OnInit, OnDestroy {
  toasts: (Toast & { exiting?: boolean })[] = [];
  private subs: Subscription[] = [];

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    this.subs.push(
      this.toastService.toasts$.subscribe(toast => {
        this.toasts.push(toast);
      }),
      this.toastService.dismiss$.subscribe(id => {
        this.dismiss(id);
      })
    );
  }

  dismiss(id: number) {
    const toast = this.toasts.find(t => t.id === id);
    if (toast && !toast.exiting) {
      toast.exiting = true;
      setTimeout(() => {
        this.toasts = this.toasts.filter(t => t.id !== id);
      }, 300);
    }
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }
}
