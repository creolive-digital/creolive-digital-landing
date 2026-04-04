import { Component, forwardRef, inject, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

interface UploadResult { originalUrl: string; thumbnailUrl: string; }
interface ApiResponse<T> { success: boolean; data: T; }

@Component({
  selector: 'app-image-upload',
  standalone: true,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => ImageUploadComponent),
    multi: true,
  }],
  template: `
    <div class="img-upload">
      <div
        class="img-upload__drop"
        [class.img-upload__drop--has-img]="value()"
        (click)="fileInput.click()"
      >
        @if (value()) {
          <img [src]="value()" alt="Preview" class="img-upload__preview" />
          <div class="img-upload__overlay"><span>Change image</span></div>
        } @else {
          <div class="img-upload__placeholder">
            <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
            </svg>
            <span>Click to upload</span>
            <span class="img-upload__hint">JPG, PNG, WEBP · max 5 MB</span>
          </div>
        }
        @if (uploading()) {
          <div class="img-upload__loading">
            <div class="img-upload__spinner"></div>
          </div>
        }
      </div>
      <input
        #fileInput
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        class="img-upload__input"
        (change)="onFileChange($event)"
      />
      @if (value()) {
        <button type="button" class="img-upload__clear" (click)="clear($event)">Remove</button>
      }
    </div>
  `,
  styles: [`
    .img-upload { display: flex; flex-direction: column; gap: 0.35rem; }

    .img-upload__drop {
      position: relative;
      border: 2px dashed var(--border-default, #d1d5db);
      border-radius: 10px;
      overflow: hidden;
      cursor: pointer;
      transition: border-color .15s, background .15s;
      background: var(--bg-base, #f9fafb);
      min-height: 96px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .img-upload__drop:hover { border-color: var(--accent, #003c52); }
    .img-upload__drop--has-img { min-height: 130px; border-style: solid; }

    .img-upload__placeholder {
      display: flex; flex-direction: column; align-items: center; gap: 0.3rem;
      padding: 1rem;
      color: var(--text-secondary, #9ca3af);
      font-size: 0.8rem; font-weight: 500;
      text-align: center; pointer-events: none;
    }
    .img-upload__hint { font-size: 0.7rem; color: var(--text-secondary, #b0b8c4); }

    .img-upload__preview { width: 100%; height: 130px; object-fit: cover; display: block; }

    .img-upload__overlay {
      position: absolute; inset: 0;
      background: rgba(0,0,0,.45);
      display: flex; align-items: center; justify-content: center;
      opacity: 0; transition: opacity .15s;
      color: #fff; font-size: 0.8rem; font-weight: 600;
    }
    .img-upload__drop:hover .img-upload__overlay { opacity: 1; }

    .img-upload__loading {
      position: absolute; inset: 0;
      background: rgba(255,255,255,.8);
      display: flex; align-items: center; justify-content: center;
    }
    .img-upload__spinner {
      width: 26px; height: 26px; border-radius: 50%;
      border: 3px solid var(--border-default, #e5e7eb);
      border-top-color: var(--accent, #003c52);
      animation: spin .65s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .img-upload__input { display: none; }

    .img-upload__clear {
      align-self: flex-start;
      font-size: 0.72rem; color: #dc2626;
      background: none; border: none; cursor: pointer; padding: 0;
      text-decoration: underline;
    }
  `],
})
export class ImageUploadComponent implements ControlValueAccessor {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);

  readonly value = signal<string>('');
  readonly uploading = signal(false);

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(v: string): void { this.value.set(v ?? ''); }
  registerOnChange(fn: (v: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(): void {}

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.onTouched();
    this.uploading.set(true);
    const fd = new FormData();
    fd.append('file', file);
    this.http.post<ApiResponse<UploadResult>>(`${environment.apiUrl}/admin/upload`, fd).subscribe({
      next: res => {
        const url = res.data?.originalUrl ?? '';
        this.value.set(url);
        this.onChange(url);
        this.uploading.set(false);
      },
      error: () => {
        this.toast.error('Upload failed', 'Could not upload image. Max 5 MB, JPG/PNG/WEBP only.');
        this.uploading.set(false);
      },
    });
    input.value = '';
  }

  clear(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set('');
    this.onChange('');
  }
}
