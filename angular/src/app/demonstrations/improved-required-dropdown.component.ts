import { Component, ElementRef, signal, viewChild } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';

interface ImprovedRoleFormControls {
  role: FormControl<string>;
  alternativeRole: FormControl<string>;
}

const OTHER_ROLE = 'Other / not listed';

const nonWhitespaceValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && control.value.trim().length === 0
    ? { whitespace: true }
    : null;

@Component({
  selector: 'app-improved-required-dropdown',
  host: { style: 'display: block' },
  imports: [ReactiveFormsModule],
  templateUrl: './improved-required-dropdown.component.html',
})
export class ImprovedRequiredDropdownComponent {
  private readonly formElement = viewChild<ElementRef<HTMLFormElement>>('roleFormElement');

  protected readonly otherRole = OTHER_ROLE;
  protected readonly roleOptions = [
    'Frontend Engineer',
    'Senior Frontend Engineer',
    'Backend Engineer',
    'Senior Backend Engineer',
    'Full-Stack Engineer',
    'Mobile Engineer',
    'Platform Engineer',
    'Data Engineer',
    'Engineering Manager',
    OTHER_ROLE,
  ] as const;

  protected readonly roleForm = new FormGroup<ImprovedRoleFormControls>({
    role: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    alternativeRole: new FormControl('', {
      nonNullable: true,
    }),
  });

  protected readonly roleControl = this.roleForm.controls.role;
  protected readonly alternativeRoleControl = this.roleForm.controls.alternativeRole;
  protected readonly submittedAnswer = signal('');

  protected attemptSubmission(): void {
    if (this.roleForm.invalid) {
      this.roleForm.markAllAsTouched();
      this.submittedAnswer.set('');
      setTimeout(() => {
        this.formElement()
          ?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus();
      });
      return;
    }

    const role = this.roleControl.value;
    this.submittedAnswer.set(role === OTHER_ROLE ? this.alternativeRoleControl.value.trim() : role);
  }

  protected handleRoleChange(): void {
    this.submittedAnswer.set('');

    if (this.roleControl.value === OTHER_ROLE) {
      this.alternativeRoleControl.setValidators([Validators.required, nonWhitespaceValidator]);
    } else {
      this.alternativeRoleControl.clearValidators();
    }

    this.alternativeRoleControl.updateValueAndValidity();
  }
}
