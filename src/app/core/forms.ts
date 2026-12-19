import { AbstractControl } from '@angular/forms';

/**
 * Should a form field show its error message?
 *
 * Only when its value is wrong AND the user has already left the field or tried to send the
 * form. A new, empty form therefore does not start covered in red messages.
 * Used by every form of the site (log in, sign up, sell, profile, contact, forgot password).
 */
export function showError(control: AbstractControl | null, submitted: boolean): boolean {
  return !!control && control.invalid && (control.touched || submitted);
}
