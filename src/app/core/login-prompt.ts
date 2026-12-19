import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from './toast.service';

/**
 * Sends a visitor to the Log in page when an action needs an account
 * (saving a favourite, writing to a seller…).
 *
 * A toast says why, and after logging in the member comes back to the page he was on
 * (the ?returnUrl= parameter read by the Auth page).
 */
@Injectable({ providedIn: 'root' })
export class LoginPrompt {
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  open(reason: string): void {
    this.toast.show(reason, 'info');
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }
}
