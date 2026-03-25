import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl } from '@angular/forms';
import { NgIf } from '@angular/common';
import { LucideAngularModule, AlertCircle } from 'lucide-angular';

let nextId = 0;

@Component({
  selector: 'app-textarea-field',
  standalone: true,
  imports: [NgIf, LucideAngularModule],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => TextareaFieldComponent),
    multi: true,
  }],
  template: `
    <div class="field" [class.field--error]="hasError" [class.field--disabled]="disabled">
      <label [for]="fieldId" class="field__label">
        {{ label }}
        <span *ngIf="required" class="field__required" aria-label="required">*</span>
      </label>
      <textarea
        [id]="fieldId"
        [rows]="rows"
        [placeholder]="placeholder"
        [disabled]="disabled"
        [attr.aria-describedby]="hasError ? fieldId + '-error' : null"
        [attr.aria-invalid]="hasError"
        class="field__textarea"
        (input)="onInput($event)"
        (blur)="onTouched()"
      >{{ value }}</textarea>
      <p *ngIf="hasError && errorMessage" [id]="fieldId + '-error'" class="field__error" role="alert">
        <lucide-icon [img]="alertIcon" size="14" aria-hidden="true" />
        {{ errorMessage }}
      </p>
    </div>
  `,
  styleUrl: './textarea-field.component.scss',
})
export class TextareaFieldComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = '';
  @Input() rows = 5;
  @Input() required = false;
  @Input() errorMessage = '';
  @Input() control: FormControl | null = null;

  readonly fieldId = `textarea-${nextId++}`;
  readonly alertIcon = AlertCircle;

  value = '';
  disabled = false;
  touched = false;

  private onChange: (v: string) => void = () => {};
  onTouched: () => void = () => { this.touched = true; };

  get hasError(): boolean {
    return this.touched && !!this.control?.invalid;
  }

  writeValue(value: string): void { this.value = value ?? ''; }
  registerOnChange(fn: (v: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled = isDisabled; }

  onInput(event: Event): void {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.onChange(this.value);
  }
}
