import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';

const sampleStatement =
  'I build accessible web interfaces with Angular and React, and I led the frontend rework that turned our inconsistent design system into a documented one. I would like to bring that experience to the frontend platform team at Alderbrook Labs.';

describe('App', () => {
  let fixture: ComponentFixture<App>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the baseline fields and specified options', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;
    const labels = Array.from(baselineForm.querySelectorAll('label')).map((label) =>
      label.textContent?.trim(),
    );

    expect(element.querySelector('h1')?.textContent).toContain('Job application');
    expect(element.textContent).toContain('Alderbrook Labs');
    expect(labels).toHaveLength(8);
    expect(labels).toContain('Full name (required)');
    expect(labels).toContain('Email address (required)');
    expect(labels).toContain('Phone number (required)');
    expect(labels).toContain('Location (required)');
    expect(labels).toContain('Years of relevant experience (required)');
    expect(labels).toContain('Role (required)');
    expect(labels).toContain('Resume (required)');
    expect(labels).toContain('Application statement (required)');
    expect(element.querySelectorAll('#years-experience option')).toHaveLength(6);
    expect(element.querySelectorAll('#role option')).toHaveLength(10);
    expect(element.querySelector('#role option[value="Senior Frontend Engineer"]')).toBeTruthy();
  });

  it('keeps the baseline form accessible and links to the dropdown demonstration', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(
      baselineForm.querySelector('#role option[value="Senior Frontend Engineer"]'),
    ).toBeTruthy();
    expect(element.querySelector('a[href="#incomplete-role-dropdown"]')?.textContent).toContain(
      'incomplete required role list',
    );
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
  });

  it('keeps the baseline and all poor demonstrations while linking to the improved dropdown', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('app-keyboard-inaccessible-control')).toBeTruthy();
    expect(element.querySelector('app-lost-progress')).toBeTruthy();
    expect(element.querySelector('app-improved-required-dropdown')).toBeTruthy();
    expect(element.querySelector('a[href="#improved-required-dropdown"]')?.textContent).toContain(
      'truthful required role list',
    );
  });

  it('keeps the baseline and first demonstration while linking to name validation', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('a[href="#restrictive-name-validation"]')?.textContent).toContain(
      'restrictive name validation',
    );
  });

  it('keeps every poor demonstration while linking to improved name validation', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('app-keyboard-inaccessible-control')).toBeTruthy();
    expect(element.querySelector('app-lost-progress')).toBeTruthy();
    expect(element.querySelector('app-improved-name-validation')).toBeTruthy();
    expect(element.querySelector('a[href="#improved-name-validation"]')?.textContent).toContain(
      'flexible name validation',
    );
  });

  it('keeps the baseline and previous demonstrations while linking to submission errors', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('a[href="#generic-submission-error"]')?.textContent).toContain(
      'generic submission error and lost input',
    );
  });

  it('keeps every poor demonstration while linking to improved submission errors', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('app-keyboard-inaccessible-control')).toBeTruthy();
    expect(element.querySelector('app-lost-progress')).toBeTruthy();
    expect(element.querySelector('app-improved-submission-error')).toBeTruthy();
    expect(element.querySelector('a[href="#improved-submission-error"]')?.textContent).toContain(
      'recoverable submission error',
    );
  });

  it('keeps the baseline and previous demonstrations while linking to ambiguous submission state', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('a[href="#ambiguous-submission-state"]')?.textContent).toContain(
      'ambiguous submission state',
    );
  });

  it('keeps every poor demonstration while linking to improved submission status', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('app-keyboard-inaccessible-control')).toBeTruthy();
    expect(element.querySelector('app-lost-progress')).toBeTruthy();
    expect(element.querySelector('app-improved-ambiguous-submission-state')).toBeTruthy();
    expect(
      element.querySelector('a[href="#improved-ambiguous-submission-state"]')?.textContent,
    ).toContain('clear submission status');
  });

  it('keeps the baseline and previous demonstrations while linking to the keyboard barrier', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('app-keyboard-inaccessible-control')).toBeTruthy();
    expect(
      element.querySelector('a[href="#keyboard-inaccessible-control"]')?.textContent,
    ).toContain('keyboard-inaccessible resume upload');
  });

  it('keeps every poor demonstration while linking to improved keyboard access', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('app-keyboard-inaccessible-control')).toBeTruthy();
    expect(element.querySelector('app-lost-progress')).toBeTruthy();
    expect(element.querySelector('app-improved-keyboard-accessible-control')).toBeTruthy();
    expect(
      element.querySelector('a[href="#improved-keyboard-accessible-control"]')?.textContent,
    ).toContain('keyboard-operable resume upload');
  });

  it('keeps the baseline and previous demonstrations while linking to lost progress', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('app-keyboard-inaccessible-control')).toBeTruthy();
    expect(element.querySelector('app-lost-progress')).toBeTruthy();
    expect(element.querySelector('a[href="#lost-progress"]')?.textContent).toContain(
      'lost application progress',
    );
  });

  it('keeps every poor demonstration while linking to improved draft recovery', () => {
    const element = fixture.nativeElement as HTMLElement;
    const baselineForm = element.querySelector('form')!;

    expect(baselineForm.querySelectorAll('label')).toHaveLength(8);
    expect(element.querySelector('app-incomplete-required-dropdown')).toBeTruthy();
    expect(element.querySelector('app-restrictive-name-validation')).toBeTruthy();
    expect(element.querySelector('app-generic-submission-error')).toBeTruthy();
    expect(element.querySelector('app-ambiguous-submission-state')).toBeTruthy();
    expect(element.querySelector('app-keyboard-inaccessible-control')).toBeTruthy();
    expect(element.querySelector('app-lost-progress')).toBeTruthy();
    expect(element.querySelector('app-improved-lost-progress')).toBeTruthy();
    expect(element.querySelector('a[href="#improved-lost-progress"]')?.textContent).toContain(
      'recoverable application progress',
    );
  });

  it('keeps a selected resume file in form state', () => {
    const element = fixture.nativeElement as HTMLElement;
    const resumeInput = element.querySelector<HTMLInputElement>('#resume');
    const resume = new File(['fictional resume'], 'amara-obrien-nakamura-resume.pdf', {
      type: 'application/pdf',
    });

    Object.defineProperty(resumeInput!, 'files', { configurable: true, value: [resume] });
    resumeInput!.dispatchEvent(new Event('change'));

    expect(fixture.componentInstance.applicationForm.controls.resume.value).toBe(resume);
  });

  it('shows a required-field error for every empty baseline field', () => {
    const element = fixture.nativeElement as HTMLElement;
    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(element.querySelector('form')!.querySelectorAll('[id$="-error"]')).toHaveLength(8);
    expect(element.querySelector('#full-name-error')?.textContent).toContain(
      'Enter your full name',
    );
    expect(element.querySelector('#email-error')?.textContent).toContain('valid email address');
    expect(element.querySelector('#phone-error')?.textContent).toContain('at least 7 digits');
    expect(element.querySelector('#location-error')?.textContent).toContain('city and country');
    expect(element.querySelector('#years-experience-error')?.textContent).toContain(
      'Select your years',
    );
    expect(element.querySelector('#role-error')?.textContent).toContain('Select the role');
    expect(element.querySelector('#resume-error')?.textContent).toContain('Choose a resume');
    expect(element.querySelector('#application-statement-error')?.textContent).toContain(
      'Enter a statement',
    );
  });

  it('focuses the first invalid field after a failed submission', async () => {
    const element = fixture.nativeElement as HTMLElement;
    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.activeElement).toBe(element.querySelector('#full-name'));
  });

  it('preserves entered values when validation fails', () => {
    const element = fixture.nativeElement as HTMLElement;
    const fullName = element.querySelector<HTMLInputElement>('#full-name');
    const email = element.querySelector<HTMLInputElement>('#email');
    const phone = element.querySelector<HTMLInputElement>('#phone');
    const location = element.querySelector<HTMLInputElement>('#location');

    fullName!.value = "Amara O'Brien-Nakamura";
    fullName!.dispatchEvent(new Event('input'));
    email!.value = 'not-an-email';
    email!.dispatchEvent(new Event('input'));
    phone!.value = '123456';
    phone!.dispatchEvent(new Event('input'));
    location!.value = 'Nairobi, Kenya';
    location!.dispatchEvent(new Event('input'));

    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fullName!.value).toBe("Amara O'Brien-Nakamura");
    expect(email!.value).toBe('not-an-email');
    expect(phone!.value).toBe('123456');
    expect(location!.value).toBe('Nairobi, Kenya');
    expect(element.querySelector('#email-error')?.textContent).toContain('valid email address');
    expect(element.querySelector('#phone-error')?.textContent).toContain('at least 7 digits');
  });

  it('rejects invalid email, phone, resume, and statement values', () => {
    const element = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.applicationForm.setValue({
      fullName: "Amara O'Brien-Nakamura",
      email: 'invalid-email',
      phone: '123456',
      location: 'Nairobi, Kenya',
      yearsExperience: '7-9 years',
      role: 'Senior Frontend Engineer',
      resume: new File(['not a pdf'], 'resume.txt', { type: 'text/plain' }),
      applicationStatement: 'a'.repeat(1501),
    });

    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(element.querySelector('#email-error')?.textContent).toContain('valid email address');
    expect(element.querySelector('#phone-error')?.textContent).toContain('at least 7 digits');
    expect(element.querySelector('#resume-error')?.textContent).toContain('PDF resume');
    expect(element.querySelector('#application-statement-error')?.textContent).toContain(
      '1500 characters',
    );
  });

  it('rejects a resume larger than 5 MB', () => {
    const element = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.applicationForm.setValue({
      fullName: "Amara O'Brien-Nakamura",
      email: 'amara.obrien@example.test',
      phone: '+44 7700 900123',
      location: 'Nairobi, Kenya',
      yearsExperience: '7-9 years',
      role: 'Senior Frontend Engineer',
      resume: new File(['x'], 'resume.pdf', { type: 'application/pdf' }),
      applicationStatement: sampleStatement,
    });
    fixture.componentInstance.applicationForm.controls.resume.setValue(
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'resume.pdf', { type: 'application/pdf' }),
    );

    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(element.querySelector('#resume-error')?.textContent).toContain('no larger than 5 MB');
  });

  it('shows pending state and confirms a successful mock submission', async () => {
    const element = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.applicationForm.setValue({
      fullName: "Amara O'Brien-Nakamura",
      email: 'amara.obrien@example.test',
      phone: '+44 7700 900123',
      location: 'Nairobi, Kenya',
      yearsExperience: '7-9 years',
      role: 'Senior Frontend Engineer',
      resume: new File(['fictional resume'], 'amara-obrien-nakamura-resume.pdf', {
        type: 'application/pdf',
      }),
      applicationStatement: sampleStatement,
    });

    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Submitting your application',
    );
    expect(element.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);

    await new Promise((resolve) => setTimeout(resolve, 600));
    fixture.detectChanges();

    expect(element.querySelector('#success-heading')?.textContent).toContain(
      'Application submitted',
    );
    expect(element.querySelector('strong')?.textContent).toBe('KSTL-TEST-0001');
  });
});
