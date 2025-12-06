import { Component, OnInit } from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
  ValidatorFn,
  AbstractControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environment/environment.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  toggleForm = false;
  isLoading = false; //stato per il caricamento
  errorMessage: string | null = null; //Messaggio di errore

  //Form di Login
  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(4),
    ]),
    showPassword: new FormControl(false),
  });

  // Form di registrazione
  signupForm = new FormGroup(
    {
      nome: new FormControl('', [Validators.required]),
      cognome: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [
        Validators.required,
        Validators.minLength(4),
      ]),
      confPassword: new FormControl('', [Validators.required]),
      showPassword: new FormControl(false),
    },
    { validators: this.passwordMatchValidator() }
  ); //

  constructor(
    private router: Router,
    private http: HttpClient,
    private authService: AuthService
  ) {
    // Gestisci messaggi di stato (es. logout o accesso non autorizzato)
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state?.['logout']) {
      this.errorMessage = 'Logout effettuato con successo!';
      setTimeout(() => (this.errorMessage = null), 3000);
    } else if (navigation?.extras.state?.['unauthorized']) {
      this.errorMessage = 'Accesso non autorizzato. Effettua il login.';
      setTimeout(() => (this.errorMessage = null), 3000);
    }
  }

  ngOnInit() {
    // Logga lo stato del form quando cambia
    this.loginForm.valueChanges.subscribe((value) => {
      console.log('Stato form:', this.loginForm.status);
      console.log('Errori email:', this.loginForm.get('email')?.errors);
      console.log('Errori password:', this.loginForm.get('password')?.errors);
    });
  }

  // Validatore personalizzato per confermare la password
  passwordMatchValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: boolean } | null => {
      const password = control.get('password')?.value;
      const confPassword = control.get('confPassword')?.value;
      return password === confPassword ? null : { mismatch: true };
    };
  }

  // Gestione toggle password per login
  togglePasswordLogin() {
    this.loginForm
      .get('showPassword')
      ?.setValue(!this.loginForm.get('showPassword')?.value);
  }

  // Gestione toggle password per registrazione
  togglePasswordSignup() {
    this.signupForm
      .get('showPassword')
      ?.setValue(!this.signupForm.get('showPassword')?.value);
  }

  //Login
  async onLogin() {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Compila tutti i campi correttamente';
      this.loginForm.markAllAsTouched();
      console.log('Form invalido:', this.loginForm.errors);
      return;
    }
    this.isLoading = true;
    this.errorMessage = null;

    const loginData = {
      email: this.loginForm.get('email')?.value,
      password: this.loginForm.get('password')?.value,
    };

    console.log('Invio credenziali: ', loginData); //debug

    this.authService
      .login({
        email: loginData.email!,
        password: loginData.password!,
      })
      .subscribe({
        next: () => {
          this.loginForm.reset();
          this.isLoading = false;
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.errorMessage = 'Credenziali non valide';
          this.loginForm.reset();
          this.isLoading = false;
          console.error('Login fallito', err);
        },
      });
  }

  // Registrazione (da implementare)
  async onSignup() {
    if (this.signupForm.invalid) {
      this.errorMessage = 'Compila tutti i campi correttamente.';
      this.signupForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    const signupData = {
      nome: this.signupForm.get('nome')?.value,
      cognome: this.signupForm.get('cognome')?.value,
      email: this.signupForm.get('email')?.value,
      password: this.signupForm.get('password')?.value,
    };

    try {
      const response = await firstValueFrom(
        this.http.post<any>(`${environment.apiUrl}/api/auth/signup`, signupData)
      );
      this.router.navigate(['/utente']);
      this.signupForm.reset();
    } catch (error: any) {
      this.errorMessage =
        error.error?.message || 'Errore durante la registrazione.';
      console.error('Errore durante la registrazione:', error);
    } finally {
      this.isLoading = false;
    }

    this.errorMessage = null;
  }
}
