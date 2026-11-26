import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IncompleteRequiredDropdownComponent } from './incomplete-required-dropdown.component';

describe('IncompleteRequiredDropdownComponent', () => {
  let fixture: ComponentFixture<IncompleteRequiredDropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncompleteRequiredDropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IncompleteRequiredDropdownComponent);
    fixture.detectChanges();
  });

  it('renders the applicant context and excludes the accurate role', () => {
    const element = fixture.nativeElement as HTMLElement;
    const options = Array.from(element.querySelectorAll('#demonstration-role option')).map(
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
      'Backend Engineer',
      'Full-Stack Engineer',
      'Mobile Engineer',
      'Platform Engineer',
      'Data Engineer',
    ]);
    expect(
      element.querySelector('#demonstration-role option[value="Senior Frontend Engineer"]'),
    ).toBeNull();
    expect(element.querySelector('#demonstration-role')?.getAttribute('required')).not.toBeNull();
  });

  it('shows the required error and focuses the role field after an empty submission', async () => {
    const element = fixture.nativeElement as HTMLElement;
    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(element.querySelector('#demonstration-role-error')?.textContent).toContain(
      'Select the role.',
    );
    expect(element.querySelector('#demonstration-role')?.getAttribute('aria-invalid')).toBe('true');

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.activeElement).toBe(element.querySelector('#demonstration-role'));
  });

  it('allows an available but inaccurate role to pass validation', () => {
    const element = fixture.nativeElement as HTMLElement;
    const role = element.querySelector<HTMLSelectElement>('#demonstration-role');

    role!.value = 'Frontend Engineer';
    role!.dispatchEvent(new Event('change'));
    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(element.querySelector('#demonstration-role-error')).toBeNull();
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Frontend Engineer');
    expect(element.querySelector('[role="status"]')?.textContent).toContain('inaccurate');
  });
});
