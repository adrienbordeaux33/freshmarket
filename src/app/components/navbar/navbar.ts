import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  imports: [RouterLink],
  selector: 'app-navbar',
  styleUrl: './navbar.scss',
  templateUrl: './navbar.html',
})
export class Navbar {
  router = inject(Router);
  authService = inject(AuthService);
  authOk = this.authService.isAuthenticated;
  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
  home() {
    this.router.navigate(['/']);
  }
}
