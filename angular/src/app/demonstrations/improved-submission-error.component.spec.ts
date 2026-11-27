import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImprovedSubmissionErrorComponent } from './improved-submission-error.component';

const SAMPLE_STATEMENT =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.';

describe('ImprovedSubmissionErrorComponent', () => {
  let fixture: ComponentFixture<ImprovedSubmissionErrorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImprovedSubmissionErrorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImprovedSubmissionErrorComponent);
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
    const resumeInput = getDemo().querySelector<HTMLInputElement>('#improved-resume');
    const resume = new File(['fictional resume'], 'amara-obrien-nakamura-resume.pdf', {
      type: 'application/pdf',
    });

    Object.defineProperty(resumeInput!, 'files', { configurable: true, value: [resume] });
    resumeInput!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function submitDemonstration(): void {
    getDemo()
      .querySelector('#improved-submission-error form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  function expectSampleValuesToRemain(): void {
    const element = getDemo();

    expect(element.querySelector<HTMLInputElement>('#improved-full-name')?.value).toBe(
      "Amara O'Brien-Nakamura",
    );
    expect(element.querySelector<HTMLInputElement>('#improved-email')?.value).toBe(
      'amara.obrien@example.test',
    );
    expect(element.querySelector<HTMLInputElement>('#improved-phone')?.value).toBe(
      '+44 7700 900123',
    );
    expect(element.querySelector<HTMLInputElement>('#improved-location')?.value).toBe(
      'Nairobi, Kenya',
    );
    expect(element.querySelector<HTMLSelectElement>('#improved-years-experience')?.value).toBe(
      '7-9 years',
    );
    expect(element.querySelector<HTMLSelectElement>('#improved-role')?.value).toBe(
      'Senior Frontend Engineer',
    );
    expect(
      element.querySelector<HTMLTextAreaElement>('#improved-application-statement')?.value,
    ).toBe(SAMPLE_STATEMENT);
    expect(element.textContent).toContain('Selected resume: amara-obrien-nakamura-resume.pdf');
  }

  it('renders the shared fields and explains the recoverable failure', () => {
    const element = getDemo();
    const form = element.querySelector('#improved-submission-error form')!;
    const labels = Array.from(form.querySelectorAll('label')).map((label) =>
      label.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(element.textContent).toContain('Submission fails without losing the application');
    expect(element.textContent).toContain('application was not submitted');
    expect(element.textContent).toContain('keeps every entered value');
    expect(element.textContent).toContain('reduces frustration and recovery effort');
    expect(labels).toHaveLength(8);
    expect(labels).toContain('Full name (required)');
    expect(labels).toContain('Email address (required)');
    expect(labels).toContain('Phone number (required)');
    expect(labels).toContain('Location (required)');
    expect(labels).toContain('Years of relevant experience (required)');
    expect(labels).toContain('Role (required)');
    expect(labels).toContain('Resume (required)');
    expect(labels).toContain('Application statement (required)');
    expect(form.querySelectorAll('#improved-years-experience option')).toHaveLength(6);
    expect(form.querySelectorAll('#improved-role option')).toHaveLength(10);
    expect(
      form.querySelector('#improved-role option[value="Senior Frontend Engineer"]'),
    ).toBeTruthy();
  });

  it('fills the shared fictional candidate details', () => {
    fillSampleDetails();

    const element = getDemo();
    expect(element.querySelector<HTMLInputElement>('#improved-full-name')?.value).toBe(
      "Amara O'Brien-Nakamura",
    );
    expect(element.querySelector<HTMLInputElement>('#improved-email')?.value).toBe(
      'amara.obrien@example.test',
    );
    expect(element.querySelector<HTMLInputElement>('#improved-phone')?.value).toBe(
      '+44 7700 900123',
    );
    expect(element.querySelector<HTMLInputElement>('#improved-location')?.value).toBe(
      'Nairobi, Kenya',
    );
    expect(element.querySelector<HTMLSelectElement>('#improved-years-experience')?.value).toBe(
      '7-9 years',
    );
    expect(element.querySelector<HTMLSelectElement>('#improved-role')?.value).toBe(
      'Senior Frontend Engineer',
    );
    expect(
      element.querySelector<HTMLTextAreaElement>('#improved-application-statement')?.value,
    ).toBe(SAMPLE_STATEMENT);
  });

  it('fails clearly and preserves every entered value', async () => {
    fillSampleDetails();
    attachSampleResume();
    submitDemonstration();

    expect(getDemo().querySelector('[role="status"]')?.textContent).toContain(
      'Submitting your application',
    );
    expect(getDemo().querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(
      true,
    );

    await new Promise((resolve) => setTimeout(resolve, 400));
    fixture.detectChanges();

    const element = getDemo();
    const alert = element.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Submission failed.');
    expect(alert?.textContent).toContain('Your application was not submitted.');
    expect(alert?.textContent).toContain('Your entries are still here.');
    expect(alert?.textContent).toContain('Retry submission');
    expect(
      element.querySelector<HTMLButtonElement>('button[type="submit"]')?.textContent,
    ).toContain('Retry submission');
    expect(element.querySelector('button[type="submit"]')?.getAttribute('aria-describedby')).toBe(
      'improved-submission-error-message',
    );
    expectSampleValuesToRemain();

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(document.activeElement).toBe(alert);
  });

  it('retries without clearing values and fails deterministically again', async () => {
    fillSampleDetails();
    attachSampleResume();
    submitDemonstration();
    await new Promise((resolve) => setTimeout(resolve, 400));
    fixture.detectChanges();

    submitDemonstration();
    expect(getDemo().querySelector('[role="status"]')?.textContent).toContain(
      'Submitting your application',
    );
    expect(getDemo().querySelector('[role="alert"]')).toBeNull();

    await new Promise((resolve) => setTimeout(resolve, 400));
    fixture.detectChanges();

    expect(getDemo().querySelector('[role="alert"]')?.textContent).toContain(
      'Your application was not submitted.',
    );
    expectSampleValuesToRemain();
  });

  it('can reset the demonstration after a failure', async () => {
    fillSampleDetails();
    attachSampleResume();
    submitDemonstration();
    await new Promise((resolve) => setTimeout(resolve, 400));
    fixture.detectChanges();

    const resetButton = Array.from(getDemo().querySelectorAll('button')).find((candidate) =>
      candidate.textContent?.includes('Reset demonstration'),
    );
    resetButton!.click();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));

    const element = getDemo();
    expect(element.querySelector('[role="alert"]')).toBeNull();
    expect(element.querySelector<HTMLInputElement>('#improved-full-name')?.value).toBe('');
    expect(element.textContent).not.toContain('Selected resume:');
    expect(document.activeElement).toBe(element.querySelector('#improved-full-name'));
  });
});
