import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GenericSubmissionErrorComponent } from './generic-submission-error.component';

describe('GenericSubmissionErrorComponent', () => {
  let fixture: ComponentFixture<GenericSubmissionErrorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenericSubmissionErrorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GenericSubmissionErrorComponent);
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
    const resumeInput = getDemo().querySelector<HTMLInputElement>('#generic-resume');
    const resume = new File(['fictional resume'], 'amara-obrien-nakamura-resume.pdf', {
      type: 'application/pdf',
    });

    Object.defineProperty(resumeInput!, 'files', { configurable: true, value: [resume] });
    resumeInput!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function submitDemonstration(): void {
    getDemo()
      .querySelector('#generic-submission-error form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  it('renders the shared application fields and failure explanation', () => {
    const element = getDemo();
    const form = element.querySelector('#generic-submission-error form')!;
    const labels = Array.from(form.querySelectorAll('label')).map((label) =>
      label.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(element.textContent).toContain('Submission fails and erases the application');
    expect(element.textContent).toContain('Something went wrong.');
    expect(element.textContent).toContain('substantial repeated effort');
    expect(labels).toHaveLength(8);
    expect(labels).toContain('Full name (required)');
    expect(labels).toContain('Email address (required)');
    expect(labels).toContain('Phone number (required)');
    expect(labels).toContain('Location (required)');
    expect(labels).toContain('Years of relevant experience (required)');
    expect(labels).toContain('Role (required)');
    expect(labels).toContain('Resume (required)');
    expect(labels).toContain('Application statement (required)');
    expect(form.querySelectorAll('#generic-years-experience option')).toHaveLength(6);
    expect(form.querySelectorAll('#generic-role option')).toHaveLength(10);
    expect(
      form.querySelector('#generic-role option[value="Senior Frontend Engineer"]'),
    ).toBeTruthy();
  });

  it('fills the shared fictional candidate details', () => {
    fillSampleDetails();

    const element = getDemo();
    expect(element.querySelector<HTMLInputElement>('#generic-full-name')?.value).toBe(
      "Amara O'Brien-Nakamura",
    );
    expect(element.querySelector<HTMLInputElement>('#generic-email')?.value).toBe(
      'amara.obrien@example.test',
    );
    expect(element.querySelector<HTMLInputElement>('#generic-phone')?.value).toBe(
      '+44 7700 900123',
    );
    expect(element.querySelector<HTMLInputElement>('#generic-location')?.value).toBe(
      'Nairobi, Kenya',
    );
    expect(element.querySelector<HTMLSelectElement>('#generic-years-experience')?.value).toBe(
      '7-9 years',
    );
    expect(element.querySelector<HTMLSelectElement>('#generic-role')?.value).toBe(
      'Senior Frontend Engineer',
    );
    expect(
      element.querySelector<HTMLTextAreaElement>('#generic-application-statement')?.value,
    ).toContain('I build accessible web interfaces');
  });

  it('fails deterministically, shows a generic error, and clears the entered values', async () => {
    fillSampleDetails();
    attachSampleResume();
    submitDemonstration();

    expect(getDemo().querySelector('[role="status"]')?.textContent).toContain(
      'Submitting your application',
    );
    expect(getDemo().querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(
      true,
    );

    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();

    const element = getDemo();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Something went wrong.');
    expect(element.querySelector<HTMLInputElement>('#generic-full-name')?.value).toBe('');
    expect(element.querySelector<HTMLInputElement>('#generic-email')?.value).toBe('');
    expect(element.querySelector<HTMLInputElement>('#generic-phone')?.value).toBe('');
    expect(element.querySelector<HTMLInputElement>('#generic-location')?.value).toBe('');
    expect(element.querySelector<HTMLSelectElement>('#generic-years-experience')?.value).toBe('');
    expect(element.querySelector<HTMLSelectElement>('#generic-role')?.value).toBe('');
    expect(
      element.querySelector<HTMLTextAreaElement>('#generic-application-statement')?.value,
    ).toBe('');
    expect(element.textContent).not.toContain('Selected resume:');

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(document.activeElement).toBe(element.querySelector('[role="alert"]'));
  });

  it('can fail repeatedly and then reset for another reproduction', async () => {
    fillSampleDetails();
    attachSampleResume();
    submitDemonstration();
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();

    fillSampleDetails();
    attachSampleResume();
    submitDemonstration();
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();

    expect(getDemo().querySelector('[role="alert"]')?.textContent).toContain(
      'Something went wrong.',
    );
    expect(getDemo().querySelector<HTMLInputElement>('#generic-full-name')?.value).toBe('');

    const resetButton = Array.from(getDemo().querySelectorAll('button')).find((candidate) =>
      candidate.textContent?.includes('Reset demonstration'),
    );
    resetButton!.click();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(getDemo().querySelector('[role="alert"]')).toBeNull();
    expect(getDemo().querySelector<HTMLInputElement>('#generic-full-name')?.value).toBe('');
    expect(document.activeElement).toBe(getDemo().querySelector('#generic-full-name'));
  });
});
