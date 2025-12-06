// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../components/environment/environment.component';

interface AuthData {
  token: string | null;
  ruolo: string | null;
  azienda: string | null;
  nomeUtente?: string | null;
  idAzienda: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  getNomeUtente(): string | null {
    return this.authSubject.value.nomeUtente || null;
  }
  private authSubject = new BehaviorSubject<AuthData>({
    token: null,
    ruolo: null,
    azienda: null,
    idAzienda: null,
    nomeUtente: null,
  });

  auth$ = this.authSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadFromStorage(); // Carica al costruttore
  }

  // Carica da localStorage all'avvio
  private loadFromStorage() {
    const saved = localStorage.getItem('authData');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.authSubject.next(data);
        console.log('AuthService: dati caricati da localStorage', data);
      } catch (e) {
        console.error('Errore lettura localStorage', e);
        localStorage.removeItem('authData');
      }
    }
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http
      .post(`${environment.apiUrl}/api/auth/login`, credentials)
      .pipe(
        tap((response: any) => {
          console.log('Risposta login API:', response); // DEBUG

          const authData: AuthData = {
            token: response.Token || response.token,
            ruolo: response.Ruolo || response.ruolo,
            azienda: response.Azienda || response.azienda,
            idAzienda: response.IdAzienda || response.idAzienda,
            nomeUtente: response.utente || response.utente,
          };

          console.log('Salvando in AuthService:', authData); // DEBUG

          this.authSubject.next(authData);
          localStorage.setItem('authData', JSON.stringify(authData)); // Persistenza
        })
      );
  }

  getToken(): string | null {
    return this.authSubject.value.token;
  }

  getRuolo(): string | null {
    return this.authSubject.value.ruolo;
  }

  getAzienda(): string | null {
    return this.authSubject.value.azienda;
  }

  getIdAzienda(): number | null {
    return this.authSubject.value.idAzienda;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    console.log('isAuthenticated? Token:', token ? 'SÌ' : 'NO');
    return !!token;
  }

  logout() {
    this.authSubject.next({
      token: null,
      ruolo: null,
      azienda: null,
      idAzienda: null,
    });
    localStorage.removeItem('authData');
    console.log('Logout eseguito');
  }
}
