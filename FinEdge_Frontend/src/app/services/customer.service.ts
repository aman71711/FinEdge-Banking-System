import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CustomerService {
    private apiUrl = 'http://localhost:8765/api/customers';

    constructor(private http: HttpClient) { }

    create(customer: any, createdBy: string): Observable<any> {
        return this.http.post(`${this.apiUrl}?createdBy=${createdBy}`, customer);
    }
    getAll(): Observable<any> { return this.http.get(this.apiUrl); }
    getByCif(cif: string): Observable<any> { return this.http.get(`${this.apiUrl}/${cif}`); }
    getProfile(cif: string): Observable<any> { return this.http.get(`${this.apiUrl}/${cif}/profile`); }
    search(query: string): Observable<any> { return this.http.get(`${this.apiUrl}/search?query=${query}`); }
    getByEmployee(empId: string): Observable<any> { return this.http.get(`${this.apiUrl}/by-employee/${empId}`); }
    update(cif: string, customer: any): Observable<any> { return this.http.put(`${this.apiUrl}/${cif}`, customer); }
    updateProfile(cif: string, customer: any): Observable<any> { return this.http.put(`${this.apiUrl}/${cif}/profile`, customer); }
    toggleStatus(cif: string): Observable<any> { return this.http.put(`${this.apiUrl}/${cif}/status`, {}); }
    resetPassword(cif: string): Observable<any> { return this.http.put(`${this.apiUrl}/${cif}/reset-password`, {}); }
    delete(cif: string): Observable<any> { return this.http.delete(`${this.apiUrl}/${cif}`); }
    getStats(): Observable<any> { return this.http.get(`${this.apiUrl}/stats`); }
    getStatsByEmployee(empId: string): Observable<any> { return this.http.get(`${this.apiUrl}/stats/${empId}`); }
}
