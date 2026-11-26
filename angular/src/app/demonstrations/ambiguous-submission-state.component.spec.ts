import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AmbiguousSubmissionStateComponent } from './ambiguous-submission-state.component';

describe('AmbiguousSubmissionStateComponent', () => {
  let fixture: ComponentFixture<AmbiguousSubmissionStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AmbiguousSubmissionStateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AmbiguousSubmissionStateComponent);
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
    const resumeInput = getDemo().querySelector<HTMLInputElement>('#ambiguous-resume');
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
      .querySelector('#ambiguous-submission-state form')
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

  it('renders the shared application fields and ambiguity explanation', () => {
    const element = getDemo();
    const form = element.querySelector('#ambiguous-submission-state form')!;
    const labels = Array.from(form.querySelectorAll('label')).map((label) =>
      label.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(element.textContent).toContain('Submission status stays ambiguous');
    expect(element.textContent).toContain('anxiety');
    expect(element.textContent).toContain('duplicate actions');
    expect(labels).toHaveLength(8);
    expect(labels).toContain('Full name (required)');
    expect(labels).toContain('Email address (required)');
    expect(labels).toContain('Phone number (required)');
    expect(labels).toContain('Location (required)');
    expect(labels).toContain('Years of relevant experience (required)');
    expect(labels).toContain('Role (required)');
    expect(labels).toContain('Resume (required)');
    expect(labels).toContain('Application statement (required)');
    expect(form.querySelectorAll('#ambiguous-years-experience option')).toHaveLength(6);
    expect(form.querySelectorAll('#ambiguous-role option')).toHaveLength(10);
    expect(
      form.querySelector('#ambiguous-role option[value="Senior Frontend Engineer"]'),
    ).toBeTruthy();
    expect(element.querySelector('#ambiguous-attempt-count')?.textContent).toContain('0');
  });

  it('fills the shared fictional candidate details', () => {
    fillSampleDetails();

    const element = getDemo();
    expect(element.querySelector<HTMLInputElement>('#ambiguous-full-name')?.value).toBe(
      "Amara O'Brien-Nakamura",
    );
    expect(element.querySelector<HTMLInputElement>('#ambiguous-email')?.value).toBe(
      'amara.obrien@example.test',
    );
    expect(element.querySelector<HTMLInputElement>('#ambiguous-phone')?.value).toBe(
      '+44 7700 900123',
    );
    expect(element.querySelector<HTMLInputElement>('#ambiguous-location')?.value).toBe(
      'Nairobi, Kenya',
    );
    expect(element.querySelector<HTMLSelectElement>('#ambiguous-years-experience')?.value).toBe(
      '7-9 years',
    );
    expect(element.querySelector<HTMLSelectElement>('#ambiguous-role')?.value).toBe(
      'Senior Frontend Engineer',
    );
    expect(
      element.querySelector<HTMLTextAreaElement>('#ambiguous-application-statement')?.value,
    ).toContain('I build accessible web interfaces');
  });

  it('allows repeated submits while remaining visually ambiguous', async () => {
    vi.useFakeTimers();

    try {
      fillSampleDetails();
      attachSampleResume();

      submitDemonstration();

      const submitButton = getDemo().querySelector<HTMLButtonElement>(
        '#ambiguous-submission-state button[type="submit"]',
      );
      expect(getDemo().querySelector('#ambiguous-attempt-count')?.textContent).toContain('1');
      expect(getDemo().querySelector('[role="status"]')).toBeNull();
      expect(getDemo().querySelector('[role="alert"]')).toBeNull();
      expect(submitButton?.disabled).toBe(false);
      expect(submitButton?.textContent?.trim()).toBe('Submit application');

      submitDemonstration();

      expect(getDemo().querySelector('#ambiguous-attempt-count')?.textContent).toContain('2');
      expect(submitButton?.disabled).toBe(false);

      await vi.advanceTimersByTimeAsync(5000);
      fixture.detectChanges();

      expect(getDemo().querySelector('#ambiguous-attempt-count')?.textContent).toContain('2');
      expect(getDemo().querySelector('[role="status"]')).toBeNull();
      expect(getDemo().querySelector('[role="alert"]')).toBeNull();
      expect(submitButton?.disabled).toBe(false);
      expect(submitButton?.textContent?.trim()).toBe('Submit application');
      expect(getDemo().querySelector<HTMLInputElement>('#ambiguous-full-name')?.value).toBe(
        "Amara O'Brien-Nakamura",
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('resets the attempt count and form for another reproduction', async () => {
    vi.useFakeTimers();

    try {
      fillSampleDetails();
      attachSampleResume();
      submitDemonstration();
      expect(getDemo().querySelector('#ambiguous-attempt-count')?.textContent).toContain('1');

      resetDemonstration();
      await vi.advanceTimersByTimeAsync(0);

      const element = getDemo();
      expect(element.querySelector('#ambiguous-attempt-count')?.textContent).toContain('0');
      expect(element.querySelector<HTMLInputElement>('#ambiguous-full-name')?.value).toBe('');
      expect(element.querySelector<HTMLInputElement>('#ambiguous-resume')?.files).toHaveLength(0);
      expect(document.activeElement).toBe(element.querySelector('#ambiguous-full-name'));

      fillSampleDetails();
      attachSampleResume();
      submitDemonstration();

      expect(element.querySelector('#ambiguous-attempt-count')?.textContent).toContain('1');
    } finally {
      vi.useRealTimers();
    }
  });
});
