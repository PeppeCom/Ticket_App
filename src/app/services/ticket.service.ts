import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../components/environment/environment.component';

// Interfaccia per la risposta API del TicketsController
export interface TicketApiResponse {
  id: number;
  oggetto: string;
  descrizione: string;
  dataCreazione: string;
  stato: string;
  nomeUtenteCreatore: string;
  categoria: string;
  nomePC: string;
  recapitoTelefonico: string;
  aziendaUtenteCreatore: string;
}

// Interfaccia per il modello Ticket usato nel frontend
export interface Ticket {
  Id: number;
  User: string;
  Oggetto: string;
  Categoria: string;
  Stato: string;
  Descrizione: string;
  NomePC: string;
  RecapitoTelefonico: string;
  DataCreazione: string;
  AziendaUtenteCreatore: string;
}

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private apiUrl = `${environment.apiUrl}/api/tickets`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    //console.log('Token inviato:', token);  //debug per verificare che il token fosse preso correttamente
    if (!token) {
      console.warn('Token non trovato, richiesta potrebbe fallire');
    }
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }

  getTickets(): Observable<Ticket[]> {
    return this.http
      .get<TicketApiResponse[]>(this.apiUrl, { headers: this.getHeaders() })
      .pipe(
        tap((response) => {
          console.log('Risposta backend: ', response); //controllo per vedere cosa restituisce il backend
        }),
        map((apiTickets: TicketApiResponse[]) =>
          apiTickets.map((apiTicket) => ({
            Id: apiTicket.id,
            User: apiTicket.nomeUtenteCreatore,
            Oggetto: apiTicket.oggetto,
            Categoria: apiTicket.categoria,
            Stato: apiTicket.stato,
            Descrizione: apiTicket.descrizione,
            NomePC: apiTicket.nomePC || '',
            RecapitoTelefonico: apiTicket.recapitoTelefonico || '',
            AziendaUtenteCreatore: apiTicket.aziendaUtenteCreatore,
            DataCreazione: new Date(apiTicket.dataCreazione).toLocaleDateString(
              'it-IT'
            ),
          }))
        ),
        catchError((error) => {
          console.error('Errore nel recupero dei ticket:', error);
          throw new Error('Impossibile caricare i ticket. Riprova più tardi.');
        })
      );
  }

  //Get singolo ticket per id
  getTicketById(id: number): Observable<Ticket> {
    return this.http
      .get<TicketApiResponse>(`${this.apiUrl}/${id}`, {
        headers: this.getHeaders(),
      })
      .pipe(
        tap((response) => {
          console.log('Risposta backend singolo ticket: ', response); //debug per vedere cosa restituisce il backend
        }),
        map((apiTicket: TicketApiResponse) => ({
          Id: apiTicket.id,
          User: apiTicket.nomeUtenteCreatore || '',
          Oggetto: apiTicket.oggetto,
          Categoria: apiTicket.categoria,
          Stato: apiTicket.stato,
          Descrizione: apiTicket.descrizione,
          NomePC: apiTicket.nomePC || '',
          RecapitoTelefonico: apiTicket.recapitoTelefonico || '',
          AziendaUtenteCreatore: apiTicket.aziendaUtenteCreatore,
          DataCreazione: apiTicket.dataCreazione,
        })),
        catchError((error) => {
          console.error('Errore nel recupero del ticket:', error);
          throw new Error('Impossibile caricare il ticket. Riprova più tardi.');
        })
      );
  }

  createTicket(ticketData: {
    Oggetto: string | undefined;
    Descrizione: string | undefined;
    Categoria: string | undefined;
    NomePC?: string;
    RecapitoTelefonico?: string;
  }): Observable<any> {
    const payload = {
      Oggetto: ticketData.Oggetto,
      Descrizione: ticketData.Descrizione,
      IdCategoria: this.mapCategoryToId(ticketData.Categoria),
      NomePC: ticketData.NomePC,
      RecapitoTelefonico: ticketData.RecapitoTelefonico,
    };
    return this.http
      .post(this.apiUrl, payload, { headers: this.getHeaders() })
      .pipe(
        catchError((error) => {
          console.error('Errore nella creazione del ticket:', error);
          throw error;
        })
      );
  }

  updateTicket(
    id: number,
    updateData: { state: string; category?: string }
  ): Observable<any> {
    const payload = {
      Stato: updateData.state,
      IdCategoria: updateData.category
        ? this.mapCategoryToId(updateData.category)
        : undefined,
    };
    return this.http
      .put(`${this.apiUrl}/${id}`, payload, { headers: this.getHeaders() })
      .pipe(
        catchError((error) => {
          console.error("Errore nell'aggiornamento del ticket:", error);
          throw new Error('Impossibile aggiornare il ticket.');
        })
      );
  }

  // Mappa il nome della categoria al suo ID (personalizza con i tuoi dati)
  public mapCategoryToId(category: string | undefined): number {
    const categoryMapping: { [key: string]: number } = {
      'Assistenza hardware e software': 1,
      'Assistenza AS400': 2,
      'Assistenza quickpos': 3,
      'Assistenza quicktrack': 4,
      'Assistenza quicksales': 5,
      'Assistenza B2B': 6,
      'Sviluppo software': 7,
      'Permessi e Autorizzazioni': 8,
      'Acquisto materiali': 9,
      'Noleggio PC': 10,
      'Assistenza Filemaker': 11,
      'Assistenza SAP': 12,
      // Aggiungi altre categorie dal tuo database
    };
    return categoryMapping[category || ''];
  }
}
