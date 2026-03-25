import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl } from '@angular/forms';
import { NgIf, NgFor } from '@angular/common';
import { LucideAngularModule, AlertCircle, ChevronDown } from 'lucide-angular';

let nextId = 0;

export interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-select-field',
  standalone: true,
  imports: [NgIf, NgFor, LucideAngularModule],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SelectFieldComponent),
    multi: true,
  }],
  template: `
    <div class="field" [class.field--error]="hasError" [class.field--disabled]="disabled">
      <label [for]="fieldId" class="field__label">
        {{ label }}
        <span *ngIf="required" class="field__required" aria-label="required">*</span>
      </label>
      <div class="field__select-wrap">
        <select
          [id]="fieldId"
          [disabled]="disabled"
          [value]="value"
          [attr.aria-describedby]="hasError ? fieldId + '-error' : null"
          [attr.aria-invalid]="hasError"
          class="field__select"
          (change)="onChange($event)"
          (blur)="onTouched()"
        >
          <option value="" disabled>{{ placeholder }}</option>
          <option *ngFor="let opt of options" [value]="opt.value">{{ opt.label }}</option>
        </select>
        <lucide-icon [img]="chevronIcon" size="18" class="field__chevron" aria-hidden="true" />
      </div>
      <p *ngIf="hasError && errorMessage" [id]="fieldId + '-error'" class="field__error" role="alert">
        <lucide-icon [img]="alertIcon" size="14" aria-hidden="true" />
        {{ errorMessage }}
      </p>
    </div>
  `,
  styleUrl: './select-field.component.scss',
})
export class SelectFieldComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = 'Select an option';
  @Input() options: SelectOption[] = [];
  @Input() required = false;
  @Input() errorMessage = '';
  @Input() control: FormControl | null = null;

  readonly fieldId = `select-${nextId++}`;
  readonly alertIcon = AlertCircle;
  readonly chevronIcon = ChevronDown;

  value = '';
  disabled = false;
  touched = false;

  private onChangeFn: (v: string) => void = () => {};
  onTouched: () => void = () => { this.touched = true; };

  get hasError(): boolean {
    return this.touched && !!this.control?.invalid;
  }

  writeValue(value: string): void { this.value = value ?? ''; }
  registerOnChange(fn: (v: string) => void): void { this.onChangeFn = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled = isDisabled; }

  onChange(event: Event): void {
    this.value = (event.target as HTMLSelectElement).value;
    this.onChangeFn(this.value);
  }
}
