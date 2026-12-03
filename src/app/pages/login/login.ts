import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  errorMessage = '';
  showRegistrationForm = false;
  registrationFirstname = '';
  registrationLastname = '';
  registrationEmail = '';
  registrationPassword = '';
  registrationPasswordConfirmation = '';

  login() {
    this.authService.login(this.email, this.password).subscribe({
      next: (success) => {
        if (success) {
          this.errorMessage = '';
          this.router.navigate(['/']);
        } else {
          this.errorMessage = 'Identifiants incorrects';
        }
      },
      error: () => {
        this.errorMessage = 'Impossible de se connecter. Réessaie.';
      },
    });
  }

  openRegistrationForm() {
    this.errorMessage = '';
    this.showRegistrationForm = true;
  }

  returnToLogin() {
    this.errorMessage = '';
    this.showRegistrationForm = false;
  }

  createAccount() {
    const firstname = this.registrationFirstname.trim();
    const lastname = this.registrationLastname.trim();
    const email = this.registrationEmail.trim();

    if (
      !firstname ||
      !lastname ||
      !email ||
      !this.registrationPassword ||
      !this.registrationPasswordConfirmation
    ) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      return;
    }

    if (this.registrationPassword !== this.registrationPasswordConfirmation) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.errorMessage = '';
    this.authService
      .register({
        firstname,
        lastname,
        email,
        role: 'user',
        password: this.registrationPassword,
      })
      .subscribe({
        next: () => {
          this.email = email;
          this.password = '';
          this.registrationFirstname = '';
          this.registrationLastname = '';
          this.registrationEmail = '';
          this.registrationPassword = '';
          this.registrationPasswordConfirmation = '';
          this.showRegistrationForm = false;
          this.router.navigate(['/login']);
        },
        error: () => {
          this.errorMessage = 'La création du compte a échoué. Réessaie.';
        },
      });
  }
}
