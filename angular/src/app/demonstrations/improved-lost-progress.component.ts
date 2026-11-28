import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { debounceTime } from 'rxjs';

interface ImprovedLostProgressFormControls {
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

const DRAFT_STORAGE_KEY = 'alderbrook-labs-application-draft';
const DRAFT_VERSION = 1;
const DRAFT_SAVE_DELAY = 300;

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.';

type DraftStatus = 'idle' | 'saving' | 'saved' | 'restored' | 'error' | 'discarded';

interface DraftValues {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  yearsExperience: string;
  role: string;
  applicationStatement: string;
}

@Component({
  selector: 'app-improved-lost-progress',
  host: { style: 'display: block' },
  imports: [ReactiveFormsModule],
  templateUrl: './improved-lost-progress.component.html',
})
export class ImprovedLostProgressComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fullNameInput = viewChild<ElementRef<HTMLInputElement>>(
    'improvedLostProgressFullName',
  );
  private readonly resumeInput = viewChild<ElementRef<HTMLInputElement>>(
    'improvedLostProgressResume',
  );
  private suppressDraftSaving = false;
  private draftDiscarded = false;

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

  protected readonly draftStatus = signal<DraftStatus>('idle');
  protected readonly resumeName = signal('');

  protected readonly applicationForm = new FormGroup<ImprovedLostProgressFormControls>({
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

  constructor() {
    this.restoreDraft();

    this.applicationForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (!this.suppressDraftSaving) {
        this.draftDiscarded = false;
        this.draftStatus.set('saving');
      }
    });

    this.applicationForm.valueChanges
      .pipe(debounceTime(DRAFT_SAVE_DELAY), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (!this.suppressDraftSaving) {
          this.persistDraft();
        }
      });
  }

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

  protected discardDraft(): void {
    this.suppressDraftSaving = true;
    this.applicationForm.reset({
      fullName: '',
      email: '',
      phone: '',
      location: '',
      yearsExperience: '',
      role: '',
      applicationStatement: '',
    });
    this.suppressDraftSaving = false;
    const resumeInput = this.resumeInput()?.nativeElement;
    if (resumeInput) {
      resumeInput.value = '';
    }
    this.resumeName.set('');
    this.removeStoredDraft();
    this.draftDiscarded = true;
    this.draftStatus.set('discarded');
    setTimeout(() => this.fullNameInput()?.nativeElement.focus());
  }

  private persistDraft(): void {
    if (this.draftDiscarded) {
      return;
    }

    const storage = this.getSessionStorage();
    if (!storage) {
      this.draftStatus.set('error');
      return;
    }

    const draft = {
      version: DRAFT_VERSION,
      values: {
        fullName: this.applicationForm.controls.fullName.value,
        email: this.applicationForm.controls.email.value,
        phone: this.applicationForm.controls.phone.value,
        location: this.applicationForm.controls.location.value,
        yearsExperience: this.applicationForm.controls.yearsExperience.value,
        role: this.applicationForm.controls.role.value,
        applicationStatement: this.applicationForm.controls.applicationStatement.value,
      },
    };

    try {
      storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      this.draftStatus.set('saved');
    } catch {
      this.draftStatus.set('error');
    }
  }

  private restoreDraft(): void {
    const storage = this.getSessionStorage();
    if (!storage) {
      return;
    }

    let storedDraft: string | null = null;
    try {
      storedDraft = storage.getItem(DRAFT_STORAGE_KEY);
    } catch {
      return;
    }

    if (!storedDraft) {
      return;
    }

    const restoredValues = this.readStoredDraft(storedDraft);
    if (!restoredValues) {
      this.removeStoredDraft();
      return;
    }

    this.applicationForm.patchValue(restoredValues);
    this.draftStatus.set('restored');
  }

  private readStoredDraft(storedDraft: string): DraftValues | null {
    let parsed: unknown;
    try {
      parsed = JSON.parse(storedDraft);
    } catch {
      return null;
    }

    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const draft = parsed as { version?: unknown; values?: unknown };
    if (
      draft.version !== DRAFT_VERSION ||
      typeof draft.values !== 'object' ||
      draft.values === null
    ) {
      return null;
    }

    const values = draft.values as Record<string, unknown>;
    const readValue = (field: string): string => {
      const value = values[field];
      return typeof value === 'string' ? value : '';
    };

    return {
      fullName: readValue('fullName'),
      email: readValue('email'),
      phone: readValue('phone'),
      location: readValue('location'),
      yearsExperience: readValue('yearsExperience'),
      role: readValue('role'),
      applicationStatement: readValue('applicationStatement'),
    };
  }

  private removeStoredDraft(): void {
    const storage = this.getSessionStorage();
    if (!storage) {
      return;
    }

    try {
      storage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      this.draftStatus.set('error');
    }
  }

  private getSessionStorage(): Storage | null {
    try {
      return typeof sessionStorage === 'undefined' ? null : sessionStorage;
    } catch {
      return null;
    }
  }
}
