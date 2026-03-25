import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const token = localStorage.getItem('bms_token');

  // Skip adding token for public auth endpoints only
  const publicEndpoints = ['/login', '/forgot-password', '/verify-otp', '/transaction-otp'];
  const isPublicAuthEndpoint = req.url.includes('/api/auth/') && 
                               publicEndpoints.some(endpoint => req.url.includes(endpoint));

  if (token && !isPublicAuthEndpoint) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 || (error.status === 403 && auth.isTokenExpired())) {
        // Session is invalid/expired — clear session and redirect
        const currentUrl = router.url;
        if (!currentUrl.includes('/login') && !currentUrl.includes('/forgot-password')) {
          localStorage.removeItem('bms_token');
          localStorage.removeItem('bms_user');
          router.navigate(['/login'], { queryParams: { sessionExpired: 'true' } });
        }
      }
      return throwError(() => error);
    })
  );
};
