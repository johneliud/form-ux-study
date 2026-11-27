import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImprovedRequiredDropdownComponent } from './improved-required-dropdown.component';

describe('ImprovedRequiredDropdownComponent', () => {
  let fixture: ComponentFixture<ImprovedRequiredDropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImprovedRequiredDropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImprovedRequiredDropdownComponent);
    fixture.detectChanges();
  });

  function getDemo(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function selectRole(role: string): void {
    const roleSelect = getDemo().querySelector<HTMLSelectElement>('#improved-demonstration-role');
    roleSelect!.value = role;
    roleSelect!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function setAlternativeRole(role: string): void {
    const alternativeInput = getDemo().querySelector<HTMLInputElement>(
      '#improved-demonstration-alternative-role',
    );
    alternativeInput!.value = role;
    alternativeInput!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function submitDemonstration(): void {
    getDemo()
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  it('renders the applicant context and every open role with a truthful fallback', () => {
    const element = getDemo();
    const options = Array.from(element.querySelectorAll('#improved-demonstration-role option')).map(
      (option) => option.getAttribute('value'),
    );

    expect(element.textContent).toContain("Amara O'Brien-Nakamura");
    expect(element.textContent).toContain('amara.obrien@example.test');
    expect(element.textContent).toContain('+44 7700 900123');
    expect(element.textContent).toContain('Nairobi, Kenya');
    expect(element.textContent).toContain('7-9 years');
    expect(element.textContent).toContain('Senior Frontend Engineer');
    expect(element.textContent).toContain('amara-obrien-nakamura-resume.pdf');
    expect(options).toEqual([
      '',
      'Frontend Engineer',
      'Senior Frontend Engineer',
      'Backend Engineer',
      'Senior Backend Engineer',
      'Full-Stack Engineer',
      'Mobile Engineer',
      'Platform Engineer',
      'Data Engineer',
      'Engineering Manager',
      'Other / not listed',
    ]);
    expect(
      element.querySelector('#improved-demonstration-role')?.getAttribute('required'),
    ).not.toBeNull();
    expect(element.querySelector('#improved-demonstration-alternative-role')).toBeNull();
  });

  it('allows the applicant to submit the accurate role', () => {
    selectRole('Senior Frontend Engineer');
    submitDemonstration();

    const element = getDemo();
    expect(element.querySelector('#improved-demonstration-role-error')).toBeNull();
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Senior Frontend Engineer',
    );
    expect(element.querySelector('[role="status"]')?.textContent).toContain('accurate application');
  });

  it('reveals a required alternative field only when the fallback is selected', async () => {
    selectRole('Other / not listed');

    const element = getDemo();
    const alternativeInput = element.querySelector<HTMLInputElement>(
      '#improved-demonstration-alternative-role',
    );
    expect(alternativeInput).toBeTruthy();
    expect(alternativeInput?.getAttribute('required')).not.toBeNull();
    expect(element.querySelector('#improved-demonstration-alternative-role-error')).toBeNull();

    submitDemonstration();

    expect(
      element.querySelector('#improved-demonstration-alternative-role-error')?.textContent,
    ).toContain('Enter the role you are applying for.');
    expect(alternativeInput?.getAttribute('aria-invalid')).toBe('true');

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.activeElement).toBe(alternativeInput);
  });

  it('preserves the selected role and entered alternative when validation fails', () => {
    selectRole('Other / not listed');
    setAlternativeRole('   ');
    submitDemonstration();

    const element = getDemo();
    expect(element.querySelector<HTMLSelectElement>('#improved-demonstration-role')?.value).toBe(
      'Other / not listed',
    );
    expect(
      element.querySelector<HTMLInputElement>('#improved-demonstration-alternative-role')?.value,
    ).toBe('   ');
    expect(
      element.querySelector('#improved-demonstration-alternative-role-error')?.textContent,
    ).toContain('Enter the role you are applying for.');
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('retains the alternative value in form state when the role selection changes', () => {
    selectRole('Other / not listed');
    setAlternativeRole('Accessibility Engineer');

    selectRole('Frontend Engineer');
    expect(getDemo().querySelector('#improved-demonstration-alternative-role')).toBeNull();

    selectRole('Other / not listed');
    expect(
      getDemo().querySelector<HTMLInputElement>('#improved-demonstration-alternative-role')?.value,
    ).toBe('Accessibility Engineer');
  });

  it('submits a retained alternative as the accurate answer', () => {
    selectRole('Other / not listed');
    setAlternativeRole('Accessibility Engineer');
    submitDemonstration();

    const element = getDemo();
    expect(element.querySelector('#improved-demonstration-alternative-role-error')).toBeNull();
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Accessibility Engineer',
    );
    expect(element.querySelector('[role="status"]')?.textContent).toContain('accurate application');
  });
});
