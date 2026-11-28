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

interface NameFormControls {
  fullName: FormControl<string>;
}

const englishLettersAndSpacesValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  if (typeof control.value !== 'string' || control.value.length === 0) {
    return null;
  }

  return /^[A-Za-z ]+$/.test(control.value) ? null : { englishLettersAndSpaces: true };
};

@Component({
  selector: 'app-restrictive-name-validation',
  host: { style: 'display: block' },
  imports: [ReactiveFormsModule],
  templateUrl: './restrictive-name-validation.component.html',
})
export class RestrictiveNameValidationComponent {
  private readonly formElement = viewChild<ElementRef<HTMLFormElement>>('nameFormElement');

  protected readonly rejectedNameExamples = [
    "Amara O'Brien-Nakamura",
    "O'Connor",
    'Anne-Marie',
    'José',
  ] as const;
  protected readonly acceptedNameExample = 'Amina Otieno';
  protected readonly validationOutcome = signal<'idle' | 'passed'>('idle');

  protected readonly nameForm = new FormGroup<NameFormControls>({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, englishLettersAndSpacesValidator],
    }),
  });

  protected readonly nameControl = this.nameForm.controls.fullName;

  protected attemptValidation(): void {
    if (this.nameControl.invalid) {
      this.nameControl.markAsTouched();
      this.validationOutcome.set('idle');
      setTimeout(() =>
        this.formElement()?.nativeElement.querySelector<HTMLElement>('#name')?.focus(),
      );
      return;
    }

    this.validationOutcome.set('passed');
  }

  protected selectExample(name: string): void {
    this.nameControl.setValue(name);
    this.nameControl.markAsUntouched();
    this.validationOutcome.set('idle');
    this.formElement()?.nativeElement.querySelector<HTMLElement>('#name')?.focus();
  }

  protected handleNameChange(): void {
    this.validationOutcome.set('idle');
  }
}
