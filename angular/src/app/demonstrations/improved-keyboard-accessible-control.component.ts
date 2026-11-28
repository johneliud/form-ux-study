import { Component, ElementRef, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-improved-keyboard-accessible-control',
  host: { style: 'display: block' },
  templateUrl: './improved-keyboard-accessible-control.component.html',
})
export class ImprovedKeyboardAccessibleControlComponent {
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('improvedKeyboardFileInput');

  protected readonly selectedFileName = signal('');

  protected handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFileName.set(input.files?.[0]?.name ?? '');
  }

  protected resetDemonstration(): void {
    const input = this.fileInput()?.nativeElement;
    if (input) {
      input.value = '';
    }
    this.selectedFileName.set('');
    setTimeout(() => this.fileInput()?.nativeElement.focus());
  }
}
