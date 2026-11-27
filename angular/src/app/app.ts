import {
  Component,
  Directive,
  ElementRef,
  forwardRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  FormControl,
  FormGroup,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { AmbiguousSubmissionStateComponent } from './demonstrations/ambiguous-submission-state.component';
import { GenericSubmissionErrorComponent } from './demonstrations/generic-submission-error.component';
import { ImprovedAmbiguousSubmissionStateComponent } from './demonstrations/improved-ambiguous-submission-state.component';
import { ImprovedKeyboardAccessibleControlComponent } from './demonstrations/improved-keyboard-accessible-control.component';
import { ImprovedLostProgressComponent } from './demonstrations/improved-lost-progress.component';
import { ImprovedNameValidationComponent } from './demonstrations/improved-name-validation.component';
import { ImprovedRequiredDropdownComponent } from './demonstrations/improved-required-dropdown.component';
import { ImprovedSubmissionErrorComponent } from './demonstrations/improved-submission-error.component';
import { IncompleteRequiredDropdownComponent } from './demonstrations/incomplete-required-dropdown.component';
import { KeyboardInaccessibleControlComponent } from './demonstrations/keyboard-inaccessible-control.component';
import { LostProgressComponent } from './demonstrations/lost-progress.component';
import { RestrictiveNameValidationComponent } from './demonstrations/restrictive-name-validation.component';

const MAX_RESUME_SIZE = 5 * 1024 * 1024;

@Directive({
  selector: 'input[type="file"][formControlName]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileValueAccessor),
      multi: true,
    },
  ],
  host: {
    '(change)': 'handleFileChange($event)',
    '(blur)': 'handleBlur()',
  },
})
class FileValueAccessor implements ControlValueAccessor {
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private changeCallback: (file: File | null) => void = () => undefined;
  private touchedCallback: () => void = () => undefined;

  writeValue(_value: File | null): void {
    if (this.element.value) {
      this.element.value = '';
    }
  }

  registerOnChange(callback: (file: File | null) => void): void {
    this.changeCallback = callback;
  }

  registerOnTouched(callback: () => void): void {
    this.touchedCallback = callback;
  }

  setDisabledState(disabled: boolean): void {
    this.element.disabled = disabled;
  }

  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.changeCallback(input.files?.[0] ?? null);
  }

  handleBlur(): void {
    this.touchedCallback();
  }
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

const resumeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const file = control.value as File | null;
  if (!file) {
    return null;
  }

  const errors: ValidationErrors = {};
  const hasPdfExtension = file.name.toLowerCase().endsWith('.pdf');
  const hasAllowedType = !file.type || file.type === 'application/pdf';

  if (!hasPdfExtension || !hasAllowedType) {
    errors['fileType'] = true;
  }

  if (file.size > MAX_RESUME_SIZE) {
    errors['fileSize'] = true;
  }

  return Object.keys(errors).length > 0 ? errors : null;
};

type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';

interface ApplicationFormControls {
  fullName: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  location: FormControl<string>;
  yearsExperience: FormControl<string>;
  role: FormControl<string>;
  resume: FormControl<File | null>;
  applicationStatement: FormControl<string>;
}

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    FileValueAccessor,
    IncompleteRequiredDropdownComponent,
    ImprovedRequiredDropdownComponent,
    ImprovedNameValidationComponent,
    RestrictiveNameValidationComponent,
    GenericSubmissionErrorComponent,
    ImprovedSubmissionErrorComponent,
    AmbiguousSubmissionStateComponent,
    ImprovedAmbiguousSubmissionStateComponent,
    KeyboardInaccessibleControlComponent,
    ImprovedKeyboardAccessibleControlComponent,
    LostProgressComponent,
    ImprovedLostProgressComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    class: 'block min-h-screen',
  },
})
export class App {
  private readonly formElement = viewChild<ElementRef<HTMLFormElement>>('applicationFormElement');
  private readonly successHeading = viewChild<ElementRef<HTMLHeadingElement>>('successHeading');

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

  protected readonly submissionStatus = signal<SubmissionStatus>('idle');
  protected readonly submissionError = signal('');
  protected readonly submissionReference = signal('');

  readonly applicationForm = new FormGroup<ApplicationFormControls>({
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
    resume: new FormControl<File | null>(null, {
      validators: [Validators.required, resumeValidator],
    }),
    applicationStatement: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(1500)],
    }),
  });

  protected async submitApplication(): Promise<void> {
    if (this.submissionStatus() === 'submitting') {
      return;
    }

    if (this.applicationForm.invalid) {
      this.applicationForm.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    this.submissionError.set('');
    this.submissionStatus.set('submitting');

    try {
      const result = await this.submitToMockService();
      this.submissionReference.set(result.reference);
      this.submissionStatus.set('success');
      this.focusSuccessConfirmation();
    } catch {
      this.submissionStatus.set('error');
      this.submissionError.set(
        'We could not submit your application. Your entries are still here. Check your connection and try again.',
      );
    }
  }

  private submitToMockService(): Promise<{ reference: string }> {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ reference: 'KSTL-TEST-0001' }), 500);
    });
  }

  private focusFirstInvalidField(): void {
    setTimeout(() => {
      const invalidField =
        this.formElement()?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]');
      invalidField?.focus();
    });
  }

  private focusSuccessConfirmation(): void {
    setTimeout(() => {
      this.successHeading()?.nativeElement.focus();
    });
  }
}
