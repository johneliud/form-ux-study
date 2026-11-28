import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

interface RoleFormControls {
  role: FormControl<string>;
}

@Component({
  selector: 'app-incomplete-required-dropdown',
  host: { style: 'display: block' },
  imports: [ReactiveFormsModule],
  templateUrl: './incomplete-required-dropdown.component.html',
})
export class IncompleteRequiredDropdownComponent {
  private readonly formElement = viewChild<ElementRef<HTMLFormElement>>('roleFormElement');

  protected readonly outdatedRoleOptions = [
    'Frontend Engineer',
    'Backend Engineer',
    'Full-Stack Engineer',
    'Mobile Engineer',
    'Platform Engineer',
    'Data Engineer',
  ] as const;

  protected readonly roleForm = new FormGroup<RoleFormControls>({
    role: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });

  protected readonly roleControl = this.roleForm.controls.role;
  protected readonly submittedRole = signal('');

  protected attemptSubmission(): void {
    const roleControl = this.roleForm.controls.role;

    if (roleControl.invalid) {
      roleControl.markAsTouched();
      this.submittedRole.set('');
      setTimeout(() => {
        this.formElement()
          ?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus();
      });
      return;
    }

    this.submittedRole.set(roleControl.value);
  }

  protected handleRoleChange(): void {
    this.submittedRole.set('');
  }
}
