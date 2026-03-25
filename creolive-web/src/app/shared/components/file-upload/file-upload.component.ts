import {
  Component, Input, OnInit, inject, signal, forwardRef, ChangeDetectionStrategy, HostListener,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { HttpClient, HttpEventType, HttpRequest } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

export interface UploadResult {
  originalUrl: string;
  thumbnailUrl: string;
}

@Component({
  selector: 'app-file-upload',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
  template: `
    <div
      class="upload-zone"
      [class.upload-zone--dragging]="dragging()"
      [class.upload-zone--has-file]="previewUrl()"
      [class.upload-zone--error]="errorMsg()"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave()"
      (drop)="onDrop($event)"
      (click)="fileInput.click()"
    >
      @if (previewUrl()) {
        <div class="upload-preview">
          <img [src]="previewUrl()" [alt]="'Uploaded image'" class="preview-img" />
          <button
            type="button"
            class="preview-remove"
            (click)="clear($event)"
            aria-label="Remove image"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
            </svg>
          </button>
        </div>
      } @else if (uploading()) {
        <div class="upload-progress">
          <div class="progress-label">Uploading… {{ progress() }}%</div>
          <div class="progress-track">
            <div class="progress-fill" [style.width.%]="progress()"></div>
          </div>
        </div>
      } @else {
        <div class="upload-idle">
          <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/>
          </svg>
          <p class="upload-label">Drag & drop or <span class="upload-link">browse</span></p>
          <p class="upload-hint">{{ accept || 'jpg, png, webp, gif' }} · max {{ maxSizeMb }}MB</p>
        </div>
      }

      @if (errorMsg()) {
        <p class="upload-error" (click)="$event.stopPropagation()">{{ errorMsg() }}</p>
      }
    </div>

    <input
      #fileInput
      type="file"
      [accept]="accept || 'image/jpeg,image/png,image/webp,image/gif'"
      [multiple]="multiple"
      class="sr-only"
      (change)="onFileSelected($event)"
    />
  `,
  styles: [`
    .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }

    .upload-zone {
      border: 2px dashed #d1d5db;
      border-radius: 8px;
      padding: 1.5rem;
      text-align: center;
      cursor: pointer;
      transition: border-color 0.15s, background 0.15s;
      background: #fafafa;
      position: relative;
      min-height: 100px;
      display: flex; align-items: center; justify-content: center;
    }
    .upload-zone:hover { border-color: #003c52; background: #f0f7fa; }
    .upload-zone--dragging { border-color: #003c52; background: #e8f4f8; }
    .upload-zone--has-file { padding: 0.5rem; cursor: default; }
    .upload-zone--error { border-color: #dc2626; }

    .upload-idle { display: flex; flex-direction: column; align-items: center; gap: 0.375rem; }
    .upload-icon { width: 32px; height: 32px; color: #9ca3af; }
    .upload-label { font-size: 0.875rem; color: #374151; margin: 0; }
    .upload-link { color: #003c52; font-weight: 600; }
    .upload-hint { font-size: 0.75rem; color: #9ca3af; margin: 0; }

    .upload-progress { width: 100%; display: flex; flex-direction: column; gap: 0.5rem; }
    .progress-label { font-size: 0.8rem; color: #374151; }
    .progress-track { height: 6px; background: #e5e7eb; border-radius: 999px; overflow: hidden; }
    .progress-fill { height: 100%; background: #003c52; border-radius: 999px; transition: width 0.2s; }

    .upload-preview { position: relative; display: inline-flex; }
    .preview-img { max-height: 140px; max-width: 100%; border-radius: 6px; object-fit: cover; display: block; }
    .preview-remove {
      position: absolute; top: -8px; right: -8px;
      width: 24px; height: 24px;
      background: #dc2626; color: #fff;
      border: none; border-radius: 50%; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      padding: 0;
    }

    .upload-error { font-size: 0.75rem; color: #dc2626; margin: 0.5rem 0 0; position: absolute; bottom: 0.5rem; left: 0; right: 0; text-align: center; }
  `],
})
export class FileUploadComponent implements ControlValueAccessor {
  @Input() accept    = '';
  @Input() maxSizeMb = 5;
  @Input() multiple  = false;

  private http = inject(HttpClient);
  private api  = `${environment.apiUrl}/admin/upload`;

  dragging  = signal(false);
  uploading = signal(false);
  progress  = signal(0);
  previewUrl= signal('');
  errorMsg  = signal('');

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void         = () => {};

  writeValue(url: string | null): void {
    this.previewUrl.set(url ?? '');
  }
  registerOnChange(fn: (v: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void         { this.onTouched = fn; }

  onDragOver(e: DragEvent): void { e.preventDefault(); this.dragging.set(true); }
  onDragLeave(): void            { this.dragging.set(false); }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragging.set(false);
    const file = e.dataTransfer?.files[0];
    if (file) this.upload(file);
  }

  onFileSelected(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (file) this.upload(file);
    input.value = '';
  }

  clear(e: MouseEvent): void {
    e.stopPropagation();
    this.previewUrl.set('');
    this.errorMsg.set('');
    this.onChange('');
    this.onTouched();
  }

  private upload(file: File): void {
    this.errorMsg.set('');

    const ext  = file.name.split('.').pop()?.toLowerCase() ?? '';
    const allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
    if (!allowed.includes(ext)) {
      this.errorMsg.set('Only jpg, png, webp, gif allowed.');
      return;
    }
    if (file.size > this.maxSizeMb * 1024 * 1024) {
      this.errorMsg.set(`File exceeds ${this.maxSizeMb} MB.`);
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    this.uploading.set(true);
    this.progress.set(0);

    const req = new HttpRequest('POST', this.api, formData, { reportProgress: true });
    this.http.request<{ data: { originalUrl: string; thumbnailUrl: string } }>(req)
      .subscribe({
        next: event => {
          if (event.type === HttpEventType.UploadProgress && event.total) {
            this.progress.set(Math.round(100 * event.loaded / event.total));
          } else if (event.type === HttpEventType.Response) {
            const url = event.body?.data?.originalUrl ?? '';
            this.previewUrl.set(url);
            this.uploading.set(false);
            this.onChange(url);
            this.onTouched();
          }
        },
        error: () => {
          this.uploading.set(false);
          this.errorMsg.set('Upload failed. Please try again.');
        },
      });
  }
}
