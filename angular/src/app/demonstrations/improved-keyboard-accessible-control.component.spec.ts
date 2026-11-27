import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ImprovedKeyboardAccessibleControlComponent } from './improved-keyboard-accessible-control.component';

describe('ImprovedKeyboardAccessibleControlComponent', () => {
  let fixture: ComponentFixture<ImprovedKeyboardAccessibleControlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImprovedKeyboardAccessibleControlComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImprovedKeyboardAccessibleControlComponent);
    fixture.detectChanges();
  });

  function getDemo(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function getFileInput(): HTMLInputElement {
    return getDemo().querySelector<HTMLInputElement>('#improved-keyboard-file-input')!;
  }

  function selectResume(): void {
    const input = getFileInput();
    const resume = new File(['fictional resume'], 'amara-obrien-nakamura-resume.pdf', {
      type: 'application/pdf',
    });

    let selectedFiles: File[] = [resume];
    Object.defineProperty(input, 'files', {
      configurable: true,
      get: () => selectedFiles,
    });
    const valueDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!;
    Object.defineProperty(input, 'value', {
      configurable: true,
      get: () => valueDescriptor.get!.call(input),
      set: (value: string) => {
        if (value === '') {
          selectedFiles = [];
        }
        valueDescriptor.set!.call(input, value);
      },
    });
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  it('renders a native labelled file input that is exposed to assistive technology', () => {
    const element = getDemo();
    const input = getFileInput();
    const label = element.querySelector<HTMLLabelElement>(
      'label[for="improved-keyboard-file-input"]',
    );

    expect(element.querySelector('#improved-keyboard-accessible-control')).toBeTruthy();
    expect(element.textContent).toContain('Improved UX demonstration 5');
    expect(element.textContent).toContain('native labelled file input');
    expect(input).toBeTruthy();
    expect(input.type).toBe('file');
    expect(input.accept).toBe('.pdf,application/pdf');
    expect(input.required).toBe(true);
    expect(label?.textContent?.trim()).toBe('Resume (required)');
    expect(input.getAttribute('aria-hidden')).toBeNull();
    expect(input.getAttribute('tabindex')).toBeNull();
    expect(input.tabIndex).toBe(0);
    expect(input.className).toContain('focus-visible:ring-2');
    expect(input.getAttribute('aria-describedby')).toContain(
      'improved-keyboard-upload-instructions',
    );
    expect(input.getAttribute('aria-describedby')).toContain('improved-keyboard-upload-result');
  });

  it('announces the selected file through the status region', () => {
    const status = getDemo().querySelector('[role="status"]');

    expect(status?.getAttribute('aria-live')).toBe('polite');
    expect(status?.textContent?.trim()).toBe('No resume selected yet.');

    selectResume();

    expect(status?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Selected resume: amara-obrien-nakamura-resume.pdf',
    );
  });

  it('clears the selection and returns focus to the upload control on reset', () => {
    vi.useFakeTimers();

    try {
      selectResume();

      const resetButton = getDemo().querySelector<HTMLButtonElement>(
        '#improved-keyboard-demo-reset-button',
      );
      resetButton!.click();
      fixture.detectChanges();
      vi.advanceTimersByTime(0);

      const status = getDemo().querySelector('[role="status"]');
      expect(status?.textContent?.trim()).toBe('No resume selected yet.');
      expect(getFileInput().files).toHaveLength(0);
      expect(document.activeElement).toBe(getFileInput());
    } finally {
      vi.useRealTimers();
    }
  });
});
