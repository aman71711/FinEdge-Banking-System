import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LoginComponent } from './components/login/login.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { ManagerDashboardComponent } from './components/manager-dashboard/manager-dashboard.component';
import { EmployeeListComponent } from './components/employee-list/employee-list.component';
import { CustomerListComponent } from './components/customer-list/customer-list.component';
import { CustomerFormComponent } from './components/customer-form/customer-form.component';
import { EmployeeDashboardComponent } from './components/employee-dashboard/employee-dashboard.component';
import { CustomerDashboardComponent } from './components/customer-dashboard/customer-dashboard.component';
import { DepositComponent } from './components/deposit/deposit.component';
import { WithdrawComponent } from './components/withdraw/withdraw.component';
import { TransferComponent } from './components/transfer/transfer.component';
import { TransactionsComponent } from './components/transactions/transactions.component';
import { ProfileComponent } from './components/profile/profile.component';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'change-password', component: ChangePasswordComponent, canActivate: [authGuard] },
    { path: 'forgot-password', component: ForgotPasswordComponent },

    // Manager routes
    { path: 'manager', component: ManagerDashboardComponent, canActivate: [authGuard], data: { roles: ['MANAGER'] } },
    { path: 'manager/employees', component: EmployeeListComponent, canActivate: [authGuard], data: { roles: ['MANAGER'] } },
    { path: 'manager/customers', component: CustomerListComponent, canActivate: [authGuard], data: { roles: ['MANAGER'] } },
    { path: 'manager/customers/add', component: CustomerFormComponent, canActivate: [authGuard], data: { roles: ['MANAGER'] } },
    { path: 'manager/customers/edit/:cif', component: CustomerFormComponent, canActivate: [authGuard], data: { roles: ['MANAGER'] } },

    // Employee routes
    { path: 'employee', component: EmployeeDashboardComponent, canActivate: [authGuard], data: { roles: ['EMPLOYEE'] } },
    { path: 'employee/customers', component: CustomerListComponent, canActivate: [authGuard], data: { roles: ['EMPLOYEE'] } },
    { path: 'employee/customers/add', component: CustomerFormComponent, canActivate: [authGuard], data: { roles: ['EMPLOYEE'] } },
    { path: 'employee/customers/edit/:cif', component: CustomerFormComponent, canActivate: [authGuard], data: { roles: ['EMPLOYEE'] } },

    // Customer routes
    { path: 'customer', component: CustomerDashboardComponent, canActivate: [authGuard], data: { roles: ['CUSTOMER'] } },
    { path: 'customer/deposit', component: DepositComponent, canActivate: [authGuard], data: { roles: ['CUSTOMER'] } },
    { path: 'customer/withdraw', component: WithdrawComponent, canActivate: [authGuard], data: { roles: ['CUSTOMER'] } },
    { path: 'customer/transfer', component: TransferComponent, canActivate: [authGuard], data: { roles: ['CUSTOMER'] } },
    { path: 'customer/transactions', component: TransactionsComponent, canActivate: [authGuard], data: { roles: ['CUSTOMER'] } },
    { path: 'customer/profile', component: ProfileComponent, canActivate: [authGuard], data: { roles: ['CUSTOMER'] } },

    { path: '**', redirectTo: '/login' }
];
