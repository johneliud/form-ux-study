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

interface GenericSubmissionFormControls {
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

const MAX_RESUME_SIZE = 5 * 1024 * 1024;

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.';

@Component({
  selector: 'app-generic-submission-error',
  host: { style: 'display: block' },
  imports: [ReactiveFormsModule],
  templateUrl: './generic-submission-error.component.html',
})
export class GenericSubmissionErrorComponent {
  private readonly formElement = viewChild<ElementRef<HTMLFormElement>>('genericFormElement');
  private readonly fullNameInput = viewChild<ElementRef<HTMLInputElement>>('genericFullName');
  private readonly resumeInput = viewChild<ElementRef<HTMLInputElement>>('genericResume');
  private readonly errorAlert = viewChild<ElementRef<HTMLDivElement>>('genericSubmissionError');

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

  protected readonly submissionStatus = signal<'idle' | 'submitting' | 'error'>('idle');
  protected readonly resumeName = signal('');
  protected readonly resumeError = signal('');

  protected readonly applicationForm = new FormGroup<GenericSubmissionFormControls>({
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
    this.resumeError.set('');
  }

  protected handleResumeChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.resumeName.set(input.files?.[0]?.name ?? '');
    this.resumeError.set('');
  }

  protected async submitApplication(): Promise<void> {
    if (this.submissionStatus() === 'submitting') {
      return;
    }

    if (this.applicationForm.invalid) {
      this.applicationForm.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    const resume = this.resumeInput()?.nativeElement.files?.[0];
    if (!resume) {
      this.resumeError.set('Choose a resume to continue.');
      setTimeout(() => this.resumeInput()?.nativeElement.focus());
      return;
    }

    const hasPdfExtension = resume.name.toLowerCase().endsWith('.pdf');
    const hasAllowedType = !resume.type || resume.type === 'application/pdf';
    if (!hasPdfExtension || !hasAllowedType) {
      this.resumeError.set('Choose a PDF resume.');
      setTimeout(() => this.resumeInput()?.nativeElement.focus());
      return;
    }

    if (resume.size > MAX_RESUME_SIZE) {
      this.resumeError.set('Choose a resume no larger than 5 MB.');
      setTimeout(() => this.resumeInput()?.nativeElement.focus());
      return;
    }

    this.submissionStatus.set('submitting');

    try {
      await this.submitToMockService();
    } catch {
      this.clearApplication();
      this.submissionStatus.set('error');
      setTimeout(() => this.errorAlert()?.nativeElement.focus());
    }
  }

  protected resetDemonstration(): void {
    this.clearApplication();
    this.submissionStatus.set('idle');
    setTimeout(() => this.fullNameInput()?.nativeElement.focus());
  }

  private clearApplication(): void {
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
    this.resumeError.set('');
  }

  private submitToMockService(): Promise<never> {
    return new Promise((_resolve, reject) => {
      setTimeout(() => reject(new Error('Deterministic mock submission failure')), 300);
    });
  }

  private focusFirstInvalidField(): void {
    setTimeout(() => {
      const invalidField =
        this.formElement()?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]');
      invalidField?.focus();
    });
  }
}
