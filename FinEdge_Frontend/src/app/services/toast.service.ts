import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;
  toasts$ = new Subject<Toast>();
  dismiss$ = new Subject<number>();

  show(message: string, type: Toast['type'] = 'info', duration = 4000) {
    const id = ++this.counter;
    this.toasts$.next({ id, message, type, duration });
    if (duration > 0) {
      setTimeout(() => this.dismiss(id), duration);
    }
    return id;
  }

  success(message: string, duration = 4000) { return this.show(message, 'success', duration); }
  error(message: string, duration = 5000) { return this.show(message, 'error', duration); }
  info(message: string, duration = 4000) { return this.show(message, 'info', duration); }
  warning(message: string, duration = 4500) { return this.show(message, 'warning', duration); }

  dismiss(id: number) { this.dismiss$.next(id); }
}
