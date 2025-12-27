import { Component } from '@angular/core';
import { BarcodePreviewPrintComponent } from './barcode-preview-print.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [BarcodePreviewPrintComponent],
  template: `<app-barcode-preview-print></app-barcode-preview-print>`
})
export class AppComponent {}
