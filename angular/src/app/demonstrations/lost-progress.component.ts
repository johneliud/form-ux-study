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

interface LostProgressFormControls {
  fullName: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  location: FormControl<string>;
  yearsExperience: FormControl<string>;
  role: FormControl<string>;
  applicationStatement: FormControl<string>;
}

const nonWhitespaceValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && control.value.trim().length === 0
    ? { whitespace: true }
    : null;

const phoneDigitsValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (typeof control.value !== 'string' || control.value.length === 0) {
    return null;
  }

  const digitCount = control.value.replace(/\D/g, '').length;
  return digitCount < 7 ? { phoneDigits: true } : null;
};

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.';

@Component({
  selector: 'app-lost-progress',
  host: { style: 'display: block' },
  imports: [ReactiveFormsModule],
  templateUrl: './lost-progress.component.html',
})
export class LostProgressComponent {
  private readonly fullNameInput = viewChild<ElementRef<HTMLInputElement>>('lostProgressFullName');
  private readonly resumeInput = viewChild<ElementRef<HTMLInputElement>>('lostProgressResume');

  protected readonly experienceOptions = [
    'Less than 1 year',
    '1-3 years',
    '4-6 years',
    '7-9 years',
    '10+ years',
  ] as const;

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
  ] as const;

  protected readonly resumeName = signal('');

  protected readonly applicationForm = new FormGroup<LostProgressFormControls>({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, nonWhitespaceValidator],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, phoneDigitsValidator],
    }),
    location: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, nonWhitespaceValidator],
    }),
    yearsExperience: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    role: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    applicationStatement: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(1500)],
    }),
  });

  protected fillSampleDetails(): void {
    this.applicationForm.setValue({
      fullName: "Amara O'Brien-Nakamura",
      email: 'amara.obrien@example.test',
      phone: '+44 7700 900123',
      location: 'Nairobi, Kenya',
      yearsExperience: '7-9 years',
      role: 'Senior Frontend Engineer',
      applicationStatement: SAMPLE_STATEMENT,
    });
  }

  protected handleResumeChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.resumeName.set(input.files?.[0]?.name ?? '');
  }

  protected preventSubmit(event: Event): void {
    event.preventDefault();
  }

  protected resetDemonstration(): void {
    this.applicationForm.reset({
      fullName: '',
      email: '',
      phone: '',
      location: '',
      yearsExperience: '',
      role: '',
      applicationStatement: '',
    });
    const resumeInput = this.resumeInput()?.nativeElement;
    if (resumeInput) {
      resumeInput.value = '';
    }
    this.resumeName.set('');
    setTimeout(() => this.fullNameInput()?.nativeElement.focus());
  }
}
