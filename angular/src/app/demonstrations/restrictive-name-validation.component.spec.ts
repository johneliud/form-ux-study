import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RestrictiveNameValidationComponent } from './restrictive-name-validation.component';

describe('RestrictiveNameValidationComponent', () => {
  let fixture: ComponentFixture<RestrictiveNameValidationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RestrictiveNameValidationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RestrictiveNameValidationComponent);
    fixture.detectChanges();
  });

  it('explains the broken rule and exposes an accessible name field', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Name validation rejects legitimate names');
    expect(element.textContent).toContain('inclusion barrier and an accessibility problem');
    expect(element.textContent).toContain('/^[A-Za-z ]+$/');
    expect(element.querySelector('label[for="name"]')?.textContent).toContain(
      'Full name (required)',
    );
    expect(element.querySelector('#name')?.getAttribute('required')).not.toBeNull();
    expect(element.querySelector('#name')?.getAttribute('aria-describedby')).toBe(
      'name-help name-error',
    );
  });

  for (const example of ["Amara O'Brien-Nakamura", "O'Connor", 'Anne-Marie', 'José']) {
    it(`rejects ${example} and focuses the name field`, async () => {
      const element = fixture.nativeElement as HTMLElement;
      const exampleButton = Array.from(element.querySelectorAll('button')).find((button) =>
        button.textContent?.includes(`Try ${example}`),
      );

      exampleButton!.click();
      fixture.detectChanges();

      expect(element.querySelector<HTMLInputElement>('#name')?.value).toBe(example);
      expect(element.querySelector('#name-error')).toBeNull();

      element
        .querySelector('form')
        ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      fixture.detectChanges();

      expect(element.querySelector('#name-error')?.textContent).toContain(
        'Use only letters A-Z and spaces.',
      );
      expect(element.querySelector('#name')?.getAttribute('aria-invalid')).toBe('true');

      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(document.activeElement).toBe(element.querySelector('#name'));
    });
  }

  it('accepts an ordinary English name that matches the broken rule', () => {
    const element = fixture.nativeElement as HTMLElement;
    const exampleButton = Array.from(element.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Try Amina Otieno'),
    );

    exampleButton!.click();
    fixture.detectChanges();
    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(element.querySelector<HTMLInputElement>('#name')?.value).toBe('Amina Otieno');
    expect(element.querySelector('#name-error')).toBeNull();
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'This name passes the restrictive validation rule.',
    );
  });
});
