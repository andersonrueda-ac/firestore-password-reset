import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChangePasswordService {

  constructor() { }

  private http = inject(HttpClient);

  private API_URL = 'https://api-password-recovery-reclutador-989038948868.us-east1.run.app';
  // private API_URL = 'http://localhost:3000';

  getUserByEmail(email: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/users/email/${email}`);
  }

  getUserByDocument(documentNumber: string, documentType: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/users/document/${documentNumber}/${documentType}`);
  }

  generateOtp(data: { email?: string, documentNumber?: string, documentType?: string, userName?: string }): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/otps/generate`, data);
  }

  validateOtp(data: { email?: string, documentNumber?: string, documentType?: string, token: string }): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/otps/validate`, data);
  }

  updatePassword(email: string, newPassword: string): Observable<any> {
    return this.http.patch<any>(`${this.API_URL}/users/update-password`, { email, newPassword });
  }
}

