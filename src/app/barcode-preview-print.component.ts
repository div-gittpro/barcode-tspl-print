import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';   // ✅ REQUIRED
import * as JSPM from 'jsprintmanager';
import JsBarcode from 'jsbarcode';

@Component({
  selector: 'app-barcode-preview-print',
  standalone: true,
  imports: [FormsModule], 
  template: `
    <h3>Barcode Sticker Preview + TSPL Print</h3>

    <!-- PREVIEW -->
<div class="preview-box">
  <div class="label-row">

    <!-- LEFT LABEL -->
    <div class="label">
      <div class="item-name">{{ itemName }}</div>
      <svg #barcodeLeft></svg>
      <div class="barcode-text">{{ barcodeValue }}</div>
    </div>

    <!-- RIGHT LABEL -->
    <div class="label">
      <div class="item-name">{{ itemName }}</div>
      <svg #barcodeRight></svg>
      <div class="barcode-text">{{ barcodeValue }}</div>
    </div>

  </div>
</div>

    <br />

    <!-- INPUTS -->
    <label>
      Item Name:
      <input [(ngModel)]="itemName" (input)="renderPreview()" />
    </label>

    <br /><br />

    <label>
      Barcode:
      <input [(ngModel)]="barcodeValue" (input)="renderPreview()" />
    </label>

    <br /><br />

    <label>
      Printer Name:
      <input [(ngModel)]="printerName" />
    </label>

    <br /><br />

    <button (click)="print()">Print Using TSPL</button>
  `,
  styles: [`
   .preview-box {
  border: 1px solid #ccc;
  padding: 8px;
  width: fit-content;
}

.label-row {
  display: flex;
  gap: 8px;
}

.label {
  width: 50mm;
  height: 25mm;
  border: 1px dashed #999;
  padding: 4px;
  box-sizing: border-box;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;

  font-family: Arial, sans-serif;
}

.item-name {
  font-size: 10px;
  font-weight: bold;
  text-align: center;
}

.barcode-text {
  font-size: 9px;
  font-family: monospace;
}

svg {
  width: 100%;
  height: 30px;
}

  `]
})
export class BarcodePreviewPrintComponent implements OnInit {

  @ViewChild('barcodeLeft', { static: true })
barcodeLeft!: ElementRef<SVGElement>;

@ViewChild('barcodeRight', { static: true })
barcodeRight!: ElementRef<SVGElement>;

  // Sample data
  itemName = 'Sample Item';
  barcodeValue = 'IC0000001234';
  printerName = 'TSC TTP-244 Pro';

  ngOnInit(): void {
    // Start JSPrintManager
    JSPM.JSPrintManager.auto_reconnect = true;
    JSPM.JSPrintManager.start();

    // Initial preview render
    this.renderPreview();
  }

  /** Renders barcode preview in browser */
 renderPreview(): void {
  this.renderBarcode(this.barcodeLeft);
  this.renderBarcode(this.barcodeRight);
}

private renderBarcode(target: ElementRef<SVGElement>): void {
  if (!target) return;

  target.nativeElement.innerHTML = '';

  JsBarcode(target.nativeElement, this.barcodeValue, {
    format: 'CODE128',
    displayValue: false,
    width: 1.5,
    height: 30,
    margin: 0
  });
}


  /** Sends TSPL directly to printer */
  print(): void {
    
    const tspl = this.buildTSPL2Up();

    console.log('TSPL 2-UP:\n', tspl);
   

    if (!JSPM.JSPrintManager.websocket_status) {
      alert('JSPrintManager is not running');
      return;
    }

    


    const job = new JSPM.ClientPrintJob();
    job.clientPrinter = new JSPM.InstalledPrinter(this.printerName);
    job.printerCommands = tspl;
    job.sendToClient();
  }

  /** TSPL generator (single label) */
  /** TSPL generator (2-UP printing: two labels per row) */
private buildTSPL2Up(): string {
  return `
SIZE 102 mm,25 mm
GAP 3 mm,0 mm
DIRECTION 0,0
REFERENCE 0,0
CLS

; -------- LEFT LABEL --------
TEXT 40,180,"0",180,8,6,"${this.itemName}"
BARCODE 40,90,"128M",40,0,180,2,4,"${this.barcodeValue}"

; -------- RIGHT LABEL --------
TEXT 520,180,"0",180,8,6,"${this.itemName}"
BARCODE 520,90,"128M",40,0,180,2,4,"${this.barcodeValue}"

PRINT 1,1
`;
}

}
