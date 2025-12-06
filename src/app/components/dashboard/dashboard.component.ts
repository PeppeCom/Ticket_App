import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TicketService } from '../../services/ticket.service';
import { Ticket } from '../../services/ticket.service';
import { HttpClientModule } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  selectedCompanies: string[] = [];
  searchId: string = '';
  searchUser: string = '';
  searchSubject: string = '';

  ticketStatuses = [
    { name: 'Tutti', apiValue: null, color: 'secondary', count: 0 },
    { name: 'Aperti', apiValue: 'Aperto', color: 'success', count: 0 },
    {
      name: 'In lavorazione',
      apiValue: 'In lavorazione',
      color: 'warning',
      count: 0,
    },
    { name: 'Sospesi', apiValue: 'Sospeso', color: 'danger', count: 0 },
    { name: 'Chiusi', apiValue: 'Chiuso', color: 'dark', count: 0 },
  ];
  selectedStatus: string = 'Aperti';

  companies = [
    'Alfieri',
    'AssoSicurezza',
    'Megawatt',
    'Elettrolazio',
    'Cameg',
    'CET',
    'Elettrocampania',
    'Electra',
    'Elettroforniture',
    'SGGM',
  ];

  tickets: Ticket[] = [];
  userRole: string | null = null;
  azienda: string | null = null;
  isLoading = false;
  errorMessage: string | null = null; // Per errori API

  sortField: 'ticketNumber' | 'creationDate' = 'creationDate';
  sortDirection: 'asc' | 'desc' = 'asc'; // <- deve essere solo stringa 'asc' o 'desc'
  categories: { id: number; name: string }[] = [];

  constructor(
    private router: Router,
    private authService: AuthService,
    private ticketService: TicketService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.userRole = this.authService.getRuolo(); //mi prendo subito ruolo e azienda dell'utente loggato
    this.azienda = this.authService.getAzienda();

    console.log('userRole:', this.userRole, 'azienda:', this.azienda); //debug verifica

    const unauthorized = this.route.snapshot.queryParamMap.get('unauthorized');
    if (unauthorized === 'true') {
      this.errorMessage = 'Sessione scaduta. Effetturare nuovamente il login.';
    }

    if (!this.userRole || !this.authService.isAuthenticated()) {
      console.warn('Utente non autenticato, reindirizzamento al login');
      this.router.navigate(['login', { queryParams: { unauthorized: true } }]);
      return;
    }
    this.loadTickets();
  }

  loadTickets() {
    this.isLoading = true;
    this.errorMessage = null;
    this.ticketService.getTickets().subscribe({
      next: (tickets) => {
        console.log(tickets); //debug verifica cosa ho ricevuto da backend

        this.tickets = tickets;

        this.updateCounts();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.message || 'Errore nel caricamento dei ticket. Riprova.';
        this.tickets = [];
        this.updateCounts();
        this.isLoading = false;
        console.error('Errore caricamento ticket:', error);
      },
    });
  }

  updateCounts() {
    this.ticketStatuses.forEach((status) => {
      if (status.name === 'Tutti') {
        status.count = this.tickets.length;
      } else {
        status.count = this.tickets.filter(
          (t) =>
            t.Stato && t.Stato.toLowerCase() === status.apiValue?.toLowerCase()
        ).length;
      }
    });
  }

  toggleCompany(company: string) {
    console.log(company); //stampa di debug
    const index = this.selectedCompanies.indexOf(company);
    if (index > -1) {
      this.selectedCompanies.splice(index, 1);
    } else {
      this.selectedCompanies.push(company);
    }
  }

  filterTickets(): Ticket[] {
    return this.tickets.filter((ticket) => {
      const currentStatus = this.ticketStatuses.find(
        (s) => s.name === this.selectedStatus
      );

      const byStatus =
        !currentStatus?.apiValue ||
        (ticket.Stato &&
          ticket.Stato.toLowerCase() === currentStatus.apiValue.toLowerCase());

      const ticketCompany = (ticket.AziendaUtenteCreatore || '').toString();
      const isTecnico = this.userRole?.toLowerCase() === 'tecnico';
      const haiSeleziionatoAziende = this.selectedCompanies.length > 0;

      const byCompany =
        isTecnico && haiSeleziionatoAziende
          ? this.selectedCompanies.map((s) => s).includes(ticketCompany)
          : true;

      const byId =
        !this.searchId || ticket.Id.toString().includes(this.searchId);
      const byUser =
        !this.searchUser ||
        ticket.User.toLowerCase().includes(this.searchUser.toLowerCase());
      const bySubject =
        !this.searchSubject ||
        ticket.Oggetto.toLowerCase().includes(this.searchSubject.toLowerCase());
      return byStatus && byCompany && byId && byUser && bySubject;
    });
  }

  goToNewTicket() {
    this.router.navigate(['/new']);
  }

  openNotes(ticketId: number) {
    console.log('Apri note per ticket', ticketId);
  }

  openInternalNotes(ticketId: number) {
    console.log('Apri note interne per ticket', ticketId);
  }

  openAttachments(ticketId: number) {
    console.log('Apri allegati per ticket', ticketId);
  }

  openTicket(ticketId: number) {
    console.log('Vai al dettaglio ticket', ticketId);
    var id = ticketId;
    this.router.navigate(['/ticket', id]);
  }

  onImgError(event: any) {
    event.target.src = 'assets/default-logo.png'; // Immagine di fallback
  }

  //Funzione ordinamento ticketNumber oppure creationDate
  sortBy(field: 'ticketNumber' | 'creationDate') {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.tickets.sort((a, b) => {
      let valA: number, valB: number;

      if (field === 'ticketNumber') {
        valA = a.Id;
        valB = b.Id;
      } else {
        console.log(a.DataCreazione); //debug
        valA = new Date(a.DataCreazione).getTime(); // 09/11/25 ritorno tipologia stringa/data
        valB = new Date(b.DataCreazione).getTime();

        if (field === 'creationDate') {
          const [dayA, monthA, yearA] =
            a.DataCreazione.split(/[\/\-]/).map(Number);
          const [dayB, monthB, yearB] =
            b.DataCreazione.split(/[\/\-]/).map(Number);
          valA = new Date(yearA, monthA - 1, dayA).getTime();
          valB = new Date(yearB, monthB - 1, dayB).getTime();
        }
      }

      if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }
}
