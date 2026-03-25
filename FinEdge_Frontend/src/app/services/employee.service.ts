import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
    private apiUrl = 'http://localhost:8765/api/employees';

    constructor(private http: HttpClient) { }

    create(employee: any): Observable<any> { return this.http.post(this.apiUrl, employee); }
    getAll(): Observable<any> { return this.http.get(this.apiUrl); }
    getById(id: string): Observable<any> { return this.http.get(`${this.apiUrl}/${id}`); }
    update(id: string, employee: any): Observable<any> { return this.http.put(`${this.apiUrl}/${id}`, employee); }
    toggleStatus(id: string): Observable<any> { return this.http.put(`${this.apiUrl}/${id}/status`, {}); }
    resetPassword(id: string): Observable<any> { return this.http.put(`${this.apiUrl}/${id}/reset-password`, {}); }
    delete(id: string): Observable<any> { return this.http.delete(`${this.apiUrl}/${id}`); }
    getStats(): Observable<any> { return this.http.get(`${this.apiUrl}/stats`); }
}
