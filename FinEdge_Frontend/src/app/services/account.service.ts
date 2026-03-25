import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountService {
    private apiUrl = 'http://localhost:8765/api/account';

    constructor(private http: HttpClient) { }

    getBalance(cifNumber: string): Observable<any> { return this.http.get(`${this.apiUrl}/balance/${cifNumber}`); }
    deposit(body: any): Observable<any> { return this.http.post(`${this.apiUrl}/deposit`, body); }
    withdraw(body: any): Observable<any> { return this.http.post(`${this.apiUrl}/withdraw`, body); }
    transfer(body: any): Observable<any> { return this.http.post(`${this.apiUrl}/transfer`, body); }
    getTransactions(cifNumber: string): Observable<any> { return this.http.get(`${this.apiUrl}/transactions/${cifNumber}`); }
    getAllTransactions(): Observable<any> { return this.http.get(`${this.apiUrl}/transactions`); }
}
