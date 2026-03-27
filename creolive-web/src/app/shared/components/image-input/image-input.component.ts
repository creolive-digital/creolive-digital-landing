import {
  Component, forwardRef, signal, ChangeDetectionStrategy,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { FileUploadComponent } from '../file-upload/file-upload.component';

@Component({
  selector: 'app-image-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FileUploadComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ImageInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ii">
      <div class="ii__tabs" role="tablist">
        <button type="button" role="tab" class="ii__tab" [class.ii__tab--active]="mode() === 'url'"
          (click)="mode.set('url')" [attr.aria-selected]="mode() === 'url'">URL</button>
        <button type="button" role="tab" class="ii__tab" [class.ii__tab--active]="mode() === 'upload'"
          (click)="mode.set('upload')" [attr.aria-selected]="mode() === 'upload'">Upload</button>
      </div>

      @if (mode() === 'url') {
        <div class="ii__url">
          <input
            type="url"
            class="ii__url-input"
            [value]="value()"
            (input)="onUrlInput($event)"
            placeholder="https://..."
          />
          @if (value()) {
            <div class="ii__preview">
              <img [src]="value()" alt="" class="ii__preview-img" />
              <button type="button" class="ii__clear" (click)="clear()" aria-label="Clear image">✕</button>
            </div>
          }
        </div>
      } @else {
        <app-file-upload [ngModel]="value()" (ngModelChange)="onUpload($event)" />
      }
    </div>
  `,
  styles: [`
    .ii { display: flex; flex-direction: column; gap: 0.5rem; }

    .ii__tabs {
      display: flex; gap: 2px;
      background: var(--bg-page, #f0f2f5); border-radius: 8px; padding: 3px;
      width: fit-content;
    }
    .ii__tab {
      padding: 3px 14px; border-radius: 6px; border: none;
      font-size: 0.76rem; font-weight: 600; cursor: pointer;
      background: transparent; color: var(--text-secondary, #6b7280);
      transition: background .15s, color .15s;
    }
    .ii__tab--active {
      background: #fff; color: var(--text-primary, #111318);
      box-shadow: 0 1px 3px rgba(0,0,0,.1);
    }

    .ii__url { display: flex; flex-direction: column; gap: 0.4rem; }
    .ii__url-input {
      width: 100%; padding: 0.6rem 0.85rem;
      border: 1px solid var(--border-color, #e2e5ea); border-radius: 8px;
      font-size: 0.85rem; color: var(--text-primary, #111318);
      background: var(--bg-surface, #fff); outline: none;
      transition: border-color .15s; box-sizing: border-box;
    }
    .ii__url-input:focus { border-color: var(--color-primary, #00b4d8); }

    .ii__preview { position: relative; display: inline-flex; margin-top: 0.25rem; }
    .ii__preview-img {
      max-height: 120px; max-width: 100%;
      border-radius: 6px; border: 1px solid var(--border-color, #e2e5ea);
      object-fit: cover; display: block;
    }
    .ii__clear {
      position: absolute; top: -8px; right: -8px;
      width: 22px; height: 22px; border-radius: 50%;
      background: #dc2626; color: #fff; border: none;
      cursor: pointer; font-size: 0.7rem;
      display: flex; align-items: center; justify-content: center;
    }
  `],
})
export class ImageInputComponent implements ControlValueAccessor {
  mode  = signal<'url' | 'upload'>('url');
  value = signal('');

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(url: string | null): void {
    this.value.set(url ?? '');
  }

  registerOnChange(fn: (v: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }

  onUrlInput(e: Event): void {
    const val = (e.target as HTMLInputElement).value;
    this.value.set(val);
    this.onChange(val);
    this.onTouched();
  }

  onUpload(url: string): void {
    this.value.set(url);
    this.onChange(url);
    this.onTouched();
  }

  clear(): void {
    this.value.set('');
    this.onChange('');
    this.onTouched();
  }
}
