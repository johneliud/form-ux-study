import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { KeyboardInaccessibleControlComponent } from './keyboard-inaccessible-control.component';

describe('KeyboardInaccessibleControlComponent', () => {
  let fixture: ComponentFixture<KeyboardInaccessibleControlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KeyboardInaccessibleControlComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(KeyboardInaccessibleControlComponent);
    fixture.detectChanges();
  });

  function getDemo(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function getUploadTarget(): HTMLElement {
    return getDemo().querySelector<HTMLElement>('#keyboard-upload-target')!;
  }

  function getFileInput(): HTMLInputElement {
    return getDemo().querySelector<HTMLInputElement>('#keyboard-demo-file-input')!;
  }

  function attachSampleResume(): void {
    const fileInput = getFileInput();
    const resume = new File(['fictional resume'], 'amara-obrien-nakamura-resume.pdf', {
      type: 'application/pdf',
    });

    Object.defineProperty(fileInput, 'files', { configurable: true, value: [resume] });
    fileInput.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  it('renders the custom upload target and accessibility explanation', () => {
    const element = getDemo();

    expect(element.textContent).toContain('Resume upload cannot be reached by keyboard');
    expect(element.textContent).toContain('omitted from the keyboard tab order');
    expect(element.textContent).toContain('impossible to complete');
    expect(element.querySelector('#keyboard-upload-label')?.textContent).toContain(
      'Resume (required)',
    );
    expect(getUploadTarget().getAttribute('role')).toBe('button');
    expect(getUploadTarget().getAttribute('tabindex')).toBeNull();
    expect(getFileInput().getAttribute('tabindex')).toBe('-1');
    expect(getFileInput().getAttribute('aria-hidden')).toBe('true');
  });

  it('opens the file chooser and records the selected file when clicked with a mouse', () => {
    const fileInput = getFileInput();
    const clickSpy = vi.spyOn(fileInput, 'click');

    getUploadTarget().click();

    expect(clickSpy).toHaveBeenCalledOnce();

    attachSampleResume();

    expect(getDemo().querySelector('#keyboard-upload-result')?.textContent).toContain(
      'Selected resume: amara-obrien-nakamura-resume.pdf',
    );
  });

  it('omits the upload target from the normal tab order', () => {
    const focusableElements = Array.from(
      getDemo().querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );

    expect(focusableElements).not.toContain(getUploadTarget());
    expect(focusableElements).not.toContain(getFileInput());
  });

  it('resets the selected file for another reproduction', async () => {
    attachSampleResume();

    const resetButton = Array.from(getDemo().querySelectorAll('button')).find((candidate) =>
      candidate.textContent?.includes('Reset demonstration'),
    );
    resetButton!.click();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));

    const element = getDemo();
    expect(element.querySelector('#keyboard-upload-result')?.textContent).toContain(
      'No resume selected',
    );
    expect(document.activeElement).toBe(element.querySelector('#keyboard-demo-reset-button'));
  });
});
