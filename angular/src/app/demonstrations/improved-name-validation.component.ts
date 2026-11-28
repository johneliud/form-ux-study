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

interface ImprovedNameFormControls {
  fullName: FormControl<string>;
}

const nonWhitespaceValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && control.value.trim().length === 0
    ? { whitespace: true }
    : null;

@Component({
  selector: 'app-improved-name-validation',
  host: { style: 'display: block' },
  imports: [ReactiveFormsModule],
  templateUrl: './improved-name-validation.component.html',
})
export class ImprovedNameValidationComponent {
  private readonly formElement = viewChild<ElementRef<HTMLFormElement>>('nameFormElement');

  protected readonly nameExamples = [
    "Amara O'Brien-Nakamura",
    "O'Connor",
    'Anne-Marie',
    'José',
    'Amina Otieno',
  ] as const;
  protected readonly validationOutcome = signal<'idle' | 'passed'>('idle');

  protected readonly nameForm = new FormGroup<ImprovedNameFormControls>({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, nonWhitespaceValidator],
    }),
  });

  protected readonly nameControl = this.nameForm.controls.fullName;

  protected attemptValidation(): void {
    if (this.nameControl.invalid) {
      this.nameControl.markAsTouched();
      this.validationOutcome.set('idle');
      setTimeout(() =>
        this.formElement()?.nativeElement.querySelector<HTMLElement>('#improved-name')?.focus(),
      );
      return;
    }

    this.validationOutcome.set('passed');
  }

  protected selectExample(name: string): void {
    this.nameControl.setValue(name);
    this.nameControl.markAsUntouched();
    this.validationOutcome.set('idle');
    this.formElement()?.nativeElement.querySelector<HTMLElement>('#improved-name')?.focus();
  }

  protected handleNameChange(): void {
    this.validationOutcome.set('idle');
  }
}
