import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChangePasswordService {

  constructor() { }

  private http = inject(HttpClient);

  // private API_URL = 'https://reclutador-qa.partnerdavinci.com/api/v1';
  private API_URL = 'http://localhost:3000';

  sendEmail(email: string): Observable<void> {
    return this.http.get<void>(`${this.API_URL}/users/000zlmmozwUpHNvWGyp117vyXJ11`);
  }

  sendDocument(document: string): Observable<void> {
    return this.http.get<void>(`${this.API_URL}/users/000zlmmozwUpHNvWGyp117vyXJ11`);
  }

  verifyCode(code: string): Observable<void> {
    return this.http.get<void>(`${this.API_URL}/users/000zlmmozwUpHNvWGyp117vyXJ11`);
  }

  changePassword(password: string): Observable<void> {
    return this.http.get<void>(` ${this.API_URL}/users/000zlmmozwUpHNvWGyp117vyXJ11`);
  }

}
