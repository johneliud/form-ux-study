import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { LostProgressComponent } from './lost-progress.component';

describe('LostProgressComponent', () => {
  let fixture: ComponentFixture<LostProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LostProgressComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LostProgressComponent);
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
    const resumeInput = getDemo().querySelector<HTMLInputElement>('#lost-progress-resume');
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

  function resetDemonstration(): void {
    getDemo().querySelector<HTMLButtonElement>('#lost-progress-reset-button')!.click();
    fixture.detectChanges();
  }

  it('renders the shared application fields and progress-loss explanation', () => {
    const element = getDemo();
    const form = element.querySelector('#lost-progress form')!;
    const labels = Array.from(form.querySelectorAll('label')).map((label) =>
      label.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(element.textContent).toContain('Application progress disappears on refresh');
    expect(element.textContent).toContain(
      'discards every entered value without warning or recovery',
    );
    expect(element.textContent).toContain('Reproduce the loss');
    expect(labels).toHaveLength(8);
    expect(labels).toContain('Full name (required)');
    expect(labels).toContain('Email address (required)');
    expect(labels).toContain('Phone number (required)');
    expect(labels).toContain('Location (required)');
    expect(labels).toContain('Years of relevant experience (required)');
    expect(labels).toContain('Role (required)');
    expect(labels).toContain('Resume (required)');
    expect(labels).toContain('Application statement (required)');
    expect(form.querySelectorAll('#lost-progress-years-experience option')).toHaveLength(6);
    expect(form.querySelectorAll('#lost-progress-role option')).toHaveLength(10);
    expect(
      form.querySelector('#lost-progress-role option[value="Senior Frontend Engineer"]'),
    ).toBeTruthy();
  });

  it('fills the shared fictional candidate details without writing them to browser storage', () => {
    const localStorageLength = localStorage.length;
    const sessionStorageLength = sessionStorage.length;

    fillSampleDetails();

    const element = getDemo();
    expect(element.querySelector<HTMLInputElement>('#lost-progress-full-name')?.value).toBe(
      "Amara O'Brien-Nakamura",
    );
    expect(element.querySelector<HTMLInputElement>('#lost-progress-email')?.value).toBe(
      'amara.obrien@example.test',
    );
    expect(element.querySelector<HTMLInputElement>('#lost-progress-phone')?.value).toBe(
      '+44 7700 900123',
    );
    expect(element.querySelector<HTMLInputElement>('#lost-progress-location')?.value).toBe(
      'Nairobi, Kenya',
    );
    expect(element.querySelector<HTMLSelectElement>('#lost-progress-years-experience')?.value).toBe(
      '7-9 years',
    );
    expect(element.querySelector<HTMLSelectElement>('#lost-progress-role')?.value).toBe(
      'Senior Frontend Engineer',
    );
    expect(
      element.querySelector<HTMLTextAreaElement>('#lost-progress-application-statement')?.value,
    ).toContain('I build accessible web interfaces');
    expect(localStorage.length).toBe(localStorageLength);
    expect(sessionStorage.length).toBe(sessionStorageLength);
  });

  it('keeps the selected resume visible until the page is reloaded', () => {
    attachSampleResume();

    expect(getDemo().textContent).toContain('amara-obrien-nakamura-resume.pdf');
    expect(getDemo().querySelector<HTMLInputElement>('#lost-progress-resume')?.files).toHaveLength(
      1,
    );
  });

  it('resets the form and selected resume for another reproduction', async () => {
    vi.useFakeTimers();

    try {
      fillSampleDetails();
      attachSampleResume();

      resetDemonstration();
      await vi.advanceTimersByTimeAsync(0);

      const element = getDemo();
      expect(element.querySelector<HTMLInputElement>('#lost-progress-full-name')?.value).toBe('');
      expect(element.querySelector<HTMLInputElement>('#lost-progress-email')?.value).toBe('');
      expect(element.querySelector<HTMLInputElement>('#lost-progress-phone')?.value).toBe('');
      expect(element.querySelector<HTMLInputElement>('#lost-progress-location')?.value).toBe('');
      expect(
        element.querySelector<HTMLSelectElement>('#lost-progress-years-experience')?.value,
      ).toBe('');
      expect(element.querySelector<HTMLSelectElement>('#lost-progress-role')?.value).toBe('');
      expect(
        element.querySelector<HTMLTextAreaElement>('#lost-progress-application-statement')?.value,
      ).toBe('');
      expect(element.querySelector<HTMLInputElement>('#lost-progress-resume')?.files).toHaveLength(
        0,
      );
      expect(element.textContent).not.toContain('Selected resume:');
      expect(document.activeElement).toBe(element.querySelector('#lost-progress-full-name'));
    } finally {
      vi.useRealTimers();
    }
  });
});
