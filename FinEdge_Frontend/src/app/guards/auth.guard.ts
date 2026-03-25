import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    // Check if logged in and token is still valid
    if (!auth.isLoggedIn()) {
        if (auth.getToken()) {
            // Token exists but expired
            auth.sessionExpiredLogout();
        } else {
            router.navigate(['/login']);
        }
        return false;
    }

    // Check JWT token expiry
    if (auth.isTokenExpired()) {
        auth.sessionExpiredLogout();
        return false;
    }

    // Force password change on first login
    const user = auth.getUser();
    if (user?.firstLogin && !state.url.includes('change-password')) {
        router.navigate(['/change-password']);
        return false;
    }

    const requiredRoles = route.data?.['roles'] as string[];
    if (requiredRoles && !requiredRoles.includes(auth.getRole())) {
        const role = auth.getRole();
        if (role === 'MANAGER') router.navigate(['/manager']);
        else if (role === 'EMPLOYEE') router.navigate(['/employee']);
        else if (role === 'CUSTOMER') router.navigate(['/customer']);
        return false;
    }

    return true;
};
