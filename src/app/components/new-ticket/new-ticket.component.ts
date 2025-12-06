import { Component, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Ticket, TicketService } from '../../services/ticket.service';

@Component({
  selector: 'app-new-ticket',
  standalone: true,
  templateUrl: './new-ticket.component.html',
  styleUrls: ['./new-ticket.component.css'],
  imports: [ReactiveFormsModule],
})
export class NewTicketComponent {
  ticket_NomePC: string = '';
  ticketDate = new Date().toLocaleDateString();

  form = new FormGroup({
    categoria: new FormControl('', Validators.required), //apri sql e inserisci in html tutte le categorie di ticket salvate nel db
    oggetto: new FormControl('', Validators.required),
    descrizione: new FormControl('', Validators.required),
    telefono: new FormControl('', Validators.required),
    nomePC: new FormControl('', Validators.required),
    allegato: new FormControl(''),
  });

  userRole: 'utente' | 'tecnico' = 'utente';

  constructor(private router: Router, private ticketService: TicketService) {}

  //torna alla dashboard
  tornaAllaDashboard() {
    if (this.userRole === 'utente') {
      this.router.navigate(['/utente']);
    } else {
      this.router.navigate(['/tecnico']);
    }
    console.log('Premuto tasto torna alla dashboard');
  }

  //invia il ticket
  inviaTicket() {
    try {
      if (this.form.valid) {
        const formValue = this.form.value;

        const payload = {
          Oggetto: formValue.oggetto || undefined,
          Descrizione: formValue.descrizione || undefined,
          Categoria: formValue.categoria || undefined,
          NomePC: formValue.nomePC || undefined,
          RecapitoTelefonico: formValue.telefono || undefined,
        };

        console.log('Payload inviato al service:', payload); //debug per valutare cosa viene inviato

        this.ticketService.createTicket(payload).subscribe({
          next: (res) => console.log('Ticket creato', res),
          error: (err) => console.error('Errore:', err),
        });
        alert('Ticket inviato con successo!');
        this.router.navigate(['/dashboard']);
      } else {
        alert('Compila tutti i campi obbligatori.');
      }
    } catch (error) {
      console.log(error);
    }
  }
}
