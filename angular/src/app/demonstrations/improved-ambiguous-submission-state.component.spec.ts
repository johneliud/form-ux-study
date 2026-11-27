import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ImprovedAmbiguousSubmissionStateComponent } from './improved-ambiguous-submission-state.component';

describe('ImprovedAmbiguousSubmissionStateComponent', () => {
  let fixture: ComponentFixture<ImprovedAmbiguousSubmissionStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImprovedAmbiguousSubmissionStateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImprovedAmbiguousSubmissionStateComponent);
    fixture.detectChanges();
  });

  function getDemo(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function fillSampleDetails(): void {
    const button = Array.from(getDemo().querySelectorAll('button')).find((candidate) =>
      candidate.textContent?.includes('Fill sample text details'),
    );

    button!.click();
    fixture.detectChanges();
  }

  function attachSampleResume(): void {
    const resumeInput = getDemo().querySelector<HTMLInputElement>('#improved-ambiguous-resume');
    const resume = new File(['fictional resume'], 'amara-obrien-nakamura-resume.pdf', {
      type: 'application/pdf',
    });

    let selectedFiles: File[] = [resume];
    Object.defineProperty(resumeInput!, 'files', {
      configurable: true,
      get: () => selectedFiles,
    });
    const valueDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!;
    Object.defineProperty(resumeInput!, 'value', {
      configurable: true,
      get: () => valueDescriptor.get!.call(resumeInput),
      set: (value: string) => {
        if (value === '') {
          selectedFiles = [];
        }
        valueDescriptor.set!.call(resumeInput, value);
      },
    });
    resumeInput!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function submitDemonstration(): void {
    getDemo()
      .querySelector('#improved-ambiguous-submission-state form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  function resetDemonstration(): void {
    const resetButton = Array.from(getDemo().querySelectorAll('button')).find((candidate) =>
      candidate.textContent?.includes('Reset demonstration'),
    );

    resetButton!.click();
    fixture.detectChanges();
  }

  it('renders the shared fields and the ready-to-submit state', () => {
    const element = getDemo();
    const form = element.querySelector('#improved-ambiguous-submission-state form')!;
    const labels = Array.from(form.querySelectorAll('label')).map((label) =>
      label.textContent?.replace(/\s+/g, ' ').trim(),
    );
    const status = element.querySelector('[role="status"]');

    expect(element.textContent).toContain('Submission status is clear at every step');
    expect(element.textContent).toContain('reduces uncertainty');
    expect(element.textContent).toContain('server-side idempotency');
    expect(status?.textContent).toContain('Ready to submit.');
    expect(status?.getAttribute('aria-live')).toBe('polite');
    expect(status?.getAttribute('aria-atomic')).toBe('true');
    expect(labels).toHaveLength(8);
    expect(labels).toContain('Full name (required)');
    expect(labels).toContain('Email address (required)');
    expect(labels).toContain('Phone number (required)');
    expect(labels).toContain('Location (required)');
    expect(labels).toContain('Years of relevant experience (required)');
    expect(labels).toContain('Role (required)');
    expect(labels).toContain('Resume (required)');
    expect(labels).toContain('Application statement (required)');
    expect(form.querySelectorAll('#improved-ambiguous-years-experience option')).toHaveLength(6);
    expect(form.querySelectorAll('#improved-ambiguous-role option')).toHaveLength(10);
    expect(
      form.querySelector('#improved-ambiguous-role option[value="Senior Frontend Engineer"]'),
    ).toBeTruthy();
    expect(element.querySelector('#improved-ambiguous-attempt-count')?.textContent).toContain('0');
  });

  it('fills the shared fictional candidate details', () => {
    fillSampleDetails();

    const element = getDemo();
    expect(element.querySelector<HTMLInputElement>('#improved-ambiguous-full-name')?.value).toBe(
      "Amara O'Brien-Nakamura",
    );
    expect(element.querySelector<HTMLInputElement>('#improved-ambiguous-email')?.value).toBe(
      'amara.obrien@example.test',
    );
    expect(element.querySelector<HTMLInputElement>('#improved-ambiguous-phone')?.value).toBe(
      '+44 7700 900123',
    );
    expect(element.querySelector<HTMLInputElement>('#improved-ambiguous-location')?.value).toBe(
      'Nairobi, Kenya',
    );
    expect(
      element.querySelector<HTMLSelectElement>('#improved-ambiguous-years-experience')?.value,
    ).toBe('7-9 years');
    expect(element.querySelector<HTMLSelectElement>('#improved-ambiguous-role')?.value).toBe(
      'Senior Frontend Engineer',
    );
    expect(
      element.querySelector<HTMLTextAreaElement>('#improved-ambiguous-application-statement')
        ?.value,
    ).toContain('I build accessible web interfaces');
  });

  it('shows processing, disables submission, and prevents repeated attempts', async () => {
    vi.useFakeTimers();

    try {
      fillSampleDetails();
      attachSampleResume();
      submitDemonstration();

      const element = getDemo();
      const submitButton = element.querySelector<HTMLButtonElement>(
        '#improved-ambiguous-submission-state button[type="submit"]',
      );
      expect(element.querySelector('[role="status"]')?.textContent).toContain(
        'Submitting your application…',
      );
      expect(element.querySelector('[role="status"] .animate-spin')).toBeTruthy();
      expect(submitButton?.disabled).toBe(true);
      expect(submitButton?.textContent?.trim()).toBe('Submitting…');
      expect(element.querySelector('#improved-ambiguous-attempt-count')?.textContent).toContain(
        '1',
      );

      submitDemonstration();
      submitDemonstration();

      expect(element.querySelector('#improved-ambiguous-attempt-count')?.textContent).toContain(
        '1',
      );
      expect(submitButton?.disabled).toBe(true);

      await vi.advanceTimersByTimeAsync(4999);
      fixture.detectChanges();
      expect(element.querySelector('[role="status"]')?.textContent).toContain(
        'Submitting your application…',
      );

      await vi.advanceTimersByTimeAsync(1);
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(1);
      fixture.detectChanges();

      expect(element.querySelector('[role="status"]')?.textContent).toContain(
        'Submission successful.',
      );
      expect(element.querySelector('[role="status"]')?.textContent).toContain('KSTL-TEST-0001');
      expect(element.querySelector('#improved-ambiguous-attempt-count')?.textContent).toContain(
        '1',
      );
      expect(submitButton?.disabled).toBe(true);
      expect(submitButton?.textContent?.trim()).toBe('Submitted');
      expect(element.querySelector<HTMLInputElement>('#improved-ambiguous-full-name')?.value).toBe(
        "Amara O'Brien-Nakamura",
      );
      expect(document.activeElement).toBe(element.querySelector('#improved-ambiguous-status'));
    } finally {
      vi.useRealTimers();
    }
  });

  it('resets the sequence and can run it again deterministically', async () => {
    vi.useFakeTimers();

    try {
      fillSampleDetails();
      attachSampleResume();
      submitDemonstration();
      await vi.advanceTimersByTimeAsync(5000);
      fixture.detectChanges();

      resetDemonstration();
      await vi.advanceTimersByTimeAsync(0);

      let element = getDemo();
      expect(element.querySelector('[role="status"]')?.textContent).toContain('Ready to submit.');
      expect(element.querySelector('#improved-ambiguous-attempt-count')?.textContent).toContain(
        '0',
      );
      expect(element.querySelector<HTMLInputElement>('#improved-ambiguous-full-name')?.value).toBe(
        '',
      );
      expect(
        element.querySelector<HTMLInputElement>('#improved-ambiguous-resume')?.files,
      ).toHaveLength(0);
      expect(document.activeElement).toBe(element.querySelector('#improved-ambiguous-full-name'));

      fillSampleDetails();
      attachSampleResume();
      submitDemonstration();

      element = getDemo();
      expect(element.querySelector('#improved-ambiguous-attempt-count')?.textContent).toContain(
        '1',
      );
      expect(element.querySelector('[role="status"]')?.textContent).toContain(
        'Submitting your application…',
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('ignores a pending result after reset', async () => {
    vi.useFakeTimers();

    try {
      fillSampleDetails();
      attachSampleResume();
      submitDemonstration();
      resetDemonstration();

      await vi.advanceTimersByTimeAsync(5000);
      fixture.detectChanges();

      const element = getDemo();
      expect(element.querySelector('[role="status"]')?.textContent).toContain('Ready to submit.');
      expect(element.querySelector('#improved-ambiguous-attempt-count')?.textContent).toContain(
        '0',
      );
    } finally {
      vi.useRealTimers();
    }
  });
});
