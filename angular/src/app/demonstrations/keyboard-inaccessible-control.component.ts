import { Component, ElementRef, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-keyboard-inaccessible-control',
  host: { style: 'display: block' },
  templateUrl: './keyboard-inaccessible-control.component.html',
})
export class KeyboardInaccessibleControlComponent {
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('keyboardDemoFileInput');
  private readonly resetButton =
    viewChild<ElementRef<HTMLButtonElement>>('keyboardDemoResetButton');

  protected readonly selectedFileName = signal('');

  protected openFileChooser(): void {
    this.fileInput()?.nativeElement.click();
  }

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
    setTimeout(() => this.resetButton()?.nativeElement.focus());
  }
}
