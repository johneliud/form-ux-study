import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImprovedNameValidationComponent } from './improved-name-validation.component';

describe('ImprovedNameValidationComponent', () => {
  let fixture: ComponentFixture<ImprovedNameValidationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImprovedNameValidationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImprovedNameValidationComponent);
    fixture.detectChanges();
  });

  function getDemo(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function selectExample(name: string): void {
    const button = Array.from(getDemo().querySelectorAll<HTMLButtonElement>('button')).find(
      (candidate) => candidate.textContent?.trim() === `Try ${name}`,
    );

    button!.click();
    fixture.detectChanges();
  }

  function setName(name: string): void {
    const input = getDemo().querySelector<HTMLInputElement>('#improved-name');
    input!.value = name;
    input!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function submitDemonstration(): void {
    getDemo()
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  it('explains the flexible rule and exposes an accessible required field', () => {
    const element = getDemo();

    expect(element.textContent).toContain('Required after trimming whitespace');
    expect(element.textContent).toContain(
      'no word-count minimum, character allowlist, or alphabet restriction',
    );
    expect(element.querySelector('label[for="improved-name"]')?.textContent).toContain(
      'Full name (required)',
    );
    expect(element.querySelector('#improved-name')?.getAttribute('required')).not.toBeNull();
    expect(element.querySelector('#improved-name')?.getAttribute('autocomplete')).toBe('name');
  });

  it.each(["Amara O'Brien-Nakamura", "O'Connor", 'Anne-Marie', 'José', 'Amina Otieno'])(
    'accepts the legitimate name %s',
    (name) => {
      selectExample(name);
      submitDemonstration();

      const element = getDemo();
      expect(element.querySelector('#improved-name-error')).toBeNull();
      expect(element.querySelector<HTMLInputElement>('#improved-name')?.value).toBe(name);
      expect(element.querySelector('[role="status"]')?.textContent).toContain(name);
      expect(element.querySelector('[role="status"]')?.textContent).toContain(
        'accurate application',
      );
    },
  );

  it('rejects an empty required name and moves focus to the field', async () => {
    submitDemonstration();

    const element = getDemo();
    expect(element.querySelector('#improved-name-error')?.textContent).toContain(
      'Enter your full name.',
    );
    expect(element.querySelector('#improved-name')?.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('[role="status"]')).toBeNull();

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.activeElement).toBe(element.querySelector('#improved-name'));
  });

  it('rejects a whitespace-only name and preserves the entered value', () => {
    setName('   ');
    submitDemonstration();

    const element = getDemo();
    expect(element.querySelector('#improved-name-error')?.textContent).toContain(
      'Enter your full name.',
    );
    expect(element.querySelector<HTMLInputElement>('#improved-name')?.value).toBe('   ');
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('clears a previous failure when a valid name is entered', () => {
    submitDemonstration();
    expect(getDemo().querySelector('#improved-name-error')).toBeTruthy();

    setName("O'Connor");
    fixture.detectChanges();

    expect(getDemo().querySelector('#improved-name-error')).toBeNull();
    expect(getDemo().querySelector<HTMLInputElement>('#improved-name')?.value).toBe("O'Connor");
  });
});
