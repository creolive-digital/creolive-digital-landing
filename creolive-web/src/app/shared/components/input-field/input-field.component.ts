import { Component, Input, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule, FormControl } from '@angular/forms';
import { NgIf, NgClass } from '@angular/common';
import { LucideAngularModule, AlertCircle, CheckCircle, type LucideIconData } from 'lucide-angular';

let nextId = 0;

@Component({
  selector: 'app-input-field',
  standalone: true,
  imports: [NgIf, NgClass, ReactiveFormsModule, LucideAngularModule],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputFieldComponent),
    multi: true,
  }],
  template: `
    <div class="field" [class.field--error]="hasError" [class.field--valid]="isValid" [class.field--disabled]="disabled">
      <label [for]="fieldId" class="field__label">
        {{ label }}
        <span *ngIf="required" class="field__required" aria-label="required">*</span>
      </label>
      <div class="field__input-wrap">
        <lucide-icon *ngIf="prefixIcon" [img]="prefixIcon" size="18" class="field__prefix-icon" aria-hidden="true" />
        <input
          [id]="fieldId"
          [type]="type"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [value]="value"
          [attr.aria-describedby]="hasError ? fieldId + '-error' : null"
          [attr.aria-invalid]="hasError"
          class="field__input"
          [class.field__input--has-prefix]="prefixIcon"
          (input)="onInput($event)"
          (blur)="onTouched()"
        />
        <lucide-icon *ngIf="isValid" [img]="checkIcon" size="18" class="field__suffix-icon field__suffix-icon--valid" aria-hidden="true" />
      </div>
      <p *ngIf="hasError && errorMessage" [id]="fieldId + '-error'" class="field__error" role="alert">
        <lucide-icon [img]="alertIcon" size="14" aria-hidden="true" />
        {{ errorMessage }}
      </p>
    </div>
  `,
  styleUrl: './input-field.component.scss',
})
export class InputFieldComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = '';
  @Input() type: string = 'text';
  @Input() required = false;
  @Input() prefixIcon: LucideIconData | null = null;
  @Input() errorMessage = '';
  @Input() control: FormControl | null = null;

  readonly fieldId = `field-${nextId++}`;
  readonly alertIcon = AlertCircle;
  readonly checkIcon = CheckCircle;

  value = '';
  disabled = false;
  touched = false;

  private onChange: (v: string) => void = () => {};
  onTouched: () => void = () => { this.touched = true; };

  get hasError(): boolean {
    return this.touched && !!this.control?.invalid;
  }

  get isValid(): boolean {
    return this.touched && !!this.control?.valid;
  }

  writeValue(value: string): void { this.value = value ?? ''; }
  registerOnChange(fn: (v: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled = isDisabled; }

  onInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
  }
}
