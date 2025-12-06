import { Component, signal, OnInit } from '@angular/core';
import {
  ReactiveFormsModule,
  FormControl,
  FormGroup,
  Validators,
  Form,
  FormBuilder,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Ticket, TicketService } from '../../services/ticket.service';
@Component({
  selector: 'app-info-ticket',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './info-ticket.component.html',
  styleUrl: './info-ticket.component.css',
})
export class InfoTicketComponent implements OnInit {
  id: string | null = null;
  form: FormGroup = new FormGroup({});
  ticketDate: string = '';
  ticket: Ticket | null = null;
  nomeUtente: string | null = null;
  isLoading = true;
  isTecnico = false;
  errorMessage = '';

  readonly categorieOptions = [
    'Assistenza hardware e software',
    'Assistenza AS400',
    'Assistenza quickpos',
    'Assistenza quicktrack',
    'Assistenza quicksales',
    'Assistenza B2B',
    'Sviluppo software',
    'Permessi e Autorizzazioni',
    'Acquisto materiali',
    'Noleggio PC',
    'Assistenza Filemaker',
    'Assistenza SAP',
  ];

  readonly statiOptions = ['Aperto', 'In Lavorazione', 'Chiuso'];

  userRole: 'utente' | 'tecnico' | null = null;
  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private ticketService: TicketService,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      categoria: [''],
      oggetto: [{ value: '', disabled: true }],
      descrizione: [{ value: '', disabled: true }],
      telefono: [{ value: '', disabled: true }],
      nomePC: [{ value: '', disabled: true }],
      stato: [{ value: '', disabled: true }],
    });
  }
  ngOnInit(): void {
    this.checkUserRole();

    this.caricaDettagliTicket();
  }

  private checkUserRole(): void {
    const userRole = this.authService.getRuolo();
    this.isTecnico = userRole === 'Tecnico';
    console.log('Ruolo utente:', userRole);
    console.log(this.isTecnico);

    if (this.isTecnico) {
      this.form.get('categoria')?.enable();
      this.form.get('stato')?.enable();
    } else {
      this.form.get('categoria')?.disable();
      this.form.get('stato')?.disable();
    }
  }

  //torna alla dashboard
  tornaAllaDashboard() {
    if (this.userRole === 'utente') {
      this.router.navigate(['/utente']);
    } else {
      this.router.navigate(['/tecnico']);
    }
    console.log('Premuto tasto torna alla dashboard');
  }

  //caroica i dettagli del ticket
  caricaDettagliTicket(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.ticketService.getTicketById(+this.id).subscribe({
        next: (ticket: Ticket) => {
          console.log('Ticket caricato:', ticket);
          this.ticket = ticket;
          this.ticketDate = ticket.DataCreazione;
          this.nomeUtente = ticket.User;

          this.form.patchValue({
            categoria: ticket.Categoria,
            oggetto: ticket.Oggetto,
            descrizione: ticket.Descrizione,
            telefono: ticket.RecapitoTelefonico,
            nomePC: ticket.NomePC,
            stato: ticket.Stato,
          });
          this.isLoading = false;
        },
        error: (error: any) => {
          console.error('Errore nel caricamento del ticket:', error);
          this.errorMessage =
            'Errore nel caricamento del ticket. Riprova più tardi.';
          this.isLoading = false;
        },
      });
    } else {
      this.errorMessage = 'ID del ticket non fornito.';
      this.isLoading = false;
    }
  }

  //modifica il ticket
  ModificaTicket() {
    if (!this.id) {
      this.errorMessage = 'ID del ticket non disponibile.';
      return;
    }
    const updateData: { state: string; category?: string } = {
      state: this.form.get('stato')?.value || this.ticket?.Stato,
    };
    const categoriaValue = this.form.get('categoria')?.value;
    if (categoriaValue) {
      updateData.category = categoriaValue;
    }
    if (!this.ticket) {
      this.errorMessage = 'Ticket non disponibile.';
      return;
    }
    this.ticketService.updateTicket(this.ticket.Id, updateData).subscribe({
      next: () => {
        console.log('Ticket aggiornato con successo');
        alert('Ticket aggiornato con successo');
      },
      error: (err) => {
        console.error("Errore durante l'aggiornamento del ticket:", err);
        this.errorMessage =
          "Errore durante l'aggiornamento del ticket. Riprova più tardi.";
        alert(
          "Errore durante l'aggiornamento del ticket. Riprova più tardi." +
            this.errorMessage
        );
      },
    });
  }
}
