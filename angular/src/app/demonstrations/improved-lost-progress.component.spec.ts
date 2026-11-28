import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ImprovedLostProgressComponent } from './improved-lost-progress.component';

const DRAFT_STORAGE_KEY = 'alderbrook-labs-application-draft';

describe('ImprovedLostProgressComponent', () => {
  let fixture: ComponentFixture<ImprovedLostProgressComponent>;

  beforeEach(async () => {
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ImprovedLostProgressComponent],
    }).compileComponents();
  });

  afterEach(() => {
    sessionStorage.clear();
    vi.useRealTimers();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(ImprovedLostProgressComponent);
    fixture.detectChanges();
  }

  function getDemo(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function getStatusText(): string {
    return (
      getDemo().querySelector('[role="status"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
    );
  }

  function setTextValue(id: string, value: string): void {
    const input = getDemo().querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function setSelectValue(id: string, value: string): void {
    const select = getDemo().querySelector<HTMLSelectElement>(`#${id}`)!;
    select.value = value;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  it('renders the shared fields and the empty draft state', () => {
    createComponent();

    const element = getDemo();
    const form = element.querySelector('#improved-lost-progress form')!;
    const labels = Array.from(form.querySelectorAll('label')).map((label) =>
      label.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(element.textContent).toContain('Improved UX demonstration 6');
    expect(element.textContent).toContain('saved to');
    expect(element.textContent).toContain('this browser session as a draft');
    expect(labels).toHaveLength(8);
    expect(labels).toContain('Full name (required)');
    expect(labels).toContain('Email address (required)');
    expect(labels).toContain('Phone number (required)');
    expect(labels).toContain('Location (required)');
    expect(labels).toContain('Years of relevant experience (required)');
    expect(labels).toContain('Role (required)');
    expect(labels).toContain('Resume (required)');
    expect(labels).toContain('Application statement (required)');
    expect(getStatusText()).toContain('No draft saved yet.');
    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();
  });

  it('saves entered values to session storage and reports the saved state', () => {
    vi.useFakeTimers();
    createComponent();

    setTextValue('improved-lost-progress-full-name', "Amara O'Brien-Nakamura");
    expect(getStatusText()).toContain('Saving draft…');
    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();

    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    const storedDraft = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? '{}');
    expect(storedDraft.version).toBe(1);
    expect(storedDraft.values.fullName).toBe("Amara O'Brien-Nakamura");
    expect(storedDraft.values.email).toBe('');
    expect(getStatusText()).toContain('Draft saved in this browser session.');
  });

  it('stores the select values and never stores file contents', () => {
    vi.useFakeTimers();
    createComponent();

    setSelectValue('improved-lost-progress-years-experience', '7-9 years');
    setSelectValue('improved-lost-progress-role', 'Senior Frontend Engineer');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    const storedDraft = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? '{}');
    expect(storedDraft.values.yearsExperience).toBe('7-9 years');
    expect(storedDraft.values.role).toBe('Senior Frontend Engineer');
    expect(Object.keys(storedDraft.values)).not.toContain('resume');
    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).not.toContain('amara-obrien');
  });

  it('restores a saved draft when the demonstration is reopened', () => {
    sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        values: {
          fullName: "Amara O'Brien-Nakamura",
          email: 'amara.obrien@example.test',
          phone: '+44 7700 900123',
          location: 'Nairobi, Kenya',
          yearsExperience: '7-9 years',
          role: 'Senior Frontend Engineer',
          applicationStatement: 'I build accessible web interfaces.',
        },
      }),
    );

    createComponent();

    const element = getDemo();
    expect(
      element.querySelector<HTMLInputElement>('#improved-lost-progress-full-name')?.value,
    ).toBe("Amara O'Brien-Nakamura");
    expect(element.querySelector<HTMLInputElement>('#improved-lost-progress-email')?.value).toBe(
      'amara.obrien@example.test',
    );
    expect(
      element.querySelector<HTMLSelectElement>('#improved-lost-progress-years-experience')?.value,
    ).toBe('7-9 years');
    expect(element.querySelector<HTMLSelectElement>('#improved-lost-progress-role')?.value).toBe(
      'Senior Frontend Engineer',
    );
    expect(getStatusText()).toContain('Draft restored from this browser session.');
    expect(getStatusText()).toContain('Re-attach your resume');
  });

  it('ignores malformed stored data without breaking the demonstration', () => {
    sessionStorage.setItem(DRAFT_STORAGE_KEY, 'not-json');

    expect(() => createComponent()).not.toThrow();
    expect(
      getDemo().querySelector<HTMLInputElement>('#improved-lost-progress-full-name')?.value,
    ).toBe('');
    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();
    expect(getStatusText()).toContain('No draft saved yet.');
  });

  it('ignores stored values with the wrong shape', () => {
    sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ version: 2, values: 'nope' }));

    createComponent();

    expect(
      getDemo().querySelector<HTMLInputElement>('#improved-lost-progress-full-name')?.value,
    ).toBe('');
    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();
  });

  it('discards the draft and clears both the form and the stored draft', () => {
    vi.useFakeTimers();
    createComponent();

    setTextValue('improved-lost-progress-full-name', "Amara O'Brien-Nakamura");
    vi.advanceTimersByTime(300);
    fixture.detectChanges();
    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).not.toBeNull();

    getDemo().querySelector<HTMLButtonElement>('#improved-lost-progress-discard-button')?.click();
    fixture.detectChanges();

    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();
    expect(
      getDemo().querySelector<HTMLInputElement>('#improved-lost-progress-full-name')?.value,
    ).toBe('');
    expect(getStatusText()).toContain('Draft discarded.');
  });

  it('keeps the draft discarded after the pending save delay elapses', () => {
    vi.useFakeTimers();
    createComponent();

    setTextValue('improved-lost-progress-full-name', "Amara O'Brien-Nakamura");
    vi.advanceTimersByTime(300);
    fixture.detectChanges();
    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).not.toBeNull();

    getDemo().querySelector<HTMLButtonElement>('#improved-lost-progress-discard-button')?.click();
    fixture.detectChanges();

    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    expect(sessionStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();
    expect(getStatusText()).toContain('Draft discarded.');
  });

  it('saves again after the applicant edits a discarded draft', () => {
    vi.useFakeTimers();
    createComponent();

    setTextValue('improved-lost-progress-full-name', "Amara O'Brien-Nakamura");
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    getDemo().querySelector<HTMLButtonElement>('#improved-lost-progress-discard-button')?.click();
    fixture.detectChanges();

    setTextValue('improved-lost-progress-full-name', "Amara O'Brien-Nakamura");
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    const storedDraft = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? '{}');
    expect(storedDraft.values.fullName).toBe("Amara O'Brien-Nakamura");
    expect(getStatusText()).toContain('Draft saved in this browser session.');
  });
});
